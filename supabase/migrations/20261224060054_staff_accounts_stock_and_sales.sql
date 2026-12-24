-- For the admin dashboard: staff accounts and own password, a stock book that records every piece in and out,
-- sales figures, customers, and free delivery from an amount.
-- Only adds things. The old shop keeps working with it, and its sales are written in the stock book too.

-- A sign-in remembers this number. Changing the password raises it, which signs every other device out.
alter table public.admins add column if not exists session_version integer not null default 1;

-- ------------------------------------------------------------------ checkout

-- The same as before, plus free delivery from the amount in settings.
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

-- ------------------------------------------------------------------ staff accounts

-- The same as before, plus the session number.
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
  return jsonb_build_object('ok', true, 'id', a.id, 'name', a.name, 'role', a.role, 'session', a.session_version);
end $$;

-- Passwords are hashed here and not in the Worker, whose free plan allows 10 ms of work per request.
create or replace function public.hash_password(p_password text) returns text
language plpgsql volatile set search_path = '' as $$
begin
  if length(coalesce(p_password, '')) < 8 then
    raise exception 'short_password';
  end if;
  -- bcrypt ignores everything after 72 bytes, so a longer password would be weaker than it looks.
  if octet_length(p_password) > 72 then
    raise exception 'long_password';
  end if;
  return extensions.crypt(p_password, extensions.gen_salt('bf', 12));
end $$;

-- Checks the current password through staff_login, so wrong guesses count towards the same lock.
create or replace function public.staff_change_password(p_id integer, p_current text, p_new text) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_email text;
  v_hash text;
  v_login jsonb;
  v_session integer;
begin
  select email into v_email from public.admins where id = p_id and active;
  if not found then
    raise exception 'not_found';
  end if;
  v_hash := public.hash_password(p_new);
  v_login := public.staff_login(v_email, p_current);
  if v_login ->> 'ok' is distinct from 'true' then
    return v_login;
  end if;
  update public.admins set password_hash = v_hash, session_version = session_version + 1
    where id = p_id returning session_version into v_session;
  return jsonb_build_object('ok', true, 'session', v_session);
end $$;

-- Adds a staff account or changes one. Only an active owner can, and never lock themselves out.
create or replace function public.staff_save_account(p_by integer, p jsonb) returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_id integer := (p ->> 'id')::integer;
  v_email text := lower(trim(p ->> 'email'));
  v_name text := trim(coalesce(p ->> 'name', ''));
  v_role text := p ->> 'role';
  v_active boolean := coalesce((p ->> 'active')::boolean, true);
  v_password text := nullif(p ->> 'password', '');
begin
  -- Owners take turns here, so two owners can never switch each other off at the same moment.
  perform 1 from public.admins where role = 'owner' order by id for update;
  if not exists (select 1 from public.admins where id = p_by and role = 'owner' and active) then
    raise exception 'owner_only';
  end if;
  if v_role is null or v_role not in ('owner', 'staff') then
    raise exception 'bad_role';
  end if;

  if exists (select 1 from public.admins where lower(email) = v_email and id is distinct from v_id) then
    raise exception 'email_taken';
  end if;

  if v_id is null then
    insert into public.admins (email, name, role, active, password_hash)
      values (v_email, v_name, v_role, v_active, public.hash_password(v_password));
    return;
  end if;

  if v_id = p_by and (v_role <> 'owner' or not v_active) then
    raise exception 'own_account';
  end if;
  update public.admins set email = coalesce(nullif(v_email, ''), email), name = v_name, role = v_role, active = v_active where id = v_id;
  if not found then
    raise exception 'not_found';
  end if;
  if v_password is not null then
    update public.admins set password_hash = public.hash_password(v_password), session_version = session_version + 1 where id = v_id;
    -- A new password from the owner also opens an account that was locked by wrong tries.
    delete from public.staff_login_attempts s using public.admins a where a.id = v_id and s.email = lower(a.email);
  end if;
end $$;

-- ------------------------------------------------------------------ stock book

-- One line for every change of a product's stock, whoever made it. Lines are only ever added.
create table if not exists public.stock_movements (
  id bigint generated always as identity primary key,
  product_id integer references public.products (id) on delete set null,
  product_name text not null,
  change integer not null,
  stock_after integer not null,
  reason text not null check (reason in ('added', 'order', 'cancelled', 'received', 'sold', 'returned', 'damaged', 'counted', 'edited')),
  -- What one piece sold for, for sales over the counter. Online orders keep their prices in order_items.
  unit_price numeric(10, 2),
  unit_cost numeric(10, 2),
  note text,
  ref text,
  by_name text,
  key uuid unique,
  created_at timestamptz not null default now()
);
create index if not exists stock_movements_created_idx on public.stock_movements (created_at desc);
create index if not exists stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
alter table public.stock_movements enable row level security;

