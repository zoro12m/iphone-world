-- From the review of 24 December 2026: money that is really in, a total the customer said yes to, fit that is known and not
-- guessed, a visit that is asked for and one that is confirmed, and small counts of what visitors do.
--
-- Only adds columns and a table, and replaces functions. A site version from before this still works with it.

-- ------------------------------------------------------------------ columns

alter table public.products add column if not exists fits_all boolean not null default false, add column if not exists arrives text not null default '';
comment on column public.products.fits_all is
  'True when somebody checked that it fits every iPhone. False with no compatible_models means: nobody said, so the shop does not promise it.';
comment on column public.products.arrives is 'For a pre-order: when it is expected, in the words of the shop.';

alter table public.orders add column if not exists source text not null default 'website';
alter table public.orders drop constraint if exists orders_source_check;
alter table public.orders add constraint orders_source_check check (source in ('website', 'staff'));

alter table public.trade_in_requests add column if not exists wanted text;
comment on column public.trade_in_requests.wanted is 'The phone they would like instead, when they chose one.';

alter table public.repair_bookings drop constraint if exists repair_bookings_status_check;
alter table public.repair_bookings add constraint repair_bookings_status_check check
  (status in ('booked', 'visit_confirmed', 'received', 'diagnosing', 'waiting_approval', 'repairing', 'ready', 'collected', 'cancelled'));

-- How often something happened on a day. No visitor, no phone number, no address: only the event, and for a search without an
-- answer the words.
create table if not exists public.site_counts (
  day date not null,
  event text not null,
  label text not null default '',
  times integer not null default 0,
  primary key (day, event, label)
);
alter table public.site_counts enable row level security;

-- ------------------------------------------------------------------ orders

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
  v_lost_free boolean := false;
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
      'image', pr.images -> 0 ->> 'url', 'preorder', pr.preorder, 'arrives', pr.arrives, 'condition', pr.condition, 'price_on_request', pr.price_on_request,
      'left', v_left, 'available', pr.preorder or v_left >= v_qty
    );
  end loop;

  -- Two lines about the same piece share what is on the shelf, so the bag already says it when both do not fit.
  select jsonb_agg(case when x.wanted > (x.l ->> 'left')::integer then x.l || '{"available": false}' else x.l end order by x.n) into v_lines from (
    select l, n, sum((l ->> 'qty')::integer) over (partition by l ->> 'product_id', l ->> 'storage', l ->> 'color') as wanted
    from jsonb_array_elements(v_lines) with ordinality t (l, n)) x;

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
  -- The code took the order below the amount for free delivery. The bag says so, and the customer decides.
  elsif v_free_over > 0 and v_subtotal >= v_free_over and v_fee > 0 then
    v_lost_free := true;
  end if;

  return jsonb_build_object(
    'lines', v_lines, 'subtotal', v_subtotal, 'discount', v_discount, 'delivery_fee', v_fee,
    'total', v_subtotal - v_discount + v_fee, 'promo_id', promo.id, 'promo_code', promo.code, 'lost_free_delivery', v_lost_free
  );
end $$;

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

-- The price of something "on request", once staff and the customer agreed on it. It can be corrected until the order is cancelled.
create or replace function public.staff_agree_price(p_number text, p_item integer, p_price numeric) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  o public.orders;
begin
  if p_price is null or p_price <= 0 then
    raise exception 'bad_price';
  end if;
  select * into o from public.orders where number = p_number for update;
  if not found then
    raise exception 'not_found';
  end if;
  if o.status = 'cancelled' then
    raise exception 'already_cancelled';
  end if;
  update public.order_items set unit_price = p_price where id = p_item and order_id = o.id and price_on_request;
  if not found then
    raise exception 'not_found';
  end if;
  update public.orders set subtotal = x.subtotal, total = x.subtotal - discount + delivery_fee, has_price_on_request = x.open, updated_at = now()
    from (select sum(unit_price * quantity) as subtotal, bool_or(price_on_request and unit_price = 0) as open from public.order_items where order_id = o.id) x
    where id = o.id;
  return public.order_receipt(o.id);
