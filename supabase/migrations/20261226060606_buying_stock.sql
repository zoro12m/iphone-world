-- Buying stock: who it came from, what each piece cost, what is paid, and what the shop still owes. See docs/ledger-link.md.
--
-- Until now a product had one cost, and a new delivery changed it for the pieces that were there before. Now every size and colour has the
-- average of what its pieces really cost, and every purchase keeps its own prices.

-- ---------------------------------------------------------------- what the pieces cost

-- What one piece of this size and colour cost, on average. Empty when nobody said. Only the owner may see it, like products.cost_price,
-- which stays: the average of the whole product.
alter table public.product_stock add column cost numeric(12, 4) check (cost >= 0);
update public.product_stock s set cost = p.cost_price from public.products p where p.id = s.product_id and p.cost_price is not null;

-- The same function as before. The line now says what this size and colour cost, and not what the product costs on average.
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
    (c ->> 'unit_price')::numeric, case when c ? 'left' then (c ->> 'unit_cost')::numeric else new.cost_price end, c ->> 'note', c ->> 'ref', c ->> 'by', (c ->> 'key')::uuid);
  return null;
end $$;

-- What one piece of the product costs on average, over everything on the shelf. With nothing there it is the last cost anybody knew.
create function public.set_product_cost(p_id integer, p_else numeric) returns void
language sql volatile set search_path = '' as $$
  update public.products p set cost_price = round(coalesce((select sum(s.stock * s.cost) / sum(s.stock) from public.product_stock s
    where s.product_id = p.id and s.stock > 0 and s.cost is not null), p_else), 2) where p.id = p_id;
$$;

-- The same function as before. New is that pieces that come in at a price (p_cost) change the average of their own size and colour only.
-- Pieces that come in without one count as what the others cost.
create or replace function public.change_stock(p_id integer, p_storage text, p_color text, p_change integer, p_about jsonb,
  p_sold integer default 0, p_cost numeric default null) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  pr public.products;
  v_storage text;
  v_color text;
  v_left integer;
  v_cost numeric;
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
      returning stock, cost into v_left, v_cost;
    if not found then
      return null;
    end if;
  else
    -- Nobody said what these cost: like the others of that size, or like the product.
    v_cost := coalesce(p_cost, (select max(o.cost) from public.product_stock o where o.product_id = p_id and o.storage = v_storage and o.color = v_color),
      (select max(o.cost) from public.product_stock o where o.product_id = p_id and o.storage = v_storage), pr.cost_price);
    insert into public.product_stock as s (product_id, storage, color, stock, cost) values (p_id, v_storage, v_color, p_change, v_cost)
      on conflict (product_id, storage, color) do update set stock = s.stock + excluded.stock,
        cost = case when s.stock = 0 or s.cost is null or p_change = 0 then excluded.cost else (s.stock * s.cost + p_change * excluded.cost) / (s.stock + p_change) end
      returning s.stock into v_left;
  end if;

  perform set_config('shop.stock', jsonb_strip_nulls(p_about || jsonb_build_object('storage', v_storage, 'color', v_color, 'left', v_left, 'unit_cost', round(v_cost, 2)))::text, true);
  update public.products set stock = stock + p_change, sold_count = greatest(0, sold_count + p_sold), updated_at = now() where id = p_id;
  -- Nothing later in the same transaction may borrow this reason.
  perform set_config('shop.stock', '', true);
  if p_cost is not null then
    perform public.set_product_cost(p_id, p_cost);
  end if;
  return v_left;
end $$;

-- ---------------------------------------------------------------- suppliers and purchases

create table public.suppliers (
  id integer generated always as identity primary key,
  name text not null check (length(name) between 1 and 80),
  phone text not null default '' check (length(phone) <= 40),
  note text not null default '' check (length(note) <= 500),
  created_at timestamptz not null default now()
);
-- "Apple Store Beirut" and "apple store beirut" are one.
create unique index suppliers_name_idx on public.suppliers (lower(name));

