-- More about an order: what the customer wants us to know, how it was paid, when it arrives, who takes care of it, what changed in it, what came back,
-- until when it has a warranty, and what the customer thinks of it. And the drawer, counted at the end of the day.

alter table public.orders
  -- What they wrote down for this order only: a second number, the best time, the change they need, and who it is for.
  add column facts jsonb not null default '{}',
  -- How they pay, and the day the money was there when it came before the goods.
  add column pay_how text not null default 'cash' constraint orders_pay_how_check check (pay_how in ('cash', 'whish', 'omt', 'card', 'other')),
  add column paid_on date,
  -- When it arrives, in the words of the shop, and where the delivery company shows its way. The customer reads both.
  add column expected text not null default '',
  add column courier_url text not null default '',
  -- One of a few reasons. The customer reads a sentence for it, the shop counts them.
  add column cancel_reason text not null default '',
  add column responsible text not null default '',
  add column remind_at timestamptz,
  add column remind_text text not null default '',
  add column delivered_at timestamptz,
  -- A week after, somebody asks whether all is well.
  add column asked_at timestamptz,
  -- Three faces, one answer in their own words, and the name under it when they agree that the shop shows it.
  add column rating smallint constraint orders_rating_check check (rating between 1 and 3),
  add column rating_said text not null default '',
  add column rating_name text not null default '';
update public.orders o set delivered_at = coalesce((select max((h ->> 'at')::timestamptz) from jsonb_array_elements(o.history) h where h ->> 'status' = 'delivered'), o.updated_at) where o.status = 'delivered';
create index orders_delivered_at on public.orders (delivered_at) where status = 'delivered';

alter table public.order_items
  add column note text not null default '',
  add column returned integer not null default 0,
  add column refunded numeric(10, 2) not null default 0,
  add column warranty_until date,
  add constraint order_items_returned_check check (returned between 0 and quantity);

alter table public.repair_bookings
  add column pay_how text not null default 'cash' constraint repair_bookings_pay_how_check check (pay_how in ('cash', 'whish', 'omt', 'card', 'other')),
  add column responsible text not null default '',
  add column remind_at timestamptz,
  add column remind_text text not null default '',
  add column warranty_until date,
  add column asked_at timestamptz,
  add column rating smallint constraint repair_bookings_rating_check check (rating between 1 and 3),
  add column rating_said text not null default '',
  add column rating_name text not null default '';
alter table public.trade_in_requests
  add column responsible text not null default '',
  add column remind_at timestamptz,
  add column remind_text text not null default '';

-- What a message is about, when it came from the page of an order.
alter table public.messages add column ref text not null default '';
-- How a sale at the counter was paid. Empty means cash, like all of them until now.
alter table public.stock_movements add column pay_how text;
-- A code for somebody who orders for the first time.
alter table public.promo_codes add column first_only boolean not null default false;

-- The drawer at the end of a day: what was in it in the morning, what came in, what was taken out, and what somebody counted.
create table public.cash_days (
  day date primary key,
  start numeric(10, 2) not null default 0,
  came_in numeric(10, 2) not null default 0,
  taken numeric(10, 2) not null default 0,
  counted numeric(10, 2) not null,
  note text not null default '',
  by_name text,
  created_at timestamptz not null default now()
);
alter table public.cash_days enable row level security;
revoke all on public.cash_days from public, anon, authenticated;
grant select, insert, update, delete on public.cash_days to service_role;

