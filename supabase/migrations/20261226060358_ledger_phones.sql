-- Phones of the shop's money ledger, a system of its own that knows every single phone with its IMEI. Phones that come in there show in the
-- desk, staff put them in the shop with a price and photos, and a phone that is sold there leaves the shop by itself. See docs/ledger-link.md.
--
-- The Worker reads the ledger, and this file keeps what it read. Nothing here writes to the ledger. What a phone cost is not in what it reads.

-- ---------------------------------------------------------------- the link

-- The site's own login for the ledger. There is one, or none.
create table public.ledger_link (
  only_one boolean primary key default true check (only_one),
  email text not null check (length(email) between 5 and 200),
  -- The public settings of the ledger: which project to ask, and with which key.
  project jsonb not null,
  -- What the Worker signs in with. It is locked with a secret that only the Worker has, so this table alone opens nothing.
  token text not null,
  -- The version of the ledger that was read last. It only goes up.
  rev bigint not null default 0,
  -- The last time the ledger answered, the last time anybody asked, and why there was no answer.
  looked_at timestamptz,
  tried_at timestamptz not null default now(),
  problem text,
  created_at timestamptz not null default now()
);

-- Every phone the ledger has had since the two are linked, under the number it has there.
create table public.ledger_phones (
  id text primary key check (length(id) between 1 and 80),
  -- As somebody typed it in the ledger: "17 pro", "256", "silver".
  name text not null,
  imei text not null default '',
  storage text not null default '',
  color text not null default '',
  battery text not null default '',
  is_new boolean not null default false,
  asking numeric(10, 2),
  first_seen timestamptz not null default now(),
  -- Since when it is not in the ledger any more: sold there, or taken out.
  gone_at timestamptz,
  -- Somebody said that this one is not for the shop.
  skipped boolean not null default false,
  -- Which product it is in the shop, and which size and colour of it.
  product_id integer references public.products (id) on delete set null,
  piece_storage text not null default '',
  piece_color text not null default '',
  -- Whether putting it in the shop brought a piece, or it was counted there already. Taking it out again does the opposite.
  added boolean not null default false,
  -- Whether a piece left when the phone left the ledger, and whether its product was hidden then. Both come back with the phone.
  taken boolean not null default false,
  hid boolean not null default false,
  -- The order on the site that this phone is for. Its piece left the shelf with the order.
  order_id uuid references public.orders (id) on delete set null
);
create index ledger_phones_product_idx on public.ledger_phones (product_id) where product_id is not null;
create index ledger_phones_order_idx on public.ledger_phones (order_id) where order_id is not null;

alter table public.ledger_link enable row level security;
alter table public.ledger_phones enable row level security;
revoke all on public.ledger_link, public.ledger_phones from public, anon, authenticated;
grant select, insert, update, delete on public.ledger_link, public.ledger_phones to service_role;

-- The stock book says when a piece moved because of the ledger. That is no sale of the shop: the money is in the ledger.
alter table public.stock_movements drop constraint stock_movements_reason_check;
alter table public.stock_movements add constraint stock_movements_reason_check
  check (reason in ('added', 'order', 'cancelled', 'received', 'sold', 'returned', 'damaged', 'counted', 'edited', 'ledger'));

-- ---------------------------------------------------------------- what the ledger says

/*
 * Everybody who changes which phone is which product takes this lock first, then the product, then the phone. An order takes the product
 * first and then the phone as well, so nobody waits in a circle.
 */
create function public.lock_ledger() returns void
language sql volatile set search_path = '' as $$
  select pg_advisory_xact_lock(hashtextextended('ledger', 0));
$$;