create table public.purchases (
  id integer generated always as identity primary key,
  number text not null unique,
  key uuid not null unique,
  -- Empty when nobody wrote down where it came from. Then nothing can be owed either.
  supplier_id integer references public.suppliers (id),
  day date not null,
  total numeric(12, 2) not null check (total >= 0),
  -- The sum of its payments, kept by the functions below.
  paid numeric(12, 2) not null default 0 check (paid between 0 and total),
  pay_by date,
  note text not null default '' check (length(note) <= 500),
  by_name text,
  -- Since when it does not count any more: it was written down by mistake.
  undone_at timestamptz,
  owed numeric(12, 2) generated always as (case when undone_at is null then total - paid else 0 end) stored,
  created_at timestamptz not null default now()
);
create index purchases_day_idx on public.purchases (day desc, id desc);
create index purchases_supplier_idx on public.purchases (supplier_id) where supplier_id is not null;
create index purchases_owed_idx on public.purchases (pay_by) where owed > 0;

create table public.purchase_lines (
  id integer generated always as identity primary key,
  purchase_id integer not null references public.purchases (id) on delete cascade,
  product_id integer references public.products (id) on delete set null,
  -- As it was called on that day.
  name text not null,
  storage text not null default '',
  color text not null default '',
  quantity integer not null check (quantity > 0),
  unit_cost numeric(10, 2) not null check (unit_cost >= 0),
  imeis text[] not null default '{}',
  -- What the pieces that were there before cost, and what the product cost on average, so undoing the purchase can go back to both.
  cost_before numeric(12, 4),
  product_cost_before numeric(10, 2)
);
create index purchase_lines_purchase_idx on public.purchase_lines (purchase_id);
create index purchase_lines_product_idx on public.purchase_lines (product_id) where product_id is not null;

create table public.purchase_payments (
  id integer generated always as identity primary key,
  purchase_id integer not null references public.purchases (id) on delete cascade,
  key uuid not null unique,
  amount numeric(12, 2) not null check (amount > 0),
  day date not null,
  note text not null default '' check (length(note) <= 300),
  -- Whether the owner's money ledger is asked to write it down as well.
  to_ledger boolean not null default false,
  by_name text,
  undone_at timestamptz,
  created_at timestamptz not null default now()
);
create index purchase_payments_purchase_idx on public.purchase_payments (purchase_id);

alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_lines enable row level security;
alter table public.purchase_payments enable row level security;
revoke all on public.suppliers, public.purchases, public.purchase_lines, public.purchase_payments from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.suppliers to service_role;
grant select, insert, update on public.purchases, public.purchase_lines, public.purchase_payments to service_role;

-- What day it is in the shop.
create function public.shop_day() returns date
language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Beirut')::date;
$$;

/*
 * Pays a part of a purchase, or all of it. Called with the purchase locked.
 */
create function public.add_payment(p_purchase public.purchases, p_key uuid, p_amount numeric, p_day date, p_note text, p_ledger boolean, p_by text) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  v_id integer;
begin
  if p_amount is null or p_amount <= 0 then
    raise exception 'bad_amount_paid';
  end if;
  if p_day is null or p_day > public.shop_day() then
    raise exception 'day_ahead';
  end if;
  update public.purchases set paid = paid + p_amount, pay_by = case when paid + p_amount < total then pay_by end
    where id = p_purchase.id and paid + p_amount <= total;
  if not found then
    raise exception 'paid_too_much' using detail = (select owed from public.purchases where id = p_purchase.id)::text;
  end if;
  insert into public.purchase_payments (purchase_id, key, amount, day, note, to_ledger, by_name)
    values (p_purchase.id, p_key, p_amount, p_day, coalesce(p_note, ''), coalesce(p_ledger, false), p_by) returning id into v_id;
  return v_id;
end $$;

/*
 * Writes a purchase down: the pieces go on the shelf, each size and colour gets its new average, and the stock book says where they came from.
 * p: {key, supplier, phone, day, note, pay_by, paid, ledger, by, lines: [{product_id, storage, color, quantity, unit_cost, imeis}]}. All of it or nothing.
 */