-- How many months of warranty the owner typed, for a day. Nothing typed is no date.
create function public.warranty_from(p_kind text, p_day date) returns date
language sql stable set search_path = '' as $$
  select (p_day + make_interval(months => (value #>> '{}')::integer))::date from public.settings
  where key = p_kind and jsonb_typeof(value) = 'number' and (value #>> '{}')::numeric between 1 and 120;
$$;

create or replace function public.log_stock()
 returns trigger
 language plpgsql
 security definer
 set search_path = ''
as $$
declare
  c jsonb := coalesce(nullif(current_setting('shop.stock', true), '')::jsonb, '{}');
  v_before integer := case when tg_op = 'INSERT' then 0 else old.stock end;
begin
  if new.stock = v_before then
    return null;
  end if;
  insert into public.stock_movements (product_id, product_name, storage, color, change, stock_after, reason, unit_price, unit_cost, note, ref, by_name, key, pay_how)
  values (new.id, new.name_en, nullif(c ->> 'storage', ''), nullif(c ->> 'color', ''), new.stock - v_before, coalesce((c ->> 'left')::integer, new.stock),
    coalesce(c ->> 'reason', case when tg_op = 'INSERT' then 'added' when new.sold_count > old.sold_count then 'order' else 'edited' end),
    (c ->> 'unit_price')::numeric, case when c ? 'left' then (c ->> 'unit_cost')::numeric else new.cost_price end, c ->> 'note', c ->> 'ref', c ->> 'by', (c ->> 'key')::uuid, c ->> 'pay_how');
  return null;
end $$;

create or replace function public.staff_move_stock(p jsonb)
 returns jsonb
 language plpgsql
 set search_path = ''
as $$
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
  v_about := jsonb_build_object('reason', v_reason, 'note', nullif(p ->> 'note', ''), 'by', p ->> 'by', 'key', v_key, 'pay_how', case when v_reason in ('sold', 'returned') then nullif(p ->> 'pay_how', '') end);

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

create or replace function public.price_order(p jsonb)
 returns jsonb
 language plpgsql
 stable
 set search_path = ''
as $$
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
  v_wrong text;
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
      'left', v_left, 'available', pr.preorder or v_left >= v_qty, 'note', left(coalesce(it ->> 'note', ''), 120)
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
    select * into promo from public.promo_codes where upper(code) = v_code and active;
    -- Why it does not count, so the bag can say more than no. Whether somebody ordered before is only known once they typed their number.
    v_wrong := case when not found then 'unknown' when promo.expires_at <= now() then 'over' when promo.starts_at > now() then 'soon' when promo.used_count >= promo.max_uses then 'used'
      when promo.first_only and length(public.normalize_phone(p ->> 'phone')) >= 6
        and exists (select 1 from public.orders o where public.normalize_phone(o.phone) = public.normalize_phone(p ->> 'phone') and o.status <> 'cancelled') then 'first' end;
    if v_wrong is not null then
      raise exception 'promo_invalid' using detail = v_wrong;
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
    'total', v_subtotal - v_discount + v_fee, 'promo_id', promo.id, 'promo_code', promo.code, 'lost_free_delivery', v_lost_free,
    'promo_until', promo.expires_at, 'promo_from', promo.min_subtotal, 'promo_first', coalesce(promo.first_only, false)
  );
end $$;

create or replace function public.place_order(p jsonb)
 returns jsonb
 language plpgsql
 set search_path = ''
as $$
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
    has_preorder, has_price_on_request, source, admin_note, status, history, facts, pay_how, responsible
  ) values (
    v_number, v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', nullif(p ->> 'email', ''),
    nullif(p ->> 'zone_id', '')::integer, coalesce(p ->> 'city', ''), coalesce(p ->> 'address', ''), nullif(p ->> 'notes', ''),
    (q ->> 'subtotal')::numeric, (q ->> 'discount')::numeric, (q ->> 'delivery_fee')::numeric, (q ->> 'total')::numeric,
    q ->> 'promo_code', coalesce(p ->> 'payment_method', 'cod'), coalesce(p ->> 'locale', 'en'),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'preorder')::boolean),
    exists (select 1 from jsonb_array_elements(q -> 'lines') l where (l ->> 'price_on_request')::boolean),
    case when v_by is null then 'website' else 'staff' end, case when v_by is not null then nullif(p ->> 'admin_note', '') end,
    -- What staff write down is agreed with the customer already.
    case when v_by is null then 'pending' else 'confirmed' end, public.history_entry(case when v_by is null then 'pending' else 'confirmed' end, v_by),
    case when jsonb_typeof(p -> 'facts') = 'object' then jsonb_strip_nulls(p -> 'facts') else '{}' end, coalesce(nullif(p ->> 'pay_how', ''), 'cash'), coalesce(v_by, '')
  ) returning id into v_id;

  insert into public.order_items (order_id, product_id, name, image, unit_price, unit_cost, quantity, color, storage, preorder, price_on_request, note)
  select v_id, pr.id, l ->> 'name', l ->> 'image', (l ->> 'unit_price')::numeric,
    case when (l ->> 'preorder')::boolean then pr.cost_price else round(s.cost, 2) end, (l ->> 'qty')::integer,
    l ->> 'color', l ->> 'storage', (l ->> 'preorder')::boolean, (l ->> 'price_on_request')::boolean, coalesce(l ->> 'note', '')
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
      case when p ->> 'payment_method' = 'pickup' then 'pick up in store' when p ->> 'pay_how' in ('whish', 'omt') then 'delivery, they pay with ' || initcap(p ->> 'pay_how') else 'cash on delivery' end)
    from jsonb_array_elements(q -> 'lines') l;
  end if;

  return public.order_receipt(v_id);
end $$;

create or replace function public.order_receipt(p_order uuid)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  select jsonb_build_object(
    'number', o.number, 'status', o.status, 'total', o.total, 'subtotal', o.subtotal,
    'discount', o.discount, 'delivery_fee', o.delivery_fee, 'payment_method', o.payment_method, 'pay_how', o.pay_how,
    'has_price_on_request', o.has_price_on_request, 'created_at', o.created_at, 'link_key', o.link_key,
    'eta', case when o.payment_method <> 'pickup' then nullif(z.eta_en, '') end
  )
  from public.orders o left join public.delivery_zones z on z.id = o.zone_id
  where o.id = p_order;
$$;

create or replace function public.track(p_number text, p_phone text DEFAULT NULL::text, p_key text DEFAULT NULL::text)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  with asked as (select upper(trim(p_number)) as number, case when length(public.normalize_phone(p_phone)) >= 6 then public.normalize_phone(p_phone) end as phone, nullif(lower(trim(p_key)), '') as key)
  select x from (
    select jsonb_build_object('kind', 'order', 'number', o.number, 'status', o.status, 'created_at', o.created_at,
      'updated_at', o.updated_at, 'history', public.public_history(o.history), 'total', o.total, 'payment_method', o.payment_method,
      'subtotal', o.subtotal, 'discount', o.discount, 'delivery_fee', o.delivery_fee, 'has_price_on_request', o.has_price_on_request,
      'pay_how', o.pay_how, 'paid_on', o.paid_on, 'expected', o.expected, 'courier_url', o.courier_url, 'cancel_reason', o.cancel_reason, 'rating', o.rating, 'best_time', o.facts ->> 'best_time',
      'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.quantity, 'storage', i.storage, 'color', i.color,
                'unit_price', i.unit_price, 'price_on_request', i.price_on_request, 'note', i.note, 'returned', i.returned, 'refunded', i.refunded, 'warranty_until', i.warranty_until) order by i.id), '[]')
                from public.order_items i where i.order_id = o.id)) as x
    from public.orders o, asked a where o.number = a.number and (public.normalize_phone(o.phone) = a.phone or o.link_key = a.key)
    union all
    select jsonb_build_object('kind', 'repair', 'number', b.number, 'status', b.status, 'created_at', b.created_at,
      'updated_at', b.updated_at, 'history', public.public_history(b.history), 'model', b.model, 'services', to_jsonb(b.services),
      'estimate', b.estimate, 'quote', b.quote, 'preferred_date', b.preferred_date, 'preferred_time', b.preferred_time, 'rating', b.rating, 'warranty_until', b.warranty_until)
    from public.repair_bookings b, asked a where b.number = a.number and (public.normalize_phone(b.phone) = a.phone or b.link_key = a.key)
    union all
    select jsonb_build_object('kind', 'trade_in', 'number', t.number, 'status', t.status, 'created_at', t.created_at,
      'updated_at', t.updated_at, 'history', public.public_history(t.history), 'model', t.model, 'storage', t.storage,
      'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high, 'offer', t.offer, 'wanted', t.wanted)
    from public.trade_in_requests t, asked a where t.number = a.number and (public.normalize_phone(t.phone) = a.phone or t.link_key = a.key)
  ) s limit 1;