end $$;

-- ------------------------------------------------------------------ repairs, trade-ins and tracking

create or replace function public.book_repair(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  v_services text[] := array(select distinct value from jsonb_array_elements_text(p -> 'services'));
  v_estimate numeric(10, 2);
  b public.repair_bookings;
begin
  -- Only show a total when every chosen repair has a price for this model.
  select case when count(*) = cardinality(v_services) then sum(price) end into v_estimate
    from public.repair_prices where model = p ->> 'model' and service = any (v_services);

  insert into public.repair_bookings (
    number, idempotency_key, user_id, customer_name, phone, model, services, details,
    preferred_date, preferred_time, estimate, history
  ) values (
    public.new_reference('RP'), v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', p ->> 'model', v_services,
    nullif(p ->> 'details', ''), nullif(p ->> 'date', '')::date, nullif(p ->> 'time', ''), v_estimate,
    public.history_entry('booked')
  ) on conflict (idempotency_key) do nothing returning * into b;

  if b.id is null then
    select * into b from public.repair_bookings where idempotency_key = v_key;
  else
    insert into public.notifications (kind, ref, body) values ('repair', b.number, format(
      E'New repair request %s\n%s: %s\nAsked for %s\nOpen the desk to confirm the visit.', b.number, b.model, array_to_string(b.services, ', '),
      concat_ws(' ', coalesce(b.preferred_date::text, 'any day'), b.preferred_time)));
  end if;
  return jsonb_build_object('number', b.number, 'status', b.status, 'estimate', b.estimate,
    'preferred_date', b.preferred_date, 'preferred_time', b.preferred_time);
end $$;

create or replace function public.request_trade_in(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  t public.trade_in_requests;
begin
  insert into public.trade_in_requests (
    number, idempotency_key, user_id, customer_name, phone, model, storage, condition, battery,
    estimate_low, estimate_high, wanted, history
  ) values (
    public.new_reference('TI'), v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', p ->> 'model', p ->> 'storage',
    p ->> 'condition', nullif(p ->> 'battery', ''), (p ->> 'low')::numeric, (p ->> 'high')::numeric, nullif(p ->> 'wanted', ''),
    public.history_entry('requested')
  ) on conflict (idempotency_key) do nothing returning * into t;

  if t.id is null then
    select * into t from public.trade_in_requests where idempotency_key = v_key;
  else
    insert into public.notifications (kind, ref, body) values ('trade_in', t.number, format(
      E'New trade-in %s\n%s %s, %s\nEstimate %s\nOpen the desk for the customer.', t.number, t.model, t.storage, t.condition,
      case when t.estimate_low is null then 'needs a manual offer' else format('$%s to $%s', t.estimate_low, t.estimate_high) end));
  end if;
  return jsonb_build_object('number', t.number, 'status', t.status, 'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high);
end $$;

-- Staff confirm the visit with a day, which may be another one than the customer asked for.
drop function if exists public.staff_update_repair(text, text, numeric, text);
create or replace function public.staff_update_repair(p_number text, p_status text, p_quote numeric, p_by text, p_date date default null, p_time text default null) returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_day date;
begin
  select coalesce(p_date, preferred_date) into v_day from public.repair_bookings where number = p_number for update;
  if not found then
    raise exception 'not_found';
  end if;
  if p_status = 'visit_confirmed' and v_day is null then
    raise exception 'choose_visit_day';
  end if;
  update public.repair_bookings set
    history = case when status = p_status then history else history || public.history_entry(p_status, p_by) end,
    status = p_status, quote = p_quote, preferred_date = v_day, preferred_time = case when p_time is null then preferred_time else nullif(p_time, '') end, updated_at = now()
  where number = p_number;
end $$;

create or replace function public.track(p_number text, p_phone text) returns jsonb
language sql stable set search_path = '' as $$
  select x from (
    select jsonb_build_object('kind', 'order', 'number', o.number, 'status', o.status, 'created_at', o.created_at,
      'updated_at', o.updated_at, 'history', public.public_history(o.history), 'total', o.total, 'payment_method', o.payment_method,
      'subtotal', o.subtotal, 'discount', o.discount, 'delivery_fee', o.delivery_fee, 'has_price_on_request', o.has_price_on_request,
      'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.quantity, 'storage', i.storage, 'color', i.color,
                'unit_price', i.unit_price, 'price_on_request', i.price_on_request) order by i.id), '[]')
                from public.order_items i where i.order_id = o.id)) as x
    from public.orders o
    where o.number = upper(trim(p_number)) and public.normalize_phone(o.phone) = public.normalize_phone(p_phone)
    union all
    select jsonb_build_object('kind', 'repair', 'number', b.number, 'status', b.status, 'created_at', b.created_at,
      'updated_at', b.updated_at, 'history', public.public_history(b.history), 'model', b.model, 'services', to_jsonb(b.services),
      'estimate', b.estimate, 'quote', b.quote, 'preferred_date', b.preferred_date, 'preferred_time', b.preferred_time)
    from public.repair_bookings b
    where b.number = upper(trim(p_number)) and public.normalize_phone(b.phone) = public.normalize_phone(p_phone)
    union all
    select jsonb_build_object('kind', 'trade_in', 'number', t.number, 'status', t.status, 'created_at', t.created_at,
      'updated_at', t.updated_at, 'history', public.public_history(t.history), 'model', t.model, 'storage', t.storage,
      'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high, 'offer', t.offer, 'wanted', t.wanted)
    from public.trade_in_requests t
    where t.number = upper(trim(p_number)) and public.normalize_phone(t.phone) = public.normalize_phone(p_phone)
  ) s where length(public.normalize_phone(p_phone)) >= 6 limit 1;
