-- Adds safe checkout, repair bookings, trade-ins and shop notifications.
--
-- Additive only: no existing column, row or table is changed or removed.
-- Access model: the browser never talks to these tables. The Cloudflare Worker calls the
-- functions below with the secret key (service_role). anon and authenticated get nothing.

-- ------------------------------------------------------------------ columns

alter table public.products add column if not exists storage_prices jsonb not null default '{}';
comment on column public.products.storage_prices is
  'Full price per storage size, e.g. {"256GB": 1199, "512GB": 1399}. A size that is missing uses products.price.';

alter table public.orders add column if not exists idempotency_key uuid;
alter table public.orders add column if not exists user_id uuid references auth.users (id) on delete set null;
create unique index if not exists orders_idempotency_idx on public.orders (idempotency_key);
create index if not exists orders_user_idx on public.orders (user_id) where user_id is not null;
create index if not exists order_items_product_idx on public.order_items (product_id);

-- ------------------------------------------------------------------ tables

create table if not exists public.repair_prices (
  id serial primary key,
  model text not null,
  service text not null,
  price numeric(10, 2) not null check (price >= 0),
  minutes integer check (minutes > 0),
  unique (model, service)
);

create table if not exists public.repair_bookings (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  idempotency_key uuid not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  model text not null,
  services text[] not null check (cardinality(services) between 1 and 8),
  details text,
  preferred_date date,
  preferred_time text,
  estimate numeric(10, 2),
  status text not null default 'booked'
    check (status in ('booked', 'received', 'diagnosing', 'waiting_approval', 'repairing', 'ready', 'collected', 'cancelled')),
  quote numeric(10, 2),
  admin_note text,
  history jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists repair_bookings_created_idx on public.repair_bookings (created_at desc);
create index if not exists repair_bookings_user_idx on public.repair_bookings (user_id) where user_id is not null;

create table if not exists public.trade_in_values (
  id serial primary key,
  model text not null,
  storage text not null,
  value numeric(10, 2) not null check (value >= 0),
  unique (model, storage)
);

create table if not exists public.trade_in_requests (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  idempotency_key uuid not null unique,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  model text not null,
  storage text not null,
  condition text not null,
  battery text,
  estimate_low numeric(10, 2),
  estimate_high numeric(10, 2),
  offer numeric(10, 2),
  status text not null default 'requested'
    check (status in ('requested', 'offered', 'accepted', 'declined', 'completed', 'cancelled')),
  admin_note text,
  history jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists trade_in_requests_created_idx on public.trade_in_requests (created_at desc);
create index if not exists trade_in_requests_user_idx on public.trade_in_requests (user_id) where user_id is not null;

-- Outbox: written in the same transaction as the order, delivered afterwards, retried by cron.
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  kind text not null,
  ref text not null,
  body text not null,
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  sent_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
create index if not exists notifications_due_idx on public.notifications (next_attempt_at) where sent_at is null;

create table if not exists public.staff_login_attempts (
  email text primary key,
  failures integer not null default 0,
  locked_until timestamptz
);

alter table public.repair_prices enable row level security;
alter table public.repair_bookings enable row level security;
alter table public.trade_in_values enable row level security;
alter table public.trade_in_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.staff_login_attempts enable row level security;

-- ------------------------------------------------------------------ helpers

create or replace function public.normalize_phone(p text) returns text
language sql immutable set search_path = '' as $$
  -- "+961 3 123 456", "00961 3123456", "03 123 456" and "3123456" all become "3123456".
  select regexp_replace(regexp_replace(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '^(00)?961', ''), '^0+', '');
$$;

create or replace function public.new_reference(p_prefix text) returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  bytes bytea;
  ref text;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    ref := p_prefix || '-';
    for i in 0..5 loop
      ref := ref || substr(alphabet, 1 + get_byte(bytes, i) % length(alphabet), 1);
    end loop;
    exit when not exists (select 1 from public.orders where number = ref)
      and not exists (select 1 from public.repair_bookings where number = ref)
      and not exists (select 1 from public.trade_in_requests where number = ref);
  end loop;
  return ref;
end $$;

create or replace function public.history_entry(p_status text, p_by text default null) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('status', p_status, 'at', now(), 'by', p_by)));
$$;

-- The same history without staff names, for customers.
create or replace function public.public_history(p jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(h - 'by' order by n), '[]') from jsonb_array_elements(p) with ordinality as x(h, n);
$$;

-- ------------------------------------------------------------------ checkout