$$;

create or replace function public.staff_set_order_status(p_number text, p_status text, p_by text)
 returns jsonb
 language plpgsql
 set search_path = ''
as $$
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
    history = history || public.history_entry(p_status, p_by),
    -- Counted from the day it is theirs. Who put it back from there takes the day away again.
    delivered_at = case when p_status = 'delivered' then now() end, remind_at = case when p_status not in ('delivered', 'cancelled') then remind_at end where id = o.id;
  if p_status = 'delivered' or o.status = 'delivered' then
    update public.order_items i set warranty_until = case when p_status = 'delivered' and i.returned < i.quantity then
      public.warranty_from(case when coalesce((select pr.condition from public.products pr where pr.id = i.product_id), 'new') = 'new' then 'warrantyMonthsNew' else 'warrantyMonthsUsed' end, public.shop_day()) end
      where i.order_id = o.id;
  end if;
  return public.order_receipt(o.id);
end $$;

create or replace function public.staff_update_repair(p_number text, p_status text, p_quote numeric, p_by text, p_date date DEFAULT NULL::date, p_time text DEFAULT NULL::text)
 returns void
 language plpgsql
 set search_path = ''
as $$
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
    status = p_status, quote = p_quote, preferred_date = v_day, preferred_time = case when p_time is null then preferred_time else nullif(p_time, '') end, updated_at = now(),
    warranty_until = case when p_status <> 'collected' then null when status = 'collected' then warranty_until else public.warranty_from('warrantyMonthsRepair', public.shop_day()) end,
    remind_at = case when p_status not in ('collected', 'cancelled') then remind_at end
  where number = p_number;
end $$;

create or replace function public.staff_sales(p_days integer, p_until date DEFAULT NULL::date)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  with span as (
    select least(greatest(coalesce(p_days, 7), 1), 366) as days, coalesce(p_until::timestamp, date_trunc('day', now() at time zone 'Asia/Beirut')) as last
  ), edges as (
    select (last - (days - 1) * interval '1 day') at time zone 'Asia/Beirut' as since, (last + interval '1 day') at time zone 'Asia/Beirut' as until,
      (last - (2 * days - 1) * interval '1 day') at time zone 'Asia/Beirut' as before,
      (last - 30 * interval '1 day') at time zone 'Asia/Beirut' as month, last
    from span
  ), paid as (
    select o.id, o.total, o.delivery_fee, o.discount, x.at
    from edges e, public.orders o
      cross join lateral (select coalesce(max((h ->> 'at')::timestamptz), o.updated_at) as at from jsonb_array_elements(o.history) h where h ->> 'status' = 'delivered') x
    where o.status = 'delivered' and x.at >= least(e.before, e.month) and x.at < e.until
  ), sold as (
    select 'online' as kind, p.at, p.total - p.delivery_fee as amount, p.delivery_fee as fee, 1 as deals, i.profit - p.discount as profit, i.uncosted
    from paid p cross join lateral (
      select sum((unit_price - unit_cost) * quantity) as profit, count(*) filter (where unit_cost is null)::integer as uncosted
      from public.order_items where order_id = p.id) i
    union all
    -- What came back from an order is taken off where the order was counted.
    select case when m.reason = 'returned' and m.ref like 'IW-%' then 'online' else 'shop' end, m.created_at, -m.change * m.unit_price, 0, case when m.reason = 'sold' then 1 else 0 end, -m.change * (m.unit_price - m.unit_cost),
      case when m.reason = 'sold' and m.unit_cost is null then 1 else 0 end
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= least(e.before, e.month) and m.created_at < e.until
    union all
    select 'repairs', x.at, r.quote, 0, 1, null, 0
    from edges e, public.repair_bookings r
      cross join lateral (select max((h ->> 'at')::timestamptz) as at from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected') x
    where r.status = 'collected' and r.quote > 0 and x.at >= least(e.before, e.month) and x.at < e.until
  ), totals as (
    select x.period, coalesce(sum(s.amount + s.fee), 0) as sales, coalesce(sum(s.deals), 0)::integer as deals, coalesce(sum(s.profit), 0) as profit,
      coalesce(sum(s.amount) filter (where s.kind = 'online'), 0) as online,
      coalesce(sum(s.amount) filter (where s.kind = 'shop'), 0) as shop,
      coalesce(sum(s.amount) filter (where s.kind = 'repairs'), 0) as repairs,
      coalesce(sum(s.fee), 0) as fees, coalesce(sum(s.uncosted), 0)::integer as uncosted
    from (select 'now' as period, since, until from edges
      union all select 'before', before, since from edges) x
    left join sold s on s.at >= x.since and s.at < x.until
    group by x.period
  ), pieces as (
    select coalesce(i.product_id::text, i.name) as id, i.name, i.quantity, i.unit_price * i.quantity as amount, (i.unit_price - i.unit_cost) * i.quantity as profit
    from public.order_items i join paid p on p.id = i.order_id, edges e where p.at >= e.since
    union all
    select coalesce(m.product_id::text, m.product_name), m.product_name, -m.change, -m.change * m.unit_price, -m.change * (m.unit_price - m.unit_cost)
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= e.since and m.created_at < e.until
  ), goods as (
    select id, max(name) as name, sum(quantity)::integer as quantity, sum(amount) as sales, sum(profit) as profit from pieces group by id
  )
  select jsonb_build_object(
    'totals', (select jsonb_object_agg(period, to_jsonb(t) - 'period') from totals t),
    'waiting', (select jsonb_build_object('orders', count(*), 'amount', coalesce(sum(total), 0), 'unpriced', count(*) filter (where has_price_on_request))
      from public.orders where status not in ('delivered', 'cancelled')),
    'days', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'), 'sales', coalesce(x.sales, 0), 'deals', coalesce(x.deals, 0)) order by d)
      from span p cross join edges e cross join lateral generate_series(e.last - (case when p.days = 31 then 30 else 29 end) * interval '1 day', e.last, interval '1 day') d
      left join (select date_trunc('day', at at time zone 'Asia/Beirut') as day, sum(amount + fee) as sales, sum(deals)::integer as deals from sold group by 1) x on x.day = d),
    'top', (select coalesce(jsonb_agg(t order by t.quantity desc, t.sales desc), '[]') from (
      select name, quantity, sales from goods where quantity > 0 order by 2 desc, 3 desc limit 6) t),
    -- Every product that was sold, for the site to put together by kind.
    'goods', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'quantity', quantity, 'sales', sales, 'profit', profit)), '[]') from (select * from goods order by sales desc limit 1000) g)
  );