$$;

create or replace function public.my_activity(p_user uuid) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'created_at' desc), '[]') from (
    select jsonb_build_object('kind', 'order', 'number', number, 'status', status, 'created_at', created_at, 'total', total, 'has_price_on_request', has_price_on_request,
      'title', (select string_agg(i.name, ', ' order by i.id) from public.order_items i where i.order_id = o.id)) as x
    from public.orders o where user_id = p_user
    union all
    select jsonb_build_object('kind', 'repair', 'number', number, 'status', status, 'created_at', created_at, 'title', model)
    from public.repair_bookings where user_id = p_user
    union all
    select jsonb_build_object('kind', 'trade_in', 'number', number, 'status', status, 'created_at', created_at, 'title', concat_ws(' ', model, storage))
    from public.trade_in_requests where user_id = p_user
  ) s;
$$;

-- ------------------------------------------------------------------ products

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
  end if;
  return p_id;
end $$;

-- ------------------------------------------------------------------ sales

-- Money that is in: orders when they are delivered, sales at the counter, repairs when they are collected. An order that is only
-- placed is counted apart, under "waiting". Profit counts the goods without delivery fees, and only where the cost is known.
create or replace function public.staff_sales(p_days integer) returns jsonb
language sql stable set search_path = '' as $$
  with span as (
    select least(greatest(coalesce(p_days, 7), 1), 90) as days, date_trunc('day', now() at time zone 'Asia/Beirut') as today
  ), edges as (
    select (today - (days - 1) * interval '1 day') at time zone 'Asia/Beirut' as since,
      (today - (2 * days - 1) * interval '1 day') at time zone 'Asia/Beirut' as before,
      (today - 29 * interval '1 day') at time zone 'Asia/Beirut' as month, today
    from span
  ), paid as (
    select o.id, o.total, o.delivery_fee, o.discount, x.at
    from edges e, public.orders o
      cross join lateral (select coalesce(max((h ->> 'at')::timestamptz), o.updated_at) as at from jsonb_array_elements(o.history) h where h ->> 'status' = 'delivered') x
    where o.status = 'delivered' and x.at >= least(e.before, e.month)
  ), sold as (
    select 'online' as kind, p.at, p.total - p.delivery_fee as amount, p.delivery_fee as fee, 1 as deals, i.profit - p.discount as profit, i.uncosted
    from paid p cross join lateral (
      select sum((unit_price - unit_cost) * quantity) as profit, count(*) filter (where unit_cost is null)::integer as uncosted
      from public.order_items where order_id = p.id) i
    union all
    select 'shop', m.created_at, -m.change * m.unit_price, 0, case when m.reason = 'sold' then 1 else 0 end, -m.change * (m.unit_price - m.unit_cost),
      case when m.reason = 'sold' and m.unit_cost is null then 1 else 0 end
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= least(e.before, e.month)
    union all
    select 'repairs', x.at, r.quote, 0, 1, null, 0
    from edges e, public.repair_bookings r
      cross join lateral (select max((h ->> 'at')::timestamptz) as at from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected') x
    where r.status = 'collected' and r.quote > 0 and x.at >= least(e.before, e.month)
  ), totals as (
    select x.period, coalesce(sum(s.amount + s.fee), 0) as sales, coalesce(sum(s.deals), 0)::integer as deals, coalesce(sum(s.profit), 0) as profit,
      coalesce(sum(s.amount) filter (where s.kind = 'online'), 0) as online,
      coalesce(sum(s.amount) filter (where s.kind = 'shop'), 0) as shop,
      coalesce(sum(s.amount) filter (where s.kind = 'repairs'), 0) as repairs,
      coalesce(sum(s.fee), 0) as fees, coalesce(sum(s.uncosted), 0)::integer as uncosted
    from (select 'now' as period, since, 'infinity'::timestamptz as until from edges
      union all select 'before', before, since from edges) x
    left join sold s on s.at >= x.since and s.at < x.until
    group by x.period
  ), pieces as (
    select coalesce(i.product_id::text, i.name) as id, i.name, i.quantity, i.unit_price * i.quantity as amount
    from public.order_items i join paid p on p.id = i.order_id, edges e where p.at >= e.since
    union all
    select coalesce(m.product_id::text, m.product_name), m.product_name, -m.change, -m.change * m.unit_price
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= e.since
  )
  select jsonb_build_object(
    'totals', (select jsonb_object_agg(period, to_jsonb(t) - 'period') from totals t),
    'waiting', (select jsonb_build_object('orders', count(*), 'amount', coalesce(sum(total), 0), 'unpriced', count(*) filter (where has_price_on_request))
      from public.orders where status not in ('delivered', 'cancelled')),
    'days', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'), 'sales', coalesce(x.sales, 0), 'deals', coalesce(x.deals, 0)) order by d)
      from edges e cross join lateral generate_series(e.today - 29 * interval '1 day', e.today, interval '1 day') d
      left join (select date_trunc('day', at at time zone 'Asia/Beirut') as day, sum(amount + fee) as sales, sum(deals)::integer as deals from sold group by 1) x on x.day = d),
    'top', (select coalesce(jsonb_agg(t order by t.quantity desc, t.sales desc), '[]') from (
      select max(name) as name, sum(quantity)::integer as quantity, sum(amount) as sales
      from pieces group by id having sum(quantity) > 0 order by 2 desc, 3 desc limit 6) t)
  );