-- Works out what a bag costs. Prices always come from the database, never from the browser.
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
  v_unit numeric(10, 2);
  v_lines jsonb := '[]';
  v_subtotal numeric(10, 2) := 0;
  v_discount numeric(10, 2) := 0;
  v_fee numeric(10, 2) := 0;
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

    v_storage := nullif(it ->> 'storage', '');
    if cardinality(pr.storage_options) > 0 and (v_storage is null or v_storage <> all (pr.storage_options)) then
      raise exception 'choose_storage' using detail = pr.name_en;
    end if;

    v_color := nullif(it ->> 'color', '');
    if jsonb_array_length(pr.colors) > 0
      and not exists (select 1 from jsonb_array_elements(pr.colors) c where c ->> 'name' = v_color) then
      raise exception 'choose_color' using detail = pr.name_en;
    end if;

    v_unit := case when pr.price_on_request then 0
      else coalesce((pr.storage_prices ->> v_storage)::numeric, pr.price) end;
    v_subtotal := v_subtotal + v_unit * v_qty;

    v_lines := v_lines || jsonb_build_object(
      'product_id', pr.id, 'slug', pr.slug, 'name', pr.name_en, 'qty', v_qty,
      'storage', v_storage, 'color', v_color, 'unit_price', v_unit,
      'image', pr.images -> 0 ->> 'url', 'preorder', pr.preorder, 'price_on_request', pr.price_on_request,
      'available', pr.preorder or pr.stock >= v_qty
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

  return jsonb_build_object(
    'lines', v_lines, 'subtotal', v_subtotal, 'discount', v_discount, 'delivery_fee', v_fee,
    'total', v_subtotal - v_discount + v_fee, 'promo_id', promo.id, 'promo_code', promo.code
  );
end $$;

create or replace function public.order_receipt(p_order uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'number', o.number, 'status', o.status, 'total', o.total, 'subtotal', o.subtotal,
    'discount', o.discount, 'delivery_fee', o.delivery_fee, 'payment_method', o.payment_method,
    'has_price_on_request', o.has_price_on_request, 'created_at', o.created_at,
    'eta', case when o.payment_method <> 'pickup' then nullif(z.eta_en, '') end
  )
  from public.orders o left join public.delivery_zones z on z.id = o.zone_id
  where o.id = p_order;
$$;

-- Places an order in one transaction. Two protections matter here:
--   * the same key can only ever create one order, so a double click or a retry is harmless;
--   * stock is taken with "update … where stock >= qty", so the last phone cannot be sold twice.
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

  -- Always lock products in the same order, so two baskets can never deadlock each other.
  for r in
    select (l ->> 'product_id')::integer as id, sum((l ->> 'qty')::integer)::integer as qty, min(l ->> 'name') as name
    from jsonb_array_elements(q -> 'lines') l
    where not (l ->> 'preorder')::boolean
    group by 1 order by 1
  loop
    update public.products
      set stock = stock - r.qty, sold_count = sold_count + r.qty, updated_at = now()
      where id = r.id and stock >= r.qty;
    if not found then
      raise exception 'out_of_stock' using detail = r.name;
    end if;
  end loop;

  if q ->> 'promo_id' is not null then
    update public.promo_codes set used_count = used_count + 1
      where id = (q ->> 'promo_id')::integer and (max_uses is null or used_count < max_uses);
    if not found then
      raise exception 'promo_invalid';
    end if;
  end if;

  v_number := public.new_reference('IW');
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

-- ------------------------------------------------------------------ repairs and trade-ins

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
      E'New repair %s\n%s, %s\n%s: %s\n%s', b.number, b.customer_name, b.phone, b.model, array_to_string(b.services, ', '),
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
    estimate_low, estimate_high, history
  ) values (
    public.new_reference('TI'), v_key, (p ->> 'user_id')::uuid, p ->> 'name', p ->> 'phone', p ->> 'model', p ->> 'storage',
    p ->> 'condition', nullif(p ->> 'battery', ''), (p ->> 'low')::numeric, (p ->> 'high')::numeric,
    public.history_entry('requested')
  ) on conflict (idempotency_key) do nothing returning * into t;

  if t.id is null then
    select * into t from public.trade_in_requests where idempotency_key = v_key;
  else
    insert into public.notifications (kind, ref, body) values ('trade_in', t.number, format(
      E'New trade-in %s\n%s, %s\n%s %s, %s\nEstimate %s', t.number, t.customer_name, t.phone, t.model, t.storage, t.condition,
      case when t.estimate_low is null then 'needs a manual offer' else format('$%s to $%s', t.estimate_low, t.estimate_high) end));
  end if;
  return jsonb_build_object('number', t.number, 'status', t.status, 'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high);
end $$;

-- ------------------------------------------------------------------ tracking

-- Needs both the reference and the phone number it was placed with.
create or replace function public.track(p_number text, p_phone text) returns jsonb
language sql stable set search_path = '' as $$
  select x from (
    select jsonb_build_object('kind', 'order', 'number', o.number, 'status', o.status, 'created_at', o.created_at,
      'updated_at', o.updated_at, 'history', public.public_history(o.history), 'total', o.total, 'payment_method', o.payment_method,
      'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.quantity, 'storage', i.storage, 'color', i.color) order by i.id), '[]')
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
      'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high, 'offer', t.offer)
    from public.trade_in_requests t
    where t.number = upper(trim(p_number)) and public.normalize_phone(t.phone) = public.normalize_phone(p_phone)
  ) s where length(public.normalize_phone(p_phone)) >= 6 limit 1;
$$;

create or replace function public.my_activity(p_user uuid) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(x order by x ->> 'created_at' desc), '[]') from (
    select jsonb_build_object('kind', 'order', 'number', number, 'status', status, 'created_at', created_at, 'total', total,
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

-- ------------------------------------------------------------------ staff

-- Uses the existing admins table. Five wrong passwords lock that email for 15 minutes.
create or replace function public.staff_login(p_email text, p_password text) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  a public.admins;
  v_hash text;
  v_ok boolean;
begin
  if exists (select 1 from public.staff_login_attempts where email = v_email and locked_until > now()) then
    return jsonb_build_object('locked', true);
  end if;

  select * into a from public.admins where lower(email) = v_email and active;
  -- pgcrypto does not know the "$2b$" label that Node's bcrypt writes; the hash itself is the same as "$2a$".
  v_hash := regexp_replace(a.password_hash, '^\$2[by]\$', '$2a$');
  -- Hash something either way, so response time does not reveal which emails exist.
  v_ok := extensions.crypt(p_password, coalesce(v_hash, '$2a$12$C6UzMDM.H6dfI/f/IKcEeO7ZQ3h0J6x3m2o0sQm1T5v7n1Zy0f2yS')) = v_hash;

  if v_ok is not true then
    insert into public.staff_login_attempts as s (email, failures) values (v_email, 1)
      on conflict (email) do update set
        failures = case when s.failures >= 5 then 1 else s.failures + 1 end,
        locked_until = case when s.failures + 1 = 5 then now() + interval '15 minutes' end;
    return jsonb_build_object('ok', false);
  end if;

  delete from public.staff_login_attempts where email = v_email;
  update public.admins set last_login_at = now() where id = a.id;
  return jsonb_build_object('ok', true, 'id', a.id, 'name', a.name, 'role', a.role);
end $$;

-- Moves an order along. Cancelling puts the stock back exactly once.
create or replace function public.staff_set_order_status(p_number text, p_status text, p_by text) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  o public.orders;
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
    update public.products pr set stock = pr.stock + i.qty, sold_count = greatest(0, pr.sold_count - i.qty), updated_at = now()
    from (select product_id, sum(quantity)::integer as qty from public.order_items
          where order_id = o.id and not preorder group by product_id) i
    where pr.id = i.product_id;
  end if;
  update public.orders set status = p_status, seen_by_admin = true, updated_at = now(),
    history = history || public.history_entry(p_status, p_by) where id = o.id;
  return public.order_receipt(o.id);
end $$;

create or replace function public.staff_update_repair(p_number text, p_status text, p_quote numeric, p_by text) returns void
language plpgsql volatile set search_path = '' as $$
begin
  update public.repair_bookings set
    history = case when status = p_status then history else history || public.history_entry(p_status, p_by) end,
    status = p_status, quote = p_quote, updated_at = now()
  where number = p_number;
  if not found then
    raise exception 'not_found';
  end if;
end $$;

create or replace function public.staff_update_trade_in(p_number text, p_status text, p_offer numeric, p_by text) returns void
language plpgsql volatile set search_path = '' as $$
begin
  update public.trade_in_requests set
    history = case when status = p_status then history else history || public.history_entry(p_status, p_by) end,
    status = p_status, offer = p_offer, updated_at = now()
  where number = p_number;
  if not found then
    raise exception 'not_found';
  end if;
end $$;

-- ------------------------------------------------------------------ notifications

-- Claims due messages. "skip locked" means two runs can never send the same one, and the
-- pushed-back next_attempt_at retries it later if the Worker dies halfway.
create or replace function public.claim_notifications(p_limit integer default 10) returns setof public.notifications
language sql volatile set search_path = '' as $$
  update public.notifications n set attempts = attempts + 1, next_attempt_at = now() + least(attempts + 1, 12) * interval '5 minutes'
  where n.id in (
    select id from public.notifications where sent_at is null and next_attempt_at <= now() and attempts < 20
    order by id limit p_limit for update skip locked
  ) returning n.*;
$$;

create or replace function public.settle_notification(p_id bigint, p_error text default null) returns void
language sql volatile set search_path = '' as $$
  update public.notifications set sent_at = case when p_error is null then now() end, last_error = p_error where id = p_id;
$$;

-- ------------------------------------------------------------------ access

do $$
declare f text;
begin
  foreach f in array array[
    'normalize_phone(text)', 'new_reference(text)', 'history_entry(text, text)', 'public_history(jsonb)', 'price_order(jsonb)', 'order_receipt(uuid)',
    'place_order(jsonb)', 'book_repair(jsonb)', 'request_trade_in(jsonb)', 'track(text, text)', 'my_activity(uuid)',
    'staff_login(text, text)', 'staff_set_order_status(text, text, text)', 'staff_update_repair(text, text, numeric, text)',
    'staff_update_trade_in(text, text, numeric, text)', 'claim_notifications(integer)', 'settle_notification(bigint, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

grant select, insert, update, delete on
  public.repair_prices, public.repair_bookings, public.trade_in_values, public.trade_in_requests,
  public.notifications, public.staff_login_attempts to service_role;
grant usage on all sequences in schema public to service_role;
revoke all on
  public.repair_prices, public.repair_bookings, public.trade_in_values, public.trade_in_requests,
  public.notifications, public.staff_login_attempts from anon, authenticated;