$$;

create or replace function public.staff_customers(p_words text DEFAULT ''::text)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  with rules as (select places, smallest from public.gift_rules()),
  seen as (
    select customer_name as name, phone, city, created_at, case when status = 'delivered' then total - (select coalesce(sum(i.refunded), 0) from public.order_items i where i.order_id = orders.id) else 0 end as spent,
      (status <> 'cancelled')::integer as orders, 0 as repairs, 0 as trades,
      (status = 'delivered' and gift_id is null and subtotal - discount >= (select smallest from rules))::integer as filled,
      (status = 'cancelled')::integer as lost, coalesce((facts ->> 'offers')::boolean, false) as offers from public.orders
    union all
    select customer_name, phone, null, created_at, case when status = 'collected' then coalesce(quote, 0) else 0 end, 0, 1, 0, 0, 0, null from public.repair_bookings where status <> 'cancelled'
    union all
    select customer_name, phone, null, created_at, 0, 0, 0, 1, 0, 0, null from public.trade_in_requests where status <> 'cancelled'
  )
  select coalesce(jsonb_agg(c order by c.last desc), '[]') from (
    select (array_agg(name order by created_at desc))[1] as name, (array_agg(phone order by created_at desc))[1] as phone,
      (array_agg(city order by created_at desc) filter (where city <> ''))[1] as city,
      sum(orders)::integer as orders, sum(repairs)::integer as repairs, sum(trades)::integer as trades, sum(spent) as spent, max(created_at) as last, sum(lost)::integer as lost,
      -- What they said the last time they ordered.
      coalesce((array_agg(offers order by created_at desc) filter (where offers is not null))[1], false) as offers,
      (select least(sum(filled), places)::integer from rules) as card
    from seen group by public.normalize_phone(phone)
    having coalesce(p_words, '') = '' or bool_or(strpos(lower(concat_ws(' ', name, city)), lower(p_words)) > 0)
      or (length(public.normalize_phone(p_words)) > 2 and strpos(public.normalize_phone(max(phone)), public.normalize_phone(p_words)) > 0)
    order by max(created_at) desc limit 300) c;
$$;

-- The phones of the ledger that belong to an order, when there are fewer or more of a piece in it than before.
create function public.fewer_ledger_phones(p_order uuid, p_product integer, p_storage text, p_color text, p_keep integer) returns void
language plpgsql set search_path = '' as $$
declare
  f public.ledger_phones;
begin
  -- One that left the ledger for this order already stays with it. The others go back first.
  for f in select * from public.ledger_phones where order_id = p_order and product_id = p_product and piece_storage = coalesce(p_storage, '') and piece_color = coalesce(p_color, '')
    order by gone_at is null, no_customs, first_seen, id offset p_keep for update
  loop
    update public.ledger_phones set order_id = null, taken = f.gone_at is not null
      and public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f)) is not null where id = f.id;
  end loop;
end $$;