-- Writes the line. The function that changes the stock leaves the reason in "shop.stock"; without one it is an edit,
-- or a sale of the old shop, which raises sold_count at the same time.
-- "security definer", so an account that may change stock but not read this book can still sell.
create or replace function public.log_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  c jsonb := coalesce(nullif(current_setting('shop.stock', true), '')::jsonb, '{}');
  v_before integer := case when tg_op = 'INSERT' then 0 else old.stock end;
begin
  if new.stock = v_before then
    return null;
  end if;
  insert into public.stock_movements (product_id, product_name, change, stock_after, reason, unit_price, unit_cost, note, ref, by_name, key)
  values (new.id, new.name_en, new.stock - v_before, new.stock,
    coalesce(c ->> 'reason', case when tg_op = 'INSERT' then 'added' when new.sold_count > old.sold_count then 'order' else 'edited' end),
    (c ->> 'unit_price')::numeric, new.cost_price, c ->> 'note', c ->> 'ref', c ->> 'by', (c ->> 'key')::uuid);
  return null;
end $$;

create or replace trigger products_log_stock_insert after insert on public.products for each row execute function public.log_stock();
create or replace trigger products_log_stock_update after update of stock on public.products for each row
  when (old.stock is distinct from new.stock) execute function public.log_stock();