create function public.save_purchase(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  v_name text := nullif(btrim(p ->> 'supplier'), '');
  v_day date := (p ->> 'day')::date;
  v_paid numeric := coalesce((p ->> 'paid')::numeric, 0);
  v_by text := p ->> 'by';
  v_supplier integer;
  b public.purchases;
  pr public.products;
  v_colors text[];
  v_storage text;
  v_color text;
  v_before numeric;
  v_total numeric;
  it record;
begin
  if v_key is null then
    raise exception 'missing_key';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 0));
  select * into b from public.purchases where key = v_key;
  if found then
    return jsonb_build_object('number', b.number);
  end if;
  if v_day is null or v_day > public.shop_day() then
    raise exception 'day_ahead';
  end if;
  select sum(x.quantity * x.unit_cost) into v_total from jsonb_to_recordset(p -> 'lines') as x (quantity integer, unit_cost numeric)
    having bool_and(coalesce(x.quantity, 0) > 0 and coalesce(x.unit_cost, -1) >= 0);
  if v_total is null then
    raise exception 'bad_amount';
  end if;
  if v_paid > v_total then
    raise exception 'paid_too_much' using detail = v_total::text;
  end if;
  if v_name is null and v_paid < v_total then
    raise exception 'choose_supplier';
  end if;
  if v_name is not null then
    insert into public.suppliers (name, phone) values (v_name, coalesce(p ->> 'phone', '')) on conflict (lower(name)) do nothing;
    select id into v_supplier from public.suppliers where lower(name) = lower(v_name);
  end if;

  loop
    b.number := public.new_reference('BU');
    exit when not exists (select 1 from public.purchases where number = b.number);
  end loop;
  insert into public.purchases (number, key, supplier_id, day, total, pay_by, note, by_name)
    values (b.number, v_key, v_supplier, v_day, v_total, case when v_paid < v_total then (p ->> 'pay_by')::date end, coalesce(p ->> 'note', ''), v_by)
    returning * into b;

  -- Products are locked in the same order as everywhere, so nobody waits in a circle.
  for it in
    select x.* from jsonb_to_recordset(p -> 'lines') as x (product_id integer, storage text, color text, quantity integer, unit_cost numeric, imeis text[])
    order by x.product_id, x.storage, x.color
  loop
    if coalesce(cardinality(it.imeis), 0) > it.quantity then
      raise exception 'too_many_imeis';
    end if;
    select * into pr from public.products where id = it.product_id for update;
    if not found then
      raise exception 'not_found';
    end if;
    v_colors := public.color_names(pr.colors);
    v_storage := public.piece_part(it.storage, pr.storage_options);
    v_color := public.piece_part(it.color, v_colors);
    if (cardinality(pr.storage_options) > 0 and v_storage <> all (pr.storage_options)) or (cardinality(v_colors) > 0 and v_color <> all (v_colors)) then
      raise exception 'choose_piece';
    end if;
    select cost into v_before from public.product_stock where product_id = pr.id and storage = v_storage and color = v_color;
    insert into public.purchase_lines (purchase_id, product_id, name, storage, color, quantity, unit_cost, imeis, cost_before, product_cost_before)
      values (b.id, pr.id, pr.name_en, v_storage, v_color, it.quantity, it.unit_cost, coalesce(it.imeis, '{}'), v_before, pr.cost_price);
    perform public.change_stock(pr.id, v_storage, v_color, it.quantity, jsonb_build_object('reason', 'received', 'ref', b.number, 'by', v_by,
      'note', nullif(concat_ws(', ', v_name, case when cardinality(it.imeis) > 0 then 'IMEI ' || array_to_string(it.imeis, ', ') end), '')), 0, it.unit_cost);
  end loop;

  if v_paid > 0 then
    perform public.add_payment(b, gen_random_uuid(), v_paid, v_day, '', (p ->> 'ledger')::boolean, v_by);
  end if;
  return jsonb_build_object('number', b.number);
end $$;

create function public.pay_purchase(p_number text, p_key uuid, p_amount numeric, p_day date, p_note text, p_ledger boolean, p_by text) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  b public.purchases;
  v_id integer;
