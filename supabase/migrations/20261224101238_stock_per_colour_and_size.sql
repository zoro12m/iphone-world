-- Stock for each colour and storage size. A product had one number for all of them, so with three black phones on the
-- shelf the shop still sold a blue one.
-- products.stock stays: it is always the sum of the rows here.

-- One row for each size and colour of a product. An empty text means that it has no size or no colour to choose.
-- A row can outlive its colour: when staff take a colour off the list, its pieces are still on the shelf. They count as
-- stock and staff can sell or count them, but the shop does not offer them.
create table if not exists public.product_stock (
  product_id integer not null references public.products (id) on delete cascade,
  storage text not null default '',
  color text not null default '',
  stock integer not null default 0 check (stock >= 0),
  primary key (product_id, storage, color)
);
alter table public.product_stock enable row level security;

-- The stock book says which one moved, and stock_after counts that one. One movement can now write several lines, one
-- for each size and colour, so the key that makes a retry harmless is unique together with them.
alter table public.stock_movements add column if not exists storage text, add column if not exists color text;
alter table public.stock_movements drop constraint if exists stock_movements_key_key;
create unique index if not exists stock_movements_key_idx on public.stock_movements (key, storage, color) nulls not distinct where key is not null;

-- A customer waits for one size and colour, not for any of them.
alter table public.stock_alerts add column if not exists storage text, add column if not exists color text;

-- ------------------------------------------------------------------ helpers

create or replace function public.color_names(p_colors jsonb) returns text[]
language sql immutable set search_path = '' as $$
  select array(select c ->> 'name' from jsonb_array_elements(p_colors) c);
$$;

-- What to write for a size or a colour: nothing when the product has none, and the only one when there is no choice.
create or replace function public.piece_part(p_value text, p_options text[]) returns text
language sql immutable set search_path = '' as $$
  select case
    when cardinality(p_options) = 0 then ''
    when coalesce(p_value, '') = '' and cardinality(p_options) = 1 then p_options[1]
    else coalesce(p_value, '') end;
$$;

-- What is on the shelf now. Where a product has several, nobody told us which ones they are, so they wait to be counted.
insert into public.product_stock (product_id, storage, color, stock)
  select id, public.piece_part('', storage_options), public.piece_part('', public.color_names(colors)), stock
  from public.products where stock > 0
  on conflict do nothing;

-- ------------------------------------------------------------------ every change of stock

-- The same as before, plus the size and the colour, and what is left of that one.
create or replace function public.log_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  c jsonb := coalesce(nullif(current_setting('shop.stock', true), '')::jsonb, '{}');
  v_before integer := case when tg_op = 'INSERT' then 0 else old.stock end;
begin
  if new.stock = v_before then
    return null;
  end if;
  insert into public.stock_movements (product_id, product_name, storage, color, change, stock_after, reason, unit_price, unit_cost, note, ref, by_name, key)
  values (new.id, new.name_en, nullif(c ->> 'storage', ''), nullif(c ->> 'color', ''), new.stock - v_before, coalesce((c ->> 'left')::integer, new.stock),
    coalesce(c ->> 'reason', case when tg_op = 'INSERT' then 'added' when new.sold_count > old.sold_count then 'order' else 'edited' end),
    (c ->> 'unit_price')::numeric, new.cost_price, c ->> 'note', c ->> 'ref', c ->> 'by', (c ->> 'key')::uuid);
  return null;
end $$;

-- The one place that moves pieces: the row of the size and colour, the sum on the product, and the line in the book.
-- Returns how many of that one are left, or nothing when there are not enough. p_about says why, for the book.
create or replace function public.change_stock(p_id integer, p_storage text, p_color text, p_change integer, p_about jsonb,
  p_sold integer default 0, p_cost numeric default null) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  pr public.products;
  v_storage text;
  v_color text;
  v_left integer;
begin
  -- The product is the lock for all its sizes and colours. Everyone takes it first, so nobody waits in a circle.
  select * into pr from public.products where id = p_id for update;
  if not found then
    return null;
  end if;
  v_storage := public.piece_part(p_storage, pr.storage_options);
  v_color := public.piece_part(p_color, public.color_names(pr.colors));

  if p_change < 0 then
    update public.product_stock set stock = stock + p_change
      where product_id = p_id and storage = v_storage and color = v_color and stock + p_change >= 0
      returning stock into v_left;
    if not found then
      return null;
    end if;
  else
    insert into public.product_stock as s (product_id, storage, color, stock) values (p_id, v_storage, v_color, p_change)
      on conflict (product_id, storage, color) do update set stock = s.stock + excluded.stock
      returning s.stock into v_left;
  end if;

  perform set_config('shop.stock', jsonb_strip_nulls(p_about || jsonb_build_object('storage', v_storage, 'color', v_color, 'left', v_left))::text, true);
  update public.products set stock = stock + p_change, sold_count = greatest(0, sold_count + p_sold),
    cost_price = coalesce(p_cost, cost_price), updated_at = now() where id = p_id;
  -- Nothing later in the same transaction may borrow this reason.
  perform set_config('shop.stock', '', true);
  return v_left;