-- Staff move stock by hand: a delivery arrives, a piece is sold over the counter, comes back, breaks, or the shelf is counted.
-- The key makes a retry harmless. "counted" sets the stock to p.quantity; every other reason adds or takes that many.
create or replace function public.staff_move_stock(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  pr public.products;
  v_reason text := p ->> 'reason';
  v_quantity integer := (p ->> 'quantity')::integer;
  v_key uuid := (p ->> 'key')::uuid;
  v_cost numeric := (p ->> 'unit_cost')::numeric;
  v_change integer;
begin
  if v_reason is null or v_reason not in ('received', 'sold', 'returned', 'damaged', 'counted') then
    raise exception 'bad_reason';
  end if;
  if v_quantity is null or v_quantity < (case when v_reason = 'counted' then 0 else 1 end) then
    raise exception 'bad_amount';
  end if;
  select * into pr from public.products where id = (p ->> 'product_id')::integer for update;
  if not found then
    raise exception 'not_found';
  end if;
  if exists (select 1 from public.stock_movements where key = v_key) then
    return jsonb_build_object('stock', pr.stock);
  end if;

  v_change := case v_reason when 'counted' then v_quantity - pr.stock when 'received' then v_quantity when 'returned' then v_quantity else -v_quantity end;
  if pr.stock + v_change < 0 then
    raise exception 'not_that_many' using detail = pr.stock::text;
  end if;
  if v_change = 0 then
    -- A count that was right is worth remembering as well.
    insert into public.stock_movements (product_id, product_name, change, stock_after, reason, unit_cost, note, by_name, key)
      values (pr.id, pr.name_en, 0, pr.stock, v_reason, pr.cost_price, nullif(p ->> 'note', ''), p ->> 'by', v_key);
    return jsonb_build_object('stock', pr.stock);
  end if;

  perform set_config('shop.stock', jsonb_strip_nulls(jsonb_build_object('reason', v_reason, 'note', nullif(p ->> 'note', ''), 'by', p ->> 'by', 'key', v_key,
    'unit_price', case when v_reason in ('sold', 'returned') then coalesce((p ->> 'unit_price')::numeric, pr.price) end))::text, true);
  update public.products set stock = stock + v_change, updated_at = now(),
    sold_count = greatest(0, sold_count + case v_reason when 'sold' then v_quantity when 'returned' then -v_quantity else 0 end),
    cost_price = case when v_reason = 'received' and v_cost is not null then v_cost else cost_price end
  where id = pr.id;
  -- Nothing later in the same transaction may borrow this reason.
  perform set_config('shop.stock', '', true);
  return jsonb_build_object('stock', pr.stock + v_change);
end $$;

-- The same as before, and it tells the stock book which order took the pieces.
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
  perform set_config('shop.stock', jsonb_build_object('reason', 'order', 'ref', v_number)::text, true);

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

-- The same as before, and it tells the stock book which order gave the pieces back.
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
    perform set_config('shop.stock', jsonb_build_object('reason', 'cancelled', 'ref', p_number, 'by', p_by)::text, true);
    update public.products pr set stock = pr.stock + i.qty, sold_count = greatest(0, pr.sold_count - i.qty), updated_at = now()
    from (select product_id, sum(quantity)::integer as qty from public.order_items
          where order_id = o.id and not preorder group by product_id) i
    where pr.id = i.product_id;
  end if;
  update public.orders set status = p_status, seen_by_admin = true, updated_at = now(),
    history = history || public.history_entry(p_status, p_by) where id = o.id;
  return public.order_receipt(o.id);
end $$;

-- ------------------------------------------------------------------ sales

-- Sales for the last p_days days next to the same number of days before, a day by day list for a month, and what sold most.
-- Counts online orders that were not cancelled, sales over the counter less returns, and collected repairs with a price.
-- Profit is only known for products with a cost. Days start at midnight in Lebanon.
create or replace function public.staff_sales(p_days integer) returns jsonb
language sql stable set search_path = '' as $$
  with span as (
    select least(greatest(coalesce(p_days, 7), 1), 90) as days, date_trunc('day', now() at time zone 'Asia/Beirut') as today
  ), edges as (
    select (today - (days - 1) * interval '1 day') at time zone 'Asia/Beirut' as since,
      (today - (2 * days - 1) * interval '1 day') at time zone 'Asia/Beirut' as before,
      (today - 29 * interval '1 day') at time zone 'Asia/Beirut' as month, today
    from span
  ), sold as (
    select 'online' as kind, o.created_at as at, o.total as amount, 1 as deals,
      (select sum((i.unit_price - i.unit_cost) * i.quantity) - o.discount from public.order_items i where i.order_id = o.id and i.unit_cost is not null) as profit
    from public.orders o, edges e where o.status <> 'cancelled' and o.created_at >= least(e.before, e.month)
    union all
    select 'shop', m.created_at, -m.change * m.unit_price, case when m.reason = 'sold' then 1 else 0 end, -m.change * (m.unit_price - m.unit_cost)
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= least(e.before, e.month)
    union all
    select 'repairs', x.at, r.quote, 1, null
    from edges e, public.repair_bookings r
      cross join lateral (select max((h ->> 'at')::timestamptz) as at from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected') x
    where r.status = 'collected' and r.quote > 0 and x.at >= least(e.before, e.month)
  ), totals as (
    select x.period, coalesce(sum(s.amount), 0) as sales, coalesce(sum(s.deals), 0)::integer as deals, coalesce(sum(s.profit), 0) as profit,
      coalesce(sum(s.amount) filter (where s.kind = 'online'), 0) as online,
      coalesce(sum(s.amount) filter (where s.kind = 'shop'), 0) as shop,
      coalesce(sum(s.amount) filter (where s.kind = 'repairs'), 0) as repairs
    from (select 'now' as period, since, 'infinity'::timestamptz as until from edges
      union all select 'before', before, since from edges) x
    left join sold s on s.at >= x.since and s.at < x.until
    group by x.period
  ), pieces as (
    select coalesce(i.product_id::text, i.name) as id, i.name, i.quantity, i.unit_price * i.quantity as amount
    from public.order_items i join public.orders o on o.id = i.order_id, edges e where o.status <> 'cancelled' and o.created_at >= e.since
    union all
    select coalesce(m.product_id::text, m.product_name), m.product_name, -m.change, -m.change * m.unit_price
    from public.stock_movements m, edges e where m.reason in ('sold', 'returned') and m.created_at >= e.since
  )
  select jsonb_build_object(
    'totals', (select jsonb_object_agg(period, to_jsonb(t) - 'period') from totals t),
    'days', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'), 'sales', coalesce(x.sales, 0), 'deals', coalesce(x.deals, 0)) order by d)
      from edges e cross join lateral generate_series(e.today - 29 * interval '1 day', e.today, interval '1 day') d
      left join (select date_trunc('day', at at time zone 'Asia/Beirut') as day, sum(amount) as sales, sum(deals)::integer as deals from sold group by 1) x on x.day = d),
    'top', (select coalesce(jsonb_agg(t order by t.quantity desc, t.sales desc), '[]') from (
      select max(name) as name, sum(quantity)::integer as quantity, sum(amount) as sales
      from pieces group by id having sum(quantity) > 0 order by 2 desc, 3 desc limit 6) t)
  );
$$;

-- Everyone who ordered, booked a repair or asked for a trade-in, once per phone number, newest first.
create or replace function public.staff_customers() returns jsonb
language sql stable set search_path = '' as $$
  with seen as (
    select customer_name as name, phone, city, created_at, case when status <> 'cancelled' then total else 0 end as spent,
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
    from seen group by public.normalize_phone(phone) order by max(created_at) desc limit 300) c;
$$;

-- ------------------------------------------------------------------ access

do $$
declare f text;
begin
  foreach f in array array[
    'price_order(jsonb)', 'staff_login(text, text)', 'hash_password(text)', 'staff_change_password(integer, text, text)',
    'staff_save_account(integer, jsonb)', 'staff_sales(integer)', 'staff_customers()', 'log_stock()', 'staff_move_stock(jsonb)',
    'place_order(jsonb)', 'staff_set_order_status(text, text, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;

-- The book can be read and written, never changed or deleted.
revoke all on public.stock_movements from public, anon, authenticated, service_role;
grant select, insert on public.stock_movements to service_role;