-- Takes over the phones the ledger has now. The same answer twice changes nothing, and an older one is ignored.
create function public.ledger_sync(p_rev bigint, p_phones jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  f public.ledger_phones;
  v_ids text[];
  v_taken boolean;
  v_hid boolean;
  v_shop boolean := false;
begin
  perform public.lock_ledger();
  if jsonb_typeof(p_phones) is distinct from 'array' or p_rev is null then
    raise exception 'bad_answer';
  end if;
  update public.ledger_link set rev = p_rev, looked_at = now(), problem = null where rev <= p_rev;
  if not found then
    -- Nobody is linked any more, or a newer answer was here first.
    return jsonb_build_object('shop', false);
  end if;

  v_ids := array(select x ->> 'id' from jsonb_array_elements(p_phones) x);
  perform 1 from public.products where id in (select product_id from public.ledger_phones where gone_at is null or id = any (v_ids)) order by id for update;
  insert into public.ledger_phones as l (id, name, imei, storage, color, battery, is_new, asking)
    select distinct on (x.id) x.id, coalesce(x.name, ''), coalesce(x.imei, ''), coalesce(x.storage, ''), coalesce(x.color, ''), coalesce(x.battery, ''), coalesce(x.is_new, false), x.asking
    from jsonb_to_recordset(p_phones) as x (id text, name text, imei text, storage text, color text, battery text, is_new boolean, asking numeric) order by x.id
    on conflict (id) do update set name = excluded.name, imei = excluded.imei, storage = excluded.storage, color = excluded.color,
      battery = excluded.battery, is_new = excluded.is_new, asking = excluded.asking
      where (l.name, l.imei, l.storage, l.color, l.battery, l.is_new, l.asking) is distinct from
        (excluded.name, excluded.imei, excluded.storage, excluded.color, excluded.battery, excluded.is_new, excluded.asking);
  for f in select * from public.ledger_phones where (gone_at is null) <> (id = any (v_ids)) order by product_id, id for update loop
    if f.gone_at is null then
      -- It left. A phone that somebody ordered on the site took its piece along then.
      v_taken := f.product_id is not null and f.order_id is null
        and public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f)) is not null;
      update public.ledger_phones set gone_at = now(), taken = v_taken where id = f.id;
      -- A pre-owned phone was the only one of its kind, so its page goes too. A new model stays, and says that it is sold out.
      update public.products p set active = false, updated_at = now() where p.id = f.product_id and p.active and p.condition <> 'new' and p.stock = 0
        and not p.preorder and not exists (select 1 from public.ledger_phones o where o.product_id = p.id and o.gone_at is null);
      v_hid := found;
      update public.ledger_phones set hid = v_hid where id = f.id and hid <> v_hid;
    else
      -- It is back: the sale was undone, or it was taken out by mistake.
      if f.taken and f.product_id is not null then
        perform public.change_stock(f.product_id, f.piece_storage, f.piece_color, 1, public.ledger_note(f));
      end if;
      if f.hid then
        update public.products set active = true, updated_at = now() where id = f.product_id and not active;
      end if;
      update public.ledger_phones set gone_at = null, taken = false, hid = false where id = f.id;
    end if;
    v_shop := v_shop or f.product_id is not null;
  end loop;
  -- Whether a page of the shop shows something else now.
  return jsonb_build_object('shop', v_shop);
end $$;

-- What the stock book writes next to a piece that moved because of the ledger.
create function public.ledger_note(f public.ledger_phones, p_reason text default 'ledger', p_by text default null) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('reason', p_reason, 'by', p_by, 'note', case when f.imei <> '' then 'IMEI ' || f.imei end);
$$;

-- ---------------------------------------------------------------- into the shop, and out of it

/*
 * Puts a phone of the ledger in the shop, or several that are all the same: as a new product (`product`, the same form as staff_save_product,
 * with one piece for each), or as more of a product that is there (`product_id`, `storage`, `color`). `counted` says that they were counted
 * in the shop before.
 */
create function public.ledger_put(p_phones text[], p jsonb, p_by text) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  f public.ledger_phones;
  pr public.products;
  v_many integer := cardinality(p_phones);
  v_storage text := p ->> 'storage';
  v_color text := p ->> 'color';
  v_counted boolean := coalesce((p ->> 'counted')::boolean, false);
  v_free integer;
  v_id integer;