$$;

-- One line per phone number, the latest first. "spent" is money that is in, like the sales above. With words it searches all of them.
drop function if exists public.staff_customers();
create or replace function public.staff_customers(p_words text default '') returns jsonb
language sql stable set search_path = '' as $$
  with seen as (
    select customer_name as name, phone, city, created_at, case when status = 'delivered' then total else 0 end as spent,
      (status <> 'cancelled')::integer as orders, 0 as repairs, 0 as trades from public.orders
    union all
    select customer_name, phone, null, created_at, case when status = 'collected' then coalesce(quote, 0) else 0 end, 0, 1, 0 from public.repair_bookings where status <> 'cancelled'
    union all
    select customer_name, phone, null, created_at, 0, 0, 0, 1 from public.trade_in_requests where status <> 'cancelled'
  )
  select coalesce(jsonb_agg(c order by c.last desc), '[]') from (
    select (array_agg(name order by created_at desc))[1] as name, (array_agg(phone order by created_at desc))[1] as phone,
      (array_agg(city order by created_at desc) filter (where city <> ''))[1] as city,
      sum(orders)::integer as orders, sum(repairs)::integer as repairs, sum(trades)::integer as trades, sum(spent) as spent, max(created_at) as last
    from seen group by public.normalize_phone(phone)
    having coalesce(p_words, '') = '' or bool_or(strpos(lower(concat_ws(' ', name, city)), lower(p_words)) > 0)
      or (length(public.normalize_phone(p_words)) > 2 and strpos(public.normalize_phone(max(phone)), public.normalize_phone(p_words)) > 0)
    order by max(created_at) desc limit 300) c;