begin
  select * into b from public.purchases where number = p_number and undone_at is null for update;
  if not found then
    raise exception 'not_found';
  end if;
  select id into v_id from public.purchase_payments where key = p_key;
  if found then
    return v_id;
  end if;
  return public.add_payment(b, p_key, p_amount, p_day, p_note, p_ledger, p_by);
end $$;

-- A payment that was written down by mistake. It stays in the list, crossed out.
create function public.undo_payment(p_id integer) returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_purchase integer;
  v_amount numeric;
begin
  select purchase_id into v_purchase from public.purchase_payments where id = p_id;
  if not found then
    raise exception 'not_found';
  end if;
  perform 1 from public.purchases where id = v_purchase for update;
  update public.purchase_payments set undone_at = now() where id = p_id and undone_at is null returning amount into v_amount;
  if found then
    update public.purchases set paid = paid - v_amount where id = v_purchase;
  end if;
end $$;

-- Takes a purchase back that was written down by mistake, while all its pieces are still there. It stays in the list, crossed out.
create function public.undo_purchase(p_number text, p_by text) returns void
language plpgsql volatile set search_path = '' as $$
declare
  b public.purchases;
  l public.purchase_lines;
  s public.product_stock;
  pay record;
begin
  -- Phones of the ledger count in the same pieces. Whoever changes them takes this lock first.
  perform public.lock_ledger();
  select * into b from public.purchases where number = p_number for update;
  if not found then
    raise exception 'not_found';
  end if;
  if b.undone_at is not null then
    return;
  end if;
  -- The latest line first, so what a size cost before is right again also when it came twice in one purchase.
  for l in select * from public.purchase_lines where purchase_id = b.id and product_id is not null order by product_id, id desc loop
    perform 1 from public.products where id = l.product_id for update;
    select * into s from public.product_stock where product_id = l.product_id and storage = l.storage and color = l.color;
    if not found or s.stock - l.quantity < (select count(*) from public.ledger_phones f
      where f.product_id = l.product_id and f.piece_storage = l.storage and f.piece_color = l.color and f.gone_at is null and f.order_id is null) then
      raise exception 'pieces_sold' using detail = concat_ws(', ', l.name, nullif(l.storage, ''), nullif(l.color, ''));
    end if;
    perform public.change_stock(l.product_id, l.storage, l.color, -l.quantity, jsonb_build_object('reason', 'edited', 'ref', b.number, 'by', p_by, 'note', 'The purchase was undone'));
    -- When nobody knew what the earlier pieces cost, they had taken over the cost of these. That goes away with them.
    update public.product_stock set cost = case when s.stock = l.quantity or (l.cost_before is null and s.cost = l.unit_cost) then l.cost_before when s.cost is not null then greatest(0, (s.stock * s.cost - l.quantity * l.unit_cost) / (s.stock - l.quantity)) end
      where product_id = l.product_id and storage = l.storage and color = l.color;
    perform public.set_product_cost(l.product_id, l.product_cost_before);
  end loop;
  for pay in select id from public.purchase_payments where purchase_id = b.id and undone_at is null loop
    perform public.undo_payment(pay.id);
  end loop;
  update public.purchases set undone_at = now(), pay_by = null where id = b.id;
end $$;

-- ---------------------------------------------------------------- what the desk shows

/*
 * Purchases, the newest first: everything that is not paid yet and the latest others, or whatever mentions some words (a supplier, a product, an
 * IMEI, a number). With them the suppliers, and what was bought in the last 30 days. All of it says what goods cost, so it is only for the owner.
 */