-- What an order would be with other things in it, to another place, or picked up. Nothing is changed yet: the desk shows it, and staff_edit_order does it.
-- A line that is there keeps its price, unless staff agreed on another one. A new line has the price of the shop, or none when it is a gift.
create function public.order_after(p jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  o public.orders; i public.order_items; pr public.products; promo public.promo_codes; it jsonb;
  v_qty integer; v_price numeric; v_storage text; v_color text; v_gift boolean; v_fee numeric := 0; v_over numeric; v_discount numeric := 0;
  v_subtotal numeric := 0; v_lines jsonb := '[]'; v_way text; v_zone integer;
begin
  select * into o from public.orders where number = p ->> 'number';
  if not found then
    raise exception 'not_found';
  end if;
  if o.status not in ('pending', 'confirmed', 'out_for_delivery') then
    raise exception 'order_closed';
  end if;
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then
    raise exception 'order_empty';
  end if;
  for it in select value from jsonb_array_elements(p -> 'items') loop
    v_qty := (it ->> 'qty')::integer; v_price := (it ->> 'price')::numeric; v_gift := coalesce((it ->> 'gift')::boolean, false);
    if v_qty is null or v_qty not between 1 and 10 then
      raise exception 'bad_quantity' using detail = coalesce(it ->> 'slug', '');
    end if;
    if v_price < 0 or v_price > 100000 then
      raise exception 'bad_price';
    end if;
    if it ->> 'id' is not null then
      select * into i from public.order_items where id = (it ->> 'id')::integer and order_id = o.id;
      if not found then
        raise exception 'order_changed';
      end if;
      v_lines := v_lines || jsonb_build_object('id', i.id, 'product_id', i.product_id, 'name', i.name, 'storage', i.storage, 'color', i.color, 'qty', v_qty,
        'unit_price', case when v_gift then 0 else coalesce(v_price, i.unit_price) end, 'preorder', i.preorder, 'price_on_request', i.price_on_request and not v_gift);
    else
      select * into pr from public.products where slug = it ->> 'slug' and active;
      if not found then
        raise exception 'product_gone' using detail = coalesce(it ->> 'slug', '');
      end if;
      v_storage := case when cardinality(pr.storage_options) > 0 then nullif(it ->> 'storage', '') end;
      v_color := case when jsonb_array_length(pr.colors) > 0 then nullif(it ->> 'color', '') end;
      if cardinality(pr.storage_options) > 0 and (v_storage is null or v_storage <> all (pr.storage_options)) then
        raise exception 'choose_storage' using detail = pr.name_en;
      end if;
      if jsonb_array_length(pr.colors) > 0 and (v_color is null or v_color <> all (public.color_names(pr.colors))) then
        raise exception 'choose_color' using detail = pr.name_en;
      end if;
      v_lines := v_lines || jsonb_build_object('id', null, 'product_id', pr.id, 'name', pr.name_en, 'storage', v_storage, 'color', v_color, 'qty', v_qty,
        'unit_price', case when v_gift then 0 else coalesce(v_price, case when pr.price_on_request then 0 else coalesce((pr.storage_prices ->> v_storage)::numeric, pr.price) end) end,
        'preorder', pr.preorder, 'price_on_request', pr.price_on_request and not v_gift);
    end if;
  end loop;
  select sum((l ->> 'unit_price')::numeric * (l ->> 'qty')::integer) into v_subtotal from jsonb_array_elements(v_lines) l;

  -- There is enough when the shelf and what this order keeps already are as many as all its lines about that piece.
  select jsonb_agg(x.l || jsonb_build_object('left', x.there, 'available', x.there is null or x.there >= x.wanted) order by x.n) into v_lines from (
    select l, n, sum((l ->> 'qty')::integer) over (partition by l ->> 'product_id', l ->> 'storage', l ->> 'color') as wanted,
      case when not (l ->> 'preorder')::boolean and l ->> 'product_id' is not null then
        coalesce((select s.stock from public.product_stock s join public.products q on q.id = s.product_id where s.product_id = (l ->> 'product_id')::integer
          and s.storage = public.piece_part(l ->> 'storage', q.storage_options) and s.color = public.piece_part(l ->> 'color', public.color_names(q.colors))), 0)
        + coalesce((select sum(y.quantity) from public.order_items y where y.order_id = o.id and not y.preorder and y.product_id = (l ->> 'product_id')::integer
          and coalesce(y.storage, '') = coalesce(l ->> 'storage', '') and coalesce(y.color, '') = coalesce(l ->> 'color', '')), 0) end as there
    from jsonb_array_elements(v_lines) with ordinality t (l, n)) x;

  if o.promo_code is not null then
    select * into promo from public.promo_codes where upper(code) = upper(o.promo_code);
    v_discount := least(v_subtotal, case when not found then o.discount when promo.type = 'percent' then round(v_subtotal * least(promo.value, 100) / 100, 2) else promo.value end);
  end if;

  v_way := coalesce(p ->> 'payment_method', o.payment_method);
  v_zone := case when p ? 'zone_id' then (p ->> 'zone_id')::integer else o.zone_id end;
  if v_way <> 'pickup' and v_zone is not null then
    -- The area it goes to already keeps the price the customer saw.
    select case when v_zone = o.zone_id and o.payment_method <> 'pickup' and o.delivery_fee > 0 then o.delivery_fee else z.fee end into v_fee
      from public.delivery_zones z where z.id = v_zone and (z.active or z.id = o.zone_id);
    if not found then
      raise exception 'zone_gone';
    end if;
    select case when jsonb_typeof(value) = 'number' then (value #>> '{}')::numeric end into v_over from public.settings where key = 'freeDeliveryOver';
    if v_over > 0 and v_subtotal - v_discount >= v_over then
      v_fee := 0;
    end if;
  end if;
  return jsonb_build_object('lines', v_lines, 'subtotal', v_subtotal, 'discount', v_discount, 'delivery_fee', v_fee, 'total', v_subtotal - v_discount + v_fee,
    'payment_method', v_way, 'zone_id', case when v_way <> 'pickup' then v_zone end, 'was', o.total);
end $$;

-- Changes an order that is not with the customer yet. What goes out of it lies on the shelf again, what comes in is taken from there.
-- `seen` is when the desk saw it change last, so two people never overwrite each other, and a second try after a lost answer does nothing twice.
create function public.staff_edit_order(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  o public.orders; q jsonb; r record; l jsonb; v_item integer; v_was integer; v_by text := p ->> 'by';
begin
  select * into o from public.orders where number = p ->> 'number' for update;
  if not found then
    raise exception 'not_found';
  end if;
  if o.updated_at is distinct from (p ->> 'seen')::timestamptz then
    raise exception 'order_changed';
  end if;
  if p ->> 'ledger_age' is not null
    and exists (select 1 from public.ledger_link where coalesce(looked_at, '-infinity') < now() - make_interval(secs => (p ->> 'ledger_age')::integer))
    and exists (select 1 from jsonb_array_elements(p -> 'items') x join public.products pr on pr.slug = x ->> 'slug'
      join public.ledger_phones f on f.product_id = pr.id where x ->> 'id' is null and f.gone_at is null and f.order_id is null) then
    raise exception 'look_first';
  end if;
  q := public.order_after(p);
  if (p ->> 'expected_total')::numeric <> (q ->> 'total')::numeric then
    raise exception 'price_changed' using detail = q ->> 'total';
  end if;

  -- Products in the same order as everywhere else, so nobody waits in a circle.
  for r in
    select x.id, x.storage, x.color, sum(x.now)::integer as now, sum(x.was)::integer as was, max(x.name) as name from (
      select (l2 ->> 'product_id')::integer as id, l2 ->> 'storage' as storage, l2 ->> 'color' as color, (l2 ->> 'qty')::integer as now, 0 as was, l2 ->> 'name' as name
        from jsonb_array_elements(q -> 'lines') l2 where not (l2 ->> 'preorder')::boolean
      union all select product_id, storage, color, 0, quantity, name from public.order_items where order_id = o.id and not preorder) x
    where x.id is not null group by 1, 2, 3 having sum(x.now) <> sum(x.was) order by 1, 2, 3
  loop
    if public.change_stock(r.id, r.storage, r.color, r.was - r.now, jsonb_build_object('reason', case when r.now > r.was then 'order' else 'cancelled' end, 'ref', o.number, 'by', v_by), r.now - r.was) is null and r.now > r.was then
      raise exception 'out_of_stock' using detail = concat_ws(', ', r.name, r.storage, r.color);
    end if;
    if r.now < r.was then
      perform public.fewer_ledger_phones(o.id, r.id, r.storage, r.color, r.now);
    end if;
  end loop;

  delete from public.order_items where order_id = o.id and id <> all (array(select (x ->> 'id')::integer from jsonb_array_elements(q -> 'lines') x where x ->> 'id' is not null));
  for l in select value from jsonb_array_elements(q -> 'lines') loop
    v_item := (l ->> 'id')::integer;
    if v_item is not null then
      select quantity into v_was from public.order_items where id = v_item;
      update public.order_items set quantity = (l ->> 'qty')::integer, unit_price = (l ->> 'unit_price')::numeric, price_on_request = (l ->> 'price_on_request')::boolean where id = v_item;
      -- A new line keeps its phones by itself. More of an old one keeps the ones that are missing.
      if (l ->> 'qty')::integer > v_was and not (l ->> 'preorder')::boolean and l ->> 'product_id' is not null then
        update public.ledger_phones set order_id = o.id where id = any (array(
          select f.id from public.ledger_phones f where f.product_id = (l ->> 'product_id')::integer and f.piece_storage = coalesce(l ->> 'storage', '') and f.piece_color = coalesce(l ->> 'color', '')
            and f.gone_at is null and f.order_id is null order by f.no_customs, f.first_seen, f.id limit (l ->> 'qty')::integer - v_was for update));
      end if;
    else
      insert into public.order_items (order_id, product_id, name, image, unit_price, unit_cost, quantity, color, storage, preorder, price_on_request)
      select o.id, pr.id, pr.name_en, pr.images -> 0 ->> 'url', (l ->> 'unit_price')::numeric, case when pr.preorder then pr.cost_price else round(s.cost, 2) end, (l ->> 'qty')::integer,
        l ->> 'color', l ->> 'storage', pr.preorder, (l ->> 'price_on_request')::boolean
      from public.products pr left join public.product_stock s on s.product_id = pr.id and s.storage = public.piece_part(l ->> 'storage', pr.storage_options) and s.color = public.piece_part(l ->> 'color', public.color_names(pr.colors))
      where pr.id = (l ->> 'product_id')::integer;
    end if;
  end loop;

  update public.orders set subtotal = (q ->> 'subtotal')::numeric, discount = (q ->> 'discount')::numeric, delivery_fee = (q ->> 'delivery_fee')::numeric, total = (q ->> 'total')::numeric,
    payment_method = q ->> 'payment_method', zone_id = (q ->> 'zone_id')::integer,
    city = case when q ->> 'payment_method' = 'pickup' then city else coalesce(nullif(p ->> 'city', ''), city) end,
    address = case when q ->> 'payment_method' = 'pickup' then address else coalesce(nullif(p ->> 'address', ''), address) end,
    has_preorder = exists (select 1 from jsonb_array_elements(q -> 'lines') x where (x ->> 'preorder')::boolean),
    has_price_on_request = exists (select 1 from jsonb_array_elements(q -> 'lines') x where (x ->> 'price_on_request')::boolean and (x ->> 'unit_price')::numeric = 0),
    history = history || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('status', 'changed', 'at', now(), 'by', v_by, 'amount', case when o.total <> (q ->> 'total')::numeric then (q ->> 'total')::numeric end))),
    updated_at = now() where id = o.id;
  return public.order_receipt(o.id);
end $$;

-- Somebody came, and nobody was there. It waits for another day, and the customer can say which one on their page.
create function public.staff_not_home(p_number text, p_by text) returns jsonb
language plpgsql set search_path = '' as $$
declare
  o public.orders;
begin
  select * into o from public.orders where number = p_number for update;
  if not found then
    raise exception 'not_found';
  end if;
  if o.status <> 'out_for_delivery' then
    raise exception 'order_changed';
  end if;
  update public.orders set status = 'confirmed', expected = '', updated_at = now(), history = history || public.history_entry('not_home', p_by) where id = o.id;
  return public.order_receipt(o.id);
end $$;

-- Something of an order comes back: to the shelf, to what is broken, or to the ledger, where the phone was sold. The money given back is taken off the sales of that day.
create function public.staff_return_item(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  o public.orders; i public.order_items; v_key uuid := (p ->> 'key')::uuid; v_qty integer := (p ->> 'qty')::integer; v_amount numeric := coalesce((p ->> 'amount')::numeric, 0);
  v_to text := coalesce(p ->> 'to', 'shelf'); v_about jsonb; v_out jsonb; n public.ledger_requests;
begin
  if v_key is null then
    raise exception 'missing_key';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(v_key::text, 0));
  select * into o from public.orders where number = p ->> 'number' for update;
  if not found then
    raise exception 'not_found';
  end if;
  if exists (select 1 from public.stock_movements where key = v_key) then
    return public.order_receipt(o.id);
  end if;
  if o.status <> 'delivered' then
    raise exception 'not_delivered';
  end if;
  select * into i from public.order_items where id = (p ->> 'item')::integer and order_id = o.id;
  if not found then
    raise exception 'not_found';
  end if;
  if v_qty is null or v_qty < 1 or i.returned + v_qty > i.quantity then
    raise exception 'too_many_back' using detail = (i.quantity - i.returned)::text;
  end if;
  if v_amount < 0 or v_amount > i.unit_price * i.quantity - i.refunded then
    raise exception 'too_much_back' using detail = trim_scale(i.unit_price * i.quantity - i.refunded)::text;
  end if;
  v_about := jsonb_build_object('reason', 'returned', 'ref', o.number, 'by', p ->> 'by', 'key', v_key, 'unit_price', round(v_amount / v_qty, 2), 'pay_how', nullif(p ->> 'pay_how', ''), 'note', nullif(p ->> 'note', ''));
  if i.product_id is not null and not i.preorder then
    perform public.change_stock(i.product_id, i.storage, i.color, v_qty, v_about, -v_qty);
    if v_to <> 'shelf' then
      v_out := jsonb_build_object('reason', case when v_to = 'ledger' then 'ledger' else 'damaged' end, 'ref', o.number, 'by', p ->> 'by');
      perform public.change_stock(i.product_id, i.storage, i.color, -v_qty, v_out);
    end if;
  else
    -- It is not in the shop any more, or never lay on the shelf. Only the money is written down.
    insert into public.stock_movements (product_name, storage, color, change, stock_after, reason, unit_price, unit_cost, note, ref, by_name, key, pay_how)
      values (i.name, i.storage, i.color, v_qty, 0, 'returned', round(v_amount / v_qty, 2), i.unit_cost, nullif(p ->> 'note', ''), o.number, p ->> 'by', v_key, nullif(p ->> 'pay_how', ''));
  end if;
  update public.order_items set returned = returned + v_qty, refunded = refunded + v_amount, warranty_until = case when returned + v_qty < quantity then warranty_until end where id = i.id;
  update public.orders set updated_at = now(), history = history || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('status', 'returned', 'at', now(), 'by', p ->> 'by', 'amount', v_amount))) where id = o.id;
  -- A phone of the ledger is taken back there by the owner. For anything else the ledger hears that money went out.
  if coalesce((p ->> 'ledger')::boolean, false) and v_to <> 'ledger' and v_amount > 0 then
    n.kind := 'expense'; n.amount := v_amount; n.goods := coalesce(i.unit_cost, 0) * v_qty; n.ref := ''; n.sale_key := v_key;
    n.note := left(format('Given back to a customer: %s x %s, order %s', v_qty, concat_ws(', ', i.name, i.storage, i.color), o.number), 300);
    perform public.ask_ledger(n);
  end if;
  return public.order_receipt(o.id);