begin
  perform public.lock_ledger();
  if coalesce(v_many, 0) = 0 or v_many <> (select count(*) from public.ledger_phones where id = any (p_phones) and gone_at is null) then
    raise exception 'phone_gone';
  end if;
  if exists (select 1 from public.ledger_phones where id = any (p_phones) and product_id is not null) then
    raise exception 'phone_in_shop';
  end if;

  if p -> 'product' is not null then
    -- They are all the same, so they are one size in one colour.
    if (select array_agg((x ->> 'quantity')::integer) from jsonb_array_elements(p -> 'product' -> 'pieces') x where (x ->> 'quantity')::integer > 0) is distinct from array[v_many] then
      raise exception 'choose_piece';
    end if;
    v_id := public.staff_save_product(null, p -> 'product', p_by);
    select * into pr from public.products where id = v_id;
    select s.storage, s.color into v_storage, v_color from public.product_stock s where s.product_id = pr.id and s.stock > 0;
  else
    select * into pr from public.products where id = (p ->> 'product_id')::integer for update;
    if not found then
      raise exception 'not_found';
    end if;
    v_storage := public.piece_part(v_storage, pr.storage_options);
    v_color := public.piece_part(v_color, public.color_names(pr.colors));
    if (cardinality(pr.storage_options) > 0 and v_storage <> all (pr.storage_options)) or (jsonb_array_length(pr.colors) > 0 and v_color <> all (public.color_names(pr.colors))) then
      raise exception 'choose_piece';
    end if;
    if v_counted then
      select coalesce((select s.stock from public.product_stock s where s.product_id = pr.id and s.storage = v_storage and s.color = v_color), 0) - count(*) into v_free
        from public.ledger_phones o where o.product_id = pr.id and o.piece_storage = v_storage and o.piece_color = v_color and o.gone_at is null and o.order_id is null;
      if v_free < v_many then
        raise exception 'none_counted';
      end if;
    else
      -- A line in the stock book for each one, with its IMEI.
      for f in select * from public.ledger_phones where id = any (p_phones) order by first_seen, id loop
        perform public.change_stock(pr.id, v_storage, v_color, 1, public.ledger_note(f, 'received', p_by));
      end loop;
    end if;
  end if;
  update public.ledger_phones set product_id = pr.id, piece_storage = v_storage, piece_color = v_color, added = not v_counted, taken = false, hid = false, skipped = false
    where id = any (p_phones);
  return pr.id;
end $$;

-- Takes it out of the shop again. The phone stays in the ledger, and waits in the desk like before.
create function public.ledger_take_out(p_phone text, p_by text) returns void
language plpgsql volatile set search_path = '' as $$
declare
  f public.ledger_phones;
begin
  perform public.lock_ledger();
  perform 1 from public.products where id = (select product_id from public.ledger_phones where id = p_phone) for update;
  select * into f from public.ledger_phones where id = p_phone for update;
  if not found then
    raise exception 'not_found';
  end if;
  if f.order_id is not null then
    raise exception 'phone_ordered';
  end if;
  update public.ledger_phones set product_id = null, piece_storage = '', piece_color = '', added = false, taken = false, hid = false where id = f.id;
  if f.gone_at is null and f.added then
    perform public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f, 'edited', p_by));
    update public.products set active = false, updated_at = now() where id = f.product_id and active and condition <> 'new' and stock = 0 and not preorder;
  end if;
end $$;

-- ---------------------------------------------------------------- orders on the site

-- Says which phone an order is for, so staff hand over that one. The one that came in first goes first.
create function public.keep_ledger_phones() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- As a list it is looked up once. After "in (select ... limit ... for update)" the database may look again for every row, and takes too many.
  update public.ledger_phones set order_id = new.order_id where id = any (array(
    select id from public.ledger_phones where product_id = new.product_id and piece_storage = coalesce(new.storage, '') and piece_color = coalesce(new.color, '')
      and gone_at is null and order_id is null order by first_seen, id limit new.quantity for update));
  return null;