end $$;

-- ------------------------------------------------------------------ checkout

-- The same as before, but it looks at the size and colour that was chosen, and says how many of it are left.
create or replace function public.price_order(p jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  it jsonb;
  pr public.products;
  zone public.delivery_zones;
  promo public.promo_codes;
  v_qty integer;
  v_storage text;
  v_color text;
  v_left integer;
  v_unit numeric(10, 2);
  v_lines jsonb := '[]';
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_fee numeric(10, 2) := 0;
  v_free_over numeric;
  v_code text := upper(nullif(trim(p ->> 'promo_code'), ''));
  v_pickup boolean := coalesce(p ->> 'payment_method', 'cod') = 'pickup';
begin
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then
    raise exception 'empty_bag';
  end if;

  for it in select value from jsonb_array_elements(p -> 'items') loop
    select * into pr from public.products where slug = it ->> 'slug' and active;
    if not found then
      raise exception 'product_gone' using detail = coalesce(it ->> 'slug', '');
    end if;

    v_qty := (it ->> 'qty')::integer;
    if v_qty is null or v_qty not between 1 and 10 then
      raise exception 'bad_quantity' using detail = pr.name_en;
    end if;

    -- A size or colour that the product does not have any more is left out. One that it has must be on its list.
    v_storage := case when cardinality(pr.storage_options) > 0 then nullif(it ->> 'storage', '') end;
    if cardinality(pr.storage_options) > 0 and (v_storage is null or v_storage <> all (pr.storage_options)) then
      raise exception 'choose_storage' using detail = pr.name_en;
    end if;

    v_color := case when jsonb_array_length(pr.colors) > 0 then nullif(it ->> 'color', '') end;
    if jsonb_array_length(pr.colors) > 0 and (v_color is null or v_color <> all (public.color_names(pr.colors))) then
      raise exception 'choose_color' using detail = pr.name_en;
    end if;

    v_left := case when not pr.preorder then coalesce((select s.stock from public.product_stock s
      where s.product_id = pr.id and s.storage = coalesce(v_storage, '') and s.color = coalesce(v_color, '')), 0) end;

    v_unit := case when pr.price_on_request then 0
      else coalesce((pr.storage_prices ->> v_storage)::numeric, pr.price) end;
    v_subtotal := v_subtotal + v_unit * v_qty;

    v_lines := v_lines || jsonb_build_object(
      'product_id', pr.id, 'slug', pr.slug, 'name', pr.name_en, 'qty', v_qty,
      'storage', v_storage, 'color', v_color, 'unit_price', v_unit,
      'image', pr.images -> 0 ->> 'url', 'preorder', pr.preorder, 'price_on_request', pr.price_on_request,
      'left', v_left, 'available', pr.preorder or v_left >= v_qty
    );
  end loop;

  if not v_pickup and nullif(p ->> 'zone_id', '') is not null then
    select * into zone from public.delivery_zones where id = (p ->> 'zone_id')::integer and active;
    if not found then
      raise exception 'zone_gone';
    end if;
    v_fee := zone.fee;
  end if;

  if v_code is not null then
    select * into promo from public.promo_codes
      where upper(code) = v_code and active
        and (starts_at is null or starts_at <= now())
        and (expires_at is null or expires_at > now())
        and (max_uses is null or used_count < max_uses);
    if not found then
      raise exception 'promo_invalid';
    end if;
    if v_subtotal < promo.min_subtotal then
      raise exception 'promo_minimum' using detail = promo.min_subtotal::text;
    end if;
    v_discount := least(v_subtotal, case when promo.type = 'percent'
      then round(v_subtotal * least(promo.value, 100) / 100, 2) else promo.value end);
  end if;

  -- Free delivery from an amount, counted after the discount. Zero or nothing turns it off.
  select case when jsonb_typeof(value) = 'number' then (value #>> '{}')::numeric end into v_free_over
    from public.settings where key = 'freeDeliveryOver';
  if v_free_over > 0 and v_subtotal - v_discount >= v_free_over then
    v_fee := 0;
  end if;

  return jsonb_build_object(
    'lines', v_lines, 'subtotal', v_subtotal, 'discount', v_discount, 'delivery_fee', v_fee,
    'total', v_subtotal - v_discount + v_fee, 'promo_id', promo.id, 'promo_code', promo.code
  );
end $$;

-- The same as before, but it takes the size and colour that was ordered.
create or replace function public.place_order(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  v_id uuid;
  v_number text;
  q jsonb;
  r record;
begin
  if v_key is null then
    raise exception 'missing_key';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 0));
  select id into v_id from public.orders where idempotency_key = v_key;
  if found then
    return public.order_receipt(v_id);
  end if;

  q := public.price_order(p);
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
    has_preorder, has_price_on_request, history
  ) values (
    v_number, v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', nullif(p ->> 'email', ''),
    nullif(p ->> 'zone_id', '')::integer, coalesce(p ->> 'city', ''), coalesce(p ->> 'address', ''), nullif(p ->> 'notes', ''),
    (q ->> 'subtotal')::numeric, (q ->> 'discount')::numeric, (q ->> 'delivery_fee')::numeric, (q ->> 'total')::numeric,
    q ->> 'promo_code', coalesce(p ->> 'payment_method', 'cod'), coalesce(p ->> 'locale', 'en'),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'preorder')::boolean),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'price_on_request')::boolean),
    public.history_entry('pending')
  ) returning id into v_id;

  insert into public.order_items (order_id, product_id, name, image, unit_price, unit_cost, quantity, color, storage, preorder, price_on_request)
  select v_id, pr.id, l ->> 'name', l ->> 'image', (l ->> 'unit_price')::numeric, pr.cost_price, (l ->> 'qty')::integer,
    l ->> 'color', l ->> 'storage', (l ->> 'preorder')::boolean, (l ->> 'price_on_request')::boolean
  from jsonb_array_elements(q -> 'lines') l join public.products pr on pr.id = (l ->> 'product_id')::integer;

  insert into public.notifications (kind, ref, body)
  select 'order', v_number, format(E'New order %s\n%s, %s\n%s\nTotal $%s, %s',
    v_number, p ->> 'name', p ->> 'phone',
    string_agg(format('%sx %s', l ->> 'qty', concat_ws(', ', l ->> 'name', l ->> 'storage', l ->> 'color')), E'\n'),
    q ->> 'total', case when p ->> 'payment_method' = 'pickup' then 'pick up in store' else 'cash on delivery' end)
  from jsonb_array_elements(q -> 'lines') l;

  return public.order_receipt(v_id);