$$;

-- ------------------------------------------------------------------ small counts

create or replace function public.count_event(p_event text, p_label text default '') returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_day date := (now() at time zone 'Asia/Beirut')::date;
  v_label text := left(lower(trim(regexp_replace(coalesce(p_label, ''), '\s+', ' ', 'g'))), 40);
begin
  if p_event not in ('search', 'search_none', 'bag', 'chat') then
    raise exception 'bad_event';
  end if;
  if p_event <> 'search_none' then
    v_label := '';
  -- Somebody typed a phone number, a reference or an email into the search box. That is not kept.
  elsif length(v_label) < 2 or v_label ~ '(\d[ -]?){7}|@|^(iw|rp|ti)-' then
    return;
  -- Nobody can fill the database with made-up words.
  elsif (select count(*) from public.site_counts where day = v_day and event = p_event) >= 200 then
    v_label := '';
  end if;
  insert into public.site_counts as c (day, event, label, times) values (v_day, p_event, v_label, 1)
    on conflict (day, event, label) do update set times = c.times + 1;
  if random() < 0.01 then
    delete from public.site_counts where day < v_day - 180;
  end if;
end $$;

create or replace function public.staff_counts(p_days integer) returns jsonb
language sql stable set search_path = '' as $$
  with since as (select (now() at time zone 'Asia/Beirut')::date - least(greatest(coalesce(p_days, 7), 1), 90) + 1 as day),
  c as (select event, label, times from public.site_counts, since where site_counts.day >= since.day)
  select jsonb_build_object(
    'searches', (select coalesce(sum(times), 0) from c where event in ('search', 'search_none')),
    'none', (select coalesce(sum(times), 0) from c where event = 'search_none'),
    'bags', (select coalesce(sum(times), 0) from c where event = 'bag'),
    'chats', (select coalesce(sum(times), 0) from c where event = 'chat'),
    'orders', (select count(*) from public.orders, since where source = 'website' and (created_at at time zone 'Asia/Beirut')::date >= since.day),
    'words', (select coalesce(jsonb_agg(w order by w.times desc, w.words), '[]') from (
      select label as words, sum(times)::integer as times from c where event = 'search_none' and label <> '' group by 1 order by 2 desc, 1 limit 8) w)
  );
$$;

-- ------------------------------------------------------------------ access

do $$
declare f text;
begin
  foreach f in array array[
    'price_order(jsonb)', 'place_order(jsonb)', 'staff_agree_price(text, integer, numeric)', 'book_repair(jsonb)', 'request_trade_in(jsonb)',
    'staff_update_repair(text, text, numeric, text, date, text)', 'track(text, text)', 'my_activity(uuid)', 'staff_save_product(integer, jsonb, text)',
    'staff_sales(integer)', 'staff_customers(text)', 'count_event(text, text)', 'staff_counts(integer)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

revoke all on public.site_counts from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.site_counts to service_role;