create function public.staff_buying(p_words text default '') returns jsonb
language sql stable set search_path = '' as $$
  with words as (select '%' || replace(replace(replace(lower(btrim(coalesce(p_words, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%' as w, btrim(coalesce(p_words, '')) <> '' as asked),
  found as (
    select b.* from public.purchases b left join public.suppliers s on s.id = b.supplier_id, words
    where (not words.asked and (b.owed > 0 or b.id in (select id from public.purchases order by day desc, id desc limit 60)))
      or (words.asked and (lower(b.number) like words.w or lower(s.name) like words.w or lower(b.note) like words.w
        or exists (select 1 from public.purchase_lines l where l.purchase_id = b.id and lower(concat_ws(' ', l.name, l.storage, l.color, array_to_string(l.imeis, ' '))) like words.w)))
    order by b.day desc, b.id desc limit 200
  )
  select jsonb_build_object(
    'purchases', (select coalesce(jsonb_agg(jsonb_build_object('number', b.number, 'supplier_id', b.supplier_id, 'supplier', s.name, 'phone', s.phone, 'day', b.day, 'total', b.total, 'paid', b.paid, 'owed', b.owed,
        'pay_by', b.pay_by, 'note', b.note, 'by_name', b.by_name, 'undone_at', b.undone_at,
        'lines', (select coalesce(jsonb_agg(jsonb_build_object('product_id', l.product_id, 'name', l.name, 'storage', l.storage, 'color', l.color, 'quantity', l.quantity, 'unit_cost', l.unit_cost, 'imeis', l.imeis) order by l.id), '[]')
          from public.purchase_lines l where l.purchase_id = b.id),
        'payments', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'amount', m.amount, 'day', m.day, 'note', m.note, 'by_name', m.by_name, 'undone_at', m.undone_at) order by m.day, m.id), '[]')
          from public.purchase_payments m where m.purchase_id = b.id)) order by b.day desc, b.id desc), '[]')
      from found b left join public.suppliers s on s.id = b.supplier_id),
    'suppliers', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'phone', s.phone, 'note', s.note, 'purchases', x.n, 'bought', x.bought, 'owed', x.owed, 'last', x.last) order by x.owed desc, lower(s.name)), '[]')
      from public.suppliers s cross join lateral (select count(*)::integer as n, coalesce(sum(total), 0) as bought, coalesce(sum(owed), 0) as owed, max(day) as last
        from public.purchases where supplier_id = s.id and undone_at is null) x),
    'month', (select coalesce(sum(total), 0) from public.purchases where undone_at is null and day > public.shop_day() - 30),
    'owed', (select coalesce(sum(owed), 0) from public.purchases where owed > 0)
  );
$$;

/*
 * How fast every size and colour sells: pieces in the last 30 and 90 days, online and at the counter, without what came back. With it when the
 * last one went, and since when the shop has them. Phones that left the ledger count as sold.
 */
create function public.stock_speed() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('product_id', product_id, 'storage', storage, 'color', color, 'month', month, 'season', season, 'sold_at', sold_at, 'since', since)), '[]') from (
    select product_id, coalesce(storage, '') as storage, coalesce(color, '') as color,
      greatest(0, coalesce(-sum(change) filter (where reason in ('order', 'cancelled', 'sold', 'returned', 'ledger') and created_at > now() - interval '30 days'), 0))::integer as month,
      greatest(0, coalesce(-sum(change) filter (where reason in ('order', 'cancelled', 'sold', 'returned', 'ledger') and created_at > now() - interval '90 days'), 0))::integer as season,
      max(created_at) filter (where change < 0 and reason in ('order', 'sold', 'ledger')) as sold_at,
      min(created_at) filter (where change > 0) as since
    from public.stock_movements where product_id is not null group by 1, 2, 3) x;
$$;

-- ---------------------------------------------------------------- orders and products

-- The same function as before. New is that an order remembers what this size and colour cost, not the product on average.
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
  select v_id, pr.id, l ->> 'name', l ->> 'image', (l ->> 'unit_price')::numeric,
    case when (l ->> 'preorder')::boolean then pr.cost_price else round(s.cost, 2) end, (l ->> 'qty')::integer,
    l ->> 'color', l ->> 'storage', (l ->> 'preorder')::boolean, (l ->> 'price_on_request')::boolean
  from jsonb_array_elements(q -> 'lines') l join public.products pr on pr.id = (l ->> 'product_id')::integer
    left join public.product_stock s on s.product_id = pr.id and s.storage = public.piece_part(l ->> 'storage', pr.storage_options) and s.color = public.piece_part(l ->> 'color', public.color_names(pr.colors));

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