end $$;

-- ------------------------------------------------------------------ staff

-- The same as before, but every piece goes back to its own size and colour.
create or replace function public.staff_set_order_status(p_number text, p_status text, p_by text) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  o public.orders;
  r record;
begin
  if p_status not in ('pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled') then
    raise exception 'bad_status';
  end if;
  select * into o from public.orders where number = p_number for update;
  if not found then
    raise exception 'not_found';
  end if;
  if o.status = p_status then
    return public.order_receipt(o.id);
  end if;
  if o.status = 'cancelled' then
    raise exception 'already_cancelled';
  end if;
  if p_status = 'cancelled' then
    for r in
      select product_id as id, storage, color, sum(quantity)::integer as qty from public.order_items
      where order_id = o.id and not preorder and product_id is not null group by 1, 2, 3 order by 1, 2, 3
    loop
      perform public.change_stock(r.id, r.storage, r.color, r.qty, jsonb_build_object('reason', 'cancelled', 'ref', p_number, 'by', p_by), -r.qty);
    end loop;
  end if;
  update public.orders set status = p_status, seen_by_admin = true, updated_at = now(),
    history = history || public.history_entry(p_status, p_by) where id = o.id;
  return public.order_receipt(o.id);
end $$;

-- Staff move stock by hand: a delivery arrives, a piece is sold over the counter, comes back, breaks, or the shelf is counted.
-- p.pieces is a list of {storage, color, quantity}, so one delivery or one count can hold several. All of it happens or
-- nothing does, and the key makes a retry harmless. "counted" sets the stock to the quantity; the other reasons add or take it.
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

-- Adds a product (p_id is null) or changes one, and returns its number.
-- p.pieces is how many there are of each size and colour, only for a new product. After that, stock changes in Stock.
-- p.renamed says which size or colour got another name, like {"sizes": {}, "colors": {"Blak": "Black"}}, so its pieces go along.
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
      active, featured, best_seller, preorder, price_on_request, condition, storage_options, storage_prices, colors, images, specs, compatible_models)
    values (n.slug, n.name_en, n.description_en, n.brand, n.category_id, n.price, n.compare_at_price, n.cost_price, n.low_stock_threshold,
      n.active, n.featured, n.best_seller, n.preorder, n.price_on_request, n.condition, n.storage_options, n.storage_prices, n.colors, n.images, n.specs, n.compatible_models)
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
    compare_at_price = n.compare_at_price, cost_price = n.cost_price, low_stock_threshold = n.low_stock_threshold, active = n.active, featured = n.featured,
    best_seller = n.best_seller, preorder = n.preorder, price_on_request = n.price_on_request, condition = n.condition, storage_options = n.storage_options,
    storage_prices = n.storage_prices, colors = n.colors, images = n.images, specs = n.specs, compatible_models = n.compatible_models, updated_at = now()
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
  end if;
  return p_id;
end $$;

-- ------------------------------------------------------------------ access

do $$
declare f text;
begin
  foreach f in array array[
    'color_names(jsonb)', 'piece_part(text, text[])', 'log_stock()', 'change_stock(integer, text, text, integer, jsonb, integer, numeric)',
    'price_order(jsonb)', 'place_order(jsonb)', 'staff_set_order_status(text, text, text)', 'staff_move_stock(jsonb)', 'staff_save_product(integer, jsonb, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

revoke all on public.product_stock from public, anon, authenticated, service_role;
grant select, insert, update on public.product_stock to service_role;