end $$;
create trigger order_items_keep_ledger_phones after insert on public.order_items for each row
  when (not new.preorder and new.product_id is not null) execute function public.keep_ledger_phones();

-- A cancelled order put its pieces back on the shelf just before this. A phone that left the ledger meanwhile is not there, so its piece goes.
create function public.free_ledger_phones() returns trigger
language plpgsql set search_path = '' as $$
declare
  f public.ledger_phones;
begin
  for f in select * from public.ledger_phones where order_id = new.id order by product_id, id for update loop
    update public.ledger_phones set order_id = null, taken = f.gone_at is not null and f.product_id is not null
      and public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f)) is not null where id = f.id;
  end loop;
  return null;
end $$;
create trigger orders_free_ledger_phones after update of status on public.orders for each row
  when (new.status = 'cancelled' and old.status <> 'cancelled') execute function public.free_ledger_phones();

-- The same function as before, and one more question at the start.
create or replace function public.place_order(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  v_id uuid;
  v_number text;
  q jsonb;
  r record;
  -- Only the staff desk sends this. The checkout of the site drops it.
  v_by text := nullif(p ->> 'staff', '');
begin
  if v_key is null then
    raise exception 'missing_key';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 0));
  select id into v_id from public.orders where idempotency_key = v_key;
  if found then
    return public.order_receipt(v_id);
  end if;

  -- One phone lies in the shop and shows on the site. Before it is sold here, the ledger is asked whether it is still there: the Worker says
  -- how old the last look may be, in seconds, looks again when this refuses, and then sends the order once more.
  if p ->> 'ledger_age' is not null
    and exists (select 1 from public.ledger_link where coalesce(looked_at, '-infinity') < now() - make_interval(secs => (p ->> 'ledger_age')::integer))
    and exists (select 1 from jsonb_path_query(p, '$.items[*].slug') i join public.products pr on pr.slug = i #>> '{}'
      join public.ledger_phones f on f.product_id = pr.id where f.gone_at is null and f.order_id is null) then
    raise exception 'look_first';
  end if;

  q := public.price_order(p);
  -- The customer said yes to a total. If it is another one by now, they are asked again.
  if (p ->> 'expected_total')::numeric <> (q ->> 'total')::numeric then
    raise exception 'price_changed' using detail = q ->> 'total';
  end if;
  v_number := public.new_reference('IW');

  -- Always lock products in the same order, so two baskets can never deadlock each other.
  for r in
    select (l ->> 'product_id')::integer as id, l ->> 'storage' as storage, l ->> 'color' as color,
      sum((l ->> 'qty')::integer)::integer as qty, min(l ->> 'name') as name
    from jsonb_array_elements(q -> 'lines') l
    where not (l ->> 'preorder')::boolean
    group by 1, 2, 3 order by 1, 2, 3
  loop
    if public.change_stock(r.id, r.storage, r.color, -r.qty, jsonb_build_object('reason', 'order', 'ref', v_number), r.qty) is null then
      raise exception 'out_of_stock' using detail = concat_ws(', ', r.name, r.storage, r.color);
    end if;
  end loop;

  if q ->> 'promo_id' is not null then
    update public.promo_codes set used_count = used_count + 1
      where id = (q ->> 'promo_id')::integer and (max_uses is null or used_count < max_uses);
    if not found then
      raise exception 'promo_invalid';
    end if;
  end if;

  insert into public.orders (
    number, idempotency_key, user_id, customer_name, phone, email, zone_id, city, address, notes,
    subtotal, discount, delivery_fee, total, promo_code, payment_method, locale,
    has_preorder, has_price_on_request, source, admin_note, status, history
  ) values (
    v_number, v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', nullif(p ->> 'email', ''),
    nullif(p ->> 'zone_id', '')::integer, coalesce(p ->> 'city', ''), coalesce(p ->> 'address', ''), nullif(p ->> 'notes', ''),
    (q ->> 'subtotal')::numeric, (q ->> 'discount')::numeric, (q ->> 'delivery_fee')::numeric, (q ->> 'total')::numeric,
    q ->> 'promo_code', coalesce(p ->> 'payment_method', 'cod'), coalesce(p ->> 'locale', 'en'),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'preorder')::boolean),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'price_on_request')::boolean),
    case when v_by is null then 'website' else 'staff' end, case when v_by is not null then nullif(p ->> 'admin_note', '') end,
    -- What staff write down is agreed with the customer already.
    case when v_by is null then 'pending' else 'confirmed' end, public.history_entry(case when v_by is null then 'pending' else 'confirmed' end, v_by)
  ) returning id into v_id;

  insert into public.order_items (order_id, product_id, name, image, unit_price, unit_cost, quantity, color, storage, preorder, price_on_request)
  select v_id, pr.id, l ->> 'name', l ->> 'image', (l ->> 'unit_price')::numeric, pr.cost_price, (l ->> 'qty')::integer,
    l ->> 'color', l ->> 'storage', (l ->> 'preorder')::boolean, (l ->> 'price_on_request')::boolean
  from jsonb_array_elements(q -> 'lines') l join public.products pr on pr.id = (l ->> 'product_id')::integer;

  if v_by is null then
    insert into public.notifications (kind, ref, body)
    select 'order', v_number, format(E'New order %s
%s
Total $%s, %s
Open the desk for the customer.',
      v_number, string_agg(format('%sx %s', l ->> 'qty', concat_ws(', ', l ->> 'name', l ->> 'storage', l ->> 'color')), E'
'),
      concat(q ->> 'total', case when bool_or((l ->> 'price_on_request')::boolean) then ' and a price to agree' end),
      case when p ->> 'payment_method' = 'pickup' then 'pick up in store' else 'cash on delivery' end)
    from jsonb_array_elements(q -> 'lines') l;
  end if;

  return public.order_receipt(v_id);
end $$;

-- ---------------------------------------------------------------- the desk

-- The same function as before. New is that a phone cannot be sold or lost here while it is in the ledger.
create or replace function public.staff_move_stock(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  it jsonb;
  pr public.products;
  v_colors text[];
  v_reason text := p ->> 'reason';
  v_key uuid := (p ->> 'key')::uuid;
  v_about jsonb;
  v_storage text;
  v_color text;
  v_quantity integer;
  v_now integer;
  v_change integer;
  v_moved boolean := false;
begin
  if v_reason is null or v_reason not in ('received', 'sold', 'returned', 'damaged', 'counted') then
    raise exception 'bad_reason';
  end if;
  if jsonb_typeof(p -> 'pieces') is distinct from 'array' or jsonb_array_length(p -> 'pieces') = 0 then
    raise exception 'bad_amount';
  end if;
  select * into pr from public.products where id = (p ->> 'product_id')::integer for update;
  if not found then
    raise exception 'not_found';
  end if;
  if exists (select 1 from public.stock_movements where key = v_key) then
    return jsonb_build_object('stock', pr.stock);
  end if;
  v_colors := public.color_names(pr.colors);
  v_about := jsonb_build_object('reason', v_reason, 'note', nullif(p ->> 'note', ''), 'by', p ->> 'by', 'key', v_key);

  for it in select value from jsonb_array_elements(p -> 'pieces') loop
    v_quantity := (it ->> 'quantity')::integer;
    if v_quantity is null or v_quantity < (case when v_reason = 'counted' then 0 else 1 end) then
      raise exception 'bad_amount';
    end if;
    v_storage := public.piece_part(it ->> 'storage', pr.storage_options);
    v_color := public.piece_part(it ->> 'color', v_colors);
    select s.stock into v_now from public.product_stock s where s.product_id = pr.id and s.storage = v_storage and s.color = v_color;
    if not found then
      -- Neither on the list of the product nor on the shelf.
      if (cardinality(pr.storage_options) > 0 and v_storage <> all (pr.storage_options)) or (cardinality(v_colors) > 0 and v_color <> all (v_colors)) then
        raise exception 'choose_piece';
      end if;
      v_now := 0;
    end if;

    v_change := case v_reason when 'counted' then v_quantity - v_now when 'received' then v_quantity when 'returned' then v_quantity else -v_quantity end;
    if v_now + v_change < 0 then
      raise exception 'not_that_many' using detail = v_now::text;
    end if;
    -- A phone that is still in the ledger is sold there. Otherwise it would leave the shop twice.
    if v_change < 0 and exists (select 1 from public.ledger_link) and v_now + v_change < (select count(*) from public.ledger_phones f
      where f.product_id = pr.id and f.piece_storage = v_storage and f.piece_color = v_color and f.gone_at is null and f.order_id is null) then
      raise exception 'still_in_ledger';
    end if;
    continue when v_change = 0;
    perform public.change_stock(pr.id, v_storage, v_color, v_change,
      v_about || case when v_reason in ('sold', 'returned') then jsonb_build_object('unit_price',
        coalesce((p ->> 'unit_price')::numeric, (pr.storage_prices ->> v_storage)::numeric, pr.price)) else '{}' end,
      case v_reason when 'sold' then v_quantity when 'returned' then -v_quantity else 0 end,
      case when v_reason = 'received' then (p ->> 'unit_cost')::numeric end);
    v_moved := true;
  end loop;

  if not v_moved then
    -- A count that was right is worth remembering as well. Of several at once, it is one line about all of them.
    insert into public.stock_movements (product_id, product_name, storage, color, change, stock_after, reason, unit_cost, note, by_name, key)
      select pr.id, pr.name_en, nullif(x.storage, ''), nullif(x.color, ''), 0, x.stock, v_reason, pr.cost_price, nullif(p ->> 'note', ''), p ->> 'by', v_key
      from (select v_storage as storage, v_color as color, v_now as stock where jsonb_array_length(p -> 'pieces') = 1
        union all select '', '', pr.stock where jsonb_array_length(p -> 'pieces') > 1) x;
  end if;
  return jsonb_build_object('stock', (select stock from public.products where id = pr.id));
end $$;

-- The same function as before. New is that the phones go along when a size or colour gets another name.
create or replace function public.staff_save_product(p_id integer, p jsonb, p_by text) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  was public.products;
  n public.products := jsonb_populate_record(null::public.products, p);
  it record;
  v_colors text[] := public.color_names(p -> 'colors');
  v_rows jsonb;
begin
  if p_id is null then
    insert into public.products (slug, name_en, description_en, brand, category_id, price, compare_at_price, cost_price, low_stock_threshold,
      active, featured, best_seller, preorder, price_on_request, condition, storage_options, storage_prices, colors, images, specs, compatible_models, fits_all, arrives)
    values (n.slug, n.name_en, n.description_en, n.brand, n.category_id, n.price, n.compare_at_price, n.cost_price, n.low_stock_threshold,
      n.active, n.featured, n.best_seller, n.preorder, n.price_on_request, n.condition, n.storage_options, n.storage_prices, n.colors, n.images, n.specs, n.compatible_models,
      coalesce(n.fits_all, false), coalesce(n.arrives, ''))
    returning id into p_id;
    for it in select * from jsonb_to_recordset(coalesce(p -> 'pieces', '[]')) as x (storage text, color text, quantity integer) where quantity > 0 loop
      if (cardinality(n.storage_options) > 0 and public.piece_part(it.storage, n.storage_options) <> all (n.storage_options))
        or (cardinality(v_colors) > 0 and public.piece_part(it.color, v_colors) <> all (v_colors)) then
        raise exception 'choose_piece';
      end if;
      perform public.change_stock(p_id, it.storage, it.color, it.quantity, jsonb_build_object('reason', 'added', 'by', p_by));
    end loop;
    return p_id;
  end if;

  select * into was from public.products where id = p_id for update;
  if not found then
    raise exception 'not_found';
  end if;
  update public.products set name_en = n.name_en, description_en = n.description_en, brand = n.brand, category_id = n.category_id, price = n.price,
    compare_at_price = n.compare_at_price, cost_price = case when p ? 'cost_price' then n.cost_price else was.cost_price end, low_stock_threshold = n.low_stock_threshold, active = n.active, featured = n.featured,
    best_seller = n.best_seller, preorder = n.preorder, price_on_request = n.price_on_request, condition = n.condition, storage_options = n.storage_options,
    storage_prices = n.storage_prices, colors = n.colors, images = n.images, specs = n.specs, compatible_models = n.compatible_models,
    fits_all = coalesce(n.fits_all, was.fits_all), arrives = coalesce(n.arrives, was.arrives), updated_at = now()
    where id = p_id;

  if was.storage_options is distinct from n.storage_options or public.color_names(was.colors) is distinct from v_colors then
    -- The pieces follow the new list where that is certain: another name, the only size there is, or no sizes any more.
    -- All others keep the name they had. The sum stays the same, so there is nothing to write in the book.
    select jsonb_agg(x) into v_rows from (
      select public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options) as storage,
        public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) as color, sum(stock)::integer as stock
      from public.product_stock where product_id = p_id group by 1, 2) x;
    update public.product_stock set stock = 0 where product_id = p_id;
    insert into public.product_stock (product_id, storage, color, stock)
      select p_id, x.storage, x.color, x.stock from jsonb_to_recordset(coalesce(v_rows, '[]')) as x (storage text, color text, stock integer)
      on conflict (product_id, storage, color) do update set stock = excluded.stock;
    -- Whoever waits for one of them goes along with the new name.
    update public.stock_alerts set storage = coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), color = coalesce(p -> 'renamed' -> 'colors' ->> color, color)
      where product_id = p_id and not notified;
    -- And so do the phones from the ledger that lie there.
    update public.ledger_phones set piece_storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> piece_storage, piece_storage), n.storage_options),
      piece_color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> piece_color, piece_color), v_colors) where product_id = p_id;
  end if;
  return p_id;