-- The same function as before. New is that a cost somebody types counts for every piece on the shelf, and that the cost of a size or colour
-- goes along when it gets another name. New products get a short code, and barcodes go along with their size and colour.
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
      active, featured, best_seller, preorder, price_on_request, condition, storage_options, storage_prices, colors, images, specs, compatible_models, fits_all, arrives, code)
    values (n.slug, n.name_en, n.description_en, n.brand, n.category_id, n.price, n.compare_at_price, n.cost_price, n.low_stock_threshold,
      n.active, n.featured, n.best_seller, n.preorder, n.price_on_request, n.condition, n.storage_options, n.storage_prices, n.colors, n.images, n.specs, n.compatible_models,
      coalesce(n.fits_all, false), coalesce(n.arrives, ''), n.code)
    returning id into p_id;
    for it in select * from jsonb_to_recordset(coalesce(p -> 'pieces', '[]')) as x (storage text, color text, quantity integer) where quantity > 0 loop
      if (cardinality(n.storage_options) > 0 and public.piece_part(it.storage, n.storage_options) <> all (n.storage_options))
        or (cardinality(v_colors) > 0 and public.piece_part(it.color, v_colors) <> all (v_colors)) then
        raise exception 'choose_piece';
      end if;
      perform public.change_stock(p_id, it.storage, it.color, it.quantity, jsonb_build_object('reason', 'added', 'by', p_by));
    end loop;
    perform public.save_codes(p_id, coalesce(p -> 'codes', '[]'), true);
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
    fits_all = coalesce(n.fits_all, was.fits_all), arrives = coalesce(n.arrives, was.arrives), code = case when p ? 'code' then n.code else was.code end, updated_at = now()
    where id = p_id;

  -- A cost that somebody types counts for every piece that is there.
  if p ? 'cost_price' and n.cost_price is distinct from was.cost_price then
    update public.product_stock set cost = n.cost_price where product_id = p_id;
  end if;

  if was.storage_options is distinct from n.storage_options or public.color_names(was.colors) is distinct from v_colors then
    -- The pieces follow the new list where that is certain: another name, the only size there is, or no sizes any more.
    -- All others keep the name they had. The sum stays the same, so there is nothing to write in the book.
    select jsonb_agg(x) into v_rows from (
      select public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options) as storage,
        public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) as color, sum(stock)::integer as stock,
        coalesce(sum(stock * cost) / nullif(sum(stock) filter (where cost is not null), 0), max(cost)) as cost
      from public.product_stock where product_id = p_id group by 1, 2) x;
    update public.product_stock set stock = 0 where product_id = p_id;
    insert into public.product_stock (product_id, storage, color, stock, cost)
      select p_id, x.storage, x.color, x.stock, x.cost from jsonb_to_recordset(coalesce(v_rows, '[]')) as x (storage text, color text, stock integer, cost numeric)
      on conflict (product_id, storage, color) do update set stock = excluded.stock, cost = excluded.cost;
    -- Whoever waits for one of them goes along with the new name.
    update public.stock_alerts set storage = coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), color = coalesce(p -> 'renamed' -> 'colors' ->> color, color)
      where product_id = p_id and not notified;
    -- And so do the phones from the ledger that lie there.
    update public.ledger_phones set piece_storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> piece_storage, piece_storage), n.storage_options),
      piece_color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> piece_color, piece_color), v_colors) where product_id = p_id;
    -- And the purchases they came with, so one can still be undone.
    update public.purchase_lines set storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options),
      color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) where product_id = p_id;
    update public.product_codes set storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options),
      color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) where product_id = p_id;
  end if;
  -- Left out by a form that did not change them.
  if p ? 'codes' then
    perform public.save_codes(p_id, p -> 'codes', true);
  end if;
  return p_id;
end $$;

do $$
declare
  f text;
begin
  foreach f in array array['shop_day()', 'set_product_cost(integer, numeric)', 'add_payment(public.purchases, uuid, numeric, date, text, boolean, text)', 'save_purchase(jsonb)', 'pay_purchase(text, uuid, numeric, date, text, boolean, text)',
    'undo_payment(integer)', 'undo_purchase(text, text)', 'staff_buying(text)', 'stock_speed()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