end $$;

-- What a customer tells us on the page of their order or repair: another address or time, how it was, or that something is wrong with it.
create function public.customer_tells(p_number text, p_phone text, p_key text, p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  f jsonb := public.track(p_number, p_phone, p_key);
  v_number text := f ->> 'number'; v_kind text := f ->> 'kind'; v_rating smallint := (p ->> 'rating')::smallint;
  v_said text := left(coalesce(p ->> 'said', ''), 600); v_name text := left(coalesce(p ->> 'name', ''), 60); v_before smallint; o public.orders;
begin
  if f is null then
    raise exception 'no_match';
  end if;
  if p ->> 'what' = 'change' then
    -- Only as long as it has not left. Another area has another price, so that is agreed by phone.
    update public.orders set city = coalesce(nullif(left(p ->> 'city', 80), ''), city), address = coalesce(nullif(left(p ->> 'address', 300), ''), address),
      facts = jsonb_strip_nulls(facts || jsonb_build_object('best_time', coalesce(nullif(left(p ->> 'best_time', 80), ''), facts ->> 'best_time'), 'second_phone', coalesce(nullif(left(p ->> 'second_phone', 30), ''), facts ->> 'second_phone'))),
      history = history || public.history_entry('changed'), seen_by_admin = false, updated_at = now()
      where number = v_number and v_kind = 'order' and status in ('pending', 'confirmed');
    if not found then
      raise exception 'answer_late';
    end if;
    insert into public.notifications (kind, ref, body) values ('order', v_number, format(E'Order %s has changed\nThe customer wrote another address or time. Open the desk to see it.', v_number));
  elsif p ->> 'what' = 'rate' then
    if v_rating is null or v_rating not between 1 and 3 or f ->> 'status' not in ('delivered', 'collected') then
      raise exception 'answer_late';
    end if;
    v_before := (f ->> 'rating')::smallint;
    if v_kind = 'order' then
      update public.orders set rating = v_rating, rating_said = case when v_said <> '' then v_said else rating_said end, rating_name = case when v_name <> '' then v_name else rating_name end, updated_at = now() where number = v_number;
    else
      update public.repair_bookings set rating = v_rating, rating_said = case when v_said <> '' then v_said else rating_said end, rating_name = case when v_name <> '' then v_name else rating_name end, updated_at = now() where number = v_number;
    end if;
    -- Somebody who is not happy should hear from the shop today. Said once, not with every tap.
    if v_rating = 1 and v_before is distinct from 1::smallint then
      insert into public.notifications (kind, ref, body) values (v_kind, v_number, format(E'%s %s: the customer is not happy\nCall them today. Open the desk to see what they said.', case when v_kind = 'order' then 'Order' else 'Repair' end, v_number));
    end if;
  elsif p ->> 'what' = 'problem' then
    if length(v_said) < 5 then
      raise exception 'say_more';
    end if;
    -- The same words twice are one message.
    if not exists (select 1 from public.messages where ref = v_number and body = v_said and created_at > now() - interval '1 day') then
      if (select count(*) from public.messages where ref = v_number and created_at > now() - interval '1 day') >= 5 then
        raise exception 'too_many_messages';
      end if;
      if v_kind = 'order' then
        insert into public.messages (name, phone, body, ref) select customer_name, phone, v_said, v_number from public.orders where number = v_number;
      elsif v_kind = 'repair' then
        insert into public.messages (name, phone, body, ref) select customer_name, phone, v_said, v_number from public.repair_bookings where number = v_number;
      else
        insert into public.messages (name, phone, body, ref) select customer_name, phone, v_said, v_number from public.trade_in_requests where number = v_number;
      end if;
      insert into public.notifications (kind, ref, body) values ('message', v_number, format(E'New question about %s\nOpen the desk to read it.', v_number));
    end if;
  else
    raise exception 'answer_late';
  end if;
  return public.track(p_number, p_phone, p_key);
end $$;

-- What came in on a day, by how it was paid, and what the drawer should hold. Orders count on the day they are delivered, unless the money came before.
create function public.cash_day(p_day date) returns jsonb
language sql stable set search_path = '' as $$
  with came as (
    select 'orders' as what, pay_how as how, total as amount from public.orders
      where status = 'delivered' and coalesce(paid_on, (delivered_at at time zone 'Asia/Beirut')::date) = p_day
    union all select 'orders', pay_how, total from public.orders where status not in ('delivered', 'cancelled') and paid_on = p_day
    union all select case when change > 0 then 'back' else 'counter' end, coalesce(pay_how, 'cash'), -change * unit_price from public.stock_movements
      where reason in ('sold', 'returned') and unit_price is not null and (created_at at time zone 'Asia/Beirut')::date = p_day
    union all select 'repairs', r.pay_how, r.quote from public.repair_bookings r
      cross join lateral (select max((h ->> 'at')::timestamptz) as at from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected') x
      where r.status = 'collected' and r.quote > 0 and (x.at at time zone 'Asia/Beirut')::date = p_day)
  select jsonb_build_object('day', p_day,
    'cash', (select coalesce(sum(amount), 0) from came where how = 'cash'),
    'parts', (select coalesce(jsonb_object_agg(what, n), '{}') from (select what, sum(amount) as n from came where how = 'cash' group by 1) x),
    'other', (select coalesce(jsonb_object_agg(how, n), '{}') from (select how, sum(amount) as n from came where how <> 'cash' group by 1) x),
    'last', (select to_jsonb(c) from public.cash_days c where c.day < p_day order by c.day desc limit 1),
    'closed', (select to_jsonb(c) from public.cash_days c where c.day = p_day),
    'days', (select coalesce(jsonb_agg(to_jsonb(c) order by c.day desc), '[]') from (select * from public.cash_days order by day desc limit 14) c));
$$;

-- Somebody counted the drawer. What came in is worked out here, never sent along. Counting the same day again replaces the first time.
create function public.staff_close_cash(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  v_day date := (p ->> 'day')::date;
begin
  if v_day > public.shop_day() then
    raise exception 'day_ahead';
  end if;
  insert into public.cash_days as c (day, start, came_in, taken, counted, note, by_name)
    values (v_day, (p ->> 'start')::numeric, (public.cash_day(v_day) ->> 'cash')::numeric, (p ->> 'taken')::numeric, (p ->> 'counted')::numeric, coalesce(p ->> 'note', ''), p ->> 'by')
    on conflict (day) do update set start = excluded.start, came_in = excluded.came_in, taken = excluded.taken, counted = excluded.counted, note = excluded.note, by_name = excluded.by_name, created_at = now();
  return public.cash_day(v_day);
end $$;

-- Reminders whose time has come: an alert that names the reference, once. What it is about stands in the desk.
alter table public.orders add column reminded boolean not null default false;
alter table public.repair_bookings add column reminded boolean not null default false;
alter table public.trade_in_requests add column reminded boolean not null default false;
create function public.send_reminders() returns integer
language plpgsql set search_path = '' as $$
declare
  v_all integer := 0; v_some integer;
begin
  with due as (update public.orders set reminded = true where remind_at <= now() and not reminded returning number)
    insert into public.notifications (kind, ref, body) select 'order', number, format(E'Reminder: order %s\nOpen the desk to see what you wanted to do.', number) from due;
  get diagnostics v_some = row_count; v_all := v_all + v_some;
  with due as (update public.repair_bookings set reminded = true where remind_at <= now() and not reminded returning number)
    insert into public.notifications (kind, ref, body) select 'repair', number, format(E'Reminder: repair %s\nOpen the desk to see what you wanted to do.', number) from due;
  get diagnostics v_some = row_count; v_all := v_all + v_some;
  with due as (update public.trade_in_requests set reminded = true where remind_at <= now() and not reminded returning number)
    insert into public.notifications (kind, ref, body) select 'trade_in', number, format(E'Reminder: trade-in %s\nOpen the desk to see what you wanted to do.', number) from due;
  get diagnostics v_some = row_count;
  return v_all + v_some;
end $$;
create index orders_remind_at on public.orders (remind_at) where remind_at is not null and not reminded;
create index repair_bookings_remind_at on public.repair_bookings (remind_at) where remind_at is not null and not reminded;
create index trade_in_requests_remind_at on public.trade_in_requests (remind_at) where remind_at is not null and not reminded;

do $$
declare f text;
begin
  foreach f in array array['warranty_from(text, date)', 'fewer_ledger_phones(uuid, integer, text, text, integer)', 'order_after(jsonb)', 'staff_edit_order(jsonb)', 'staff_not_home(text, text)', 'staff_return_item(jsonb)',
    'customer_tells(text, text, text, jsonb)', 'cash_day(date)', 'staff_close_cash(jsonb)', 'send_reminders()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