end $$;

-- ---------------------------------------------------------------- the weekly copy

-- The login for the ledger stays out of the copy. After a copy is put back, the owner links the two again, and the phones find their products.
create or replace function public.export_shop() returns json
language plpgsql stable set search_path = '' set statement_timeout = '60s' as $$
declare
  v_table text; v_text text; v_count bigint;
  v_tables text[] := '{}'; v_rows text[] := '{}';
begin
  for v_table in
    select c.relname from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
      and c.relname not in ('staff_login_attempts', 'notifications', 'staff_devices', 'ledger_link')
    order by c.relname
  loop
    execute format('select coalesce(json_agg(to_jsonb(t) - ''password_hash''), ''[]'')::text, count(*) from public.%I t', v_table) into v_text, v_count;
    v_tables := v_tables || (to_json(v_table)::text || ':' || v_text);
    v_rows := v_rows || (to_json(v_table)::text || ':' || v_count);
  end loop;
  return (format('{"shop":"iPhone World","format":1,"made_at":%s,"tables":{', to_json(now())) || array_to_string(v_tables, E',\n')
    || E'},\n"rows":{' || array_to_string(v_rows, ',') || '},"complete":true}')::json;
end $$;

do $$
declare
  f text;
begin
  foreach f in array array['lock_ledger()', 'ledger_sync(bigint, jsonb)', 'ledger_note(public.ledger_phones, text, text)', 'ledger_put(text[], jsonb, text)', 'ledger_take_out(text, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  revoke all on function public.keep_ledger_phones() from public, anon, authenticated;
  revoke all on function public.free_ledger_phones() from public, anon, authenticated;
end $$;
