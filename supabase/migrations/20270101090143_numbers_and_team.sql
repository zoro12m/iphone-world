-- Numbers and the team: when people buy and where they come from, what the stock is worth, who sold what, a note for everybody, notes about customers,
-- who changed what, which devices are signed in, a second step to sign in, and forgetting a customer who asks for it.

-- One line for each time somebody signed in. Ending it signs that device out.
create table public.staff_sessions (
  id uuid primary key,
  admin_id integer not null references public.admins (id) on delete cascade,
  -- The number of the password it was opened with: see admins.session_version.
  session integer not null,
  device text not null default '',
  -- A computer that several people use. It signs out by itself when nobody touches it.
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  ended_at timestamptz
);
create index staff_sessions_admin on public.staff_sessions (admin_id, seen_at desc);

-- The second step of somebody who turned it on. The key is locked by the Worker, so a copy of this table opens nothing.
create table public.staff_second (
  admin_id integer primary key references public.admins (id) on delete cascade,
  secret text not null,
  on_since timestamptz,
  -- The last code that was used, so nobody can use the same one again.
  last_step bigint not null default 0,
  -- Codes on paper for a lost phone, each good for one time. Only their prints are kept.
  recovery text[] not null default '{}',
  failures integer not null default 0,
  locked_until timestamptz
);

-- Who changed what. Nobody edits it.
create table public.staff_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  by_name text not null default '',
  what text not null,
  about text not null default '',
  -- What it was before, for a setting: then it can be typed again.
  was text not null default ''
);

-- What the team should know about a customer. By the number the way the database reads it, so "03 123 456" and "+961 3 123 456" are one.
create table public.customer_notes (
  phone_key text primary key constraint customer_notes_phone_check check (length(phone_key) >= 6),
  note text not null default '',
  tags text[] not null default '{}',
  by_name text not null default '',
  updated_at timestamptz not null default now()
);

-- What lay in the shop at the end of each day, and what it was worth.
create table public.day_figures (
  day date primary key,
  pieces integer not null,
  -- What it cost. Pieces without a cost are counted next to it.
  cost numeric(12, 2) not null,
  uncosted integer not null,
  price numeric(12, 2) not null
);

-- The link of a customer was made from the number of the row, so it could never change. Somebody who asks to be forgotten gets a new one that nobody knows. Links that were sent stay as they are.
alter table public.orders alter column link_key drop expression;
alter table public.orders alter column link_key set default left(replace(gen_random_uuid()::text, '-', ''), 12);
alter table public.repair_bookings alter column link_key drop expression;
alter table public.repair_bookings alter column link_key set default left(replace(gen_random_uuid()::text, '-', ''), 12);
alter table public.trade_in_requests alter column link_key drop expression;
alter table public.trade_in_requests alter column link_key set default left(replace(gen_random_uuid()::text, '-', ''), 12);

do $$
declare t text;
begin
  foreach t in array array['staff_sessions', 'staff_second', 'staff_log', 'customer_notes', 'day_figures'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- The desk looks every minute whether something changed. What it does not show must not wake it.
create or replace function public.desk_marks() returns jsonb
language sql stable set search_path = '' as $$
  with counted as (
    select c.relname in ('products', 'product_stock', 'product_codes', 'ledger_phones') as goods,
      pg_catalog.pg_stat_get_tuples_inserted(c.oid) + pg_catalog.pg_stat_get_tuples_updated(c.oid) + pg_catalog.pg_stat_get_tuples_deleted(c.oid) as n
    from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
      and c.relname not in ('ledger_link', 'site_counts', 'staff_login_attempts', 'staff_sessions', 'staff_second', 'staff_log', 'day_figures', 'price_book')
  )
  select jsonb_build_object(
    'goods', concat_ws('-', (select coalesce(sum(n), 0) from counted where goods), (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.products)),
    'rest', concat_ws('-', (select coalesce(sum(n), 0) from counted where not goods),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.orders),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.repair_bookings),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.trade_in_requests),
      (select count(*) from public.messages), (select count(*) from public.stock_alerts), (select count(*) from public.wishes),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.customer_notes))
  );
$$;

-- A copy of the shop leaves out what opens the desk.
create or replace function public.export_shop() returns json
  language plpgsql stable set search_path = '' set statement_timeout = '60s' as $$
declare
  v_table text; v_text text; v_count bigint;
  v_tables text[] := '{}'; v_rows text[] := '{}';
begin
  for v_table in
    select c.relname from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
      and c.relname not in ('staff_login_attempts', 'notifications', 'staff_devices', 'ledger_link', 'staff_sessions', 'staff_second')
    order by c.relname
  loop
    execute format('select coalesce(json_agg(to_jsonb(t) - ''password_hash''), ''[]'')::text, count(*) from public.%I t', v_table) into v_text, v_count;
    v_tables := v_tables || (to_json(v_table)::text || ':' || v_text);
    v_rows := v_rows || (to_json(v_table)::text || ':' || v_count);
  end loop;
  return (format('{"shop":"iPhone World","format":1,"made_at":%s,"tables":{', to_json(now())) || array_to_string(v_tables, E',\n')
    || E'},\n"rows":{' || array_to_string(v_rows, ',') || '},"complete":true}')::json;
end $$;

-- The password is the first step. Whoever turned the second one on is told so, and is not in yet.
create or replace function public.staff_login(p_email text, p_password text) returns jsonb
  language plpgsql set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  a public.admins;
  v_hash text;
  v_ok boolean;
  v_second boolean;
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
  v_second := exists (select 1 from public.staff_second where admin_id = a.id and on_since is not null);
  if not v_second then
    update public.admins set last_login_at = now() where id = a.id;
  end if;
  return jsonb_build_object('ok', true, 'id', a.id, 'name', a.name, 'role', a.role, 'session', a.session_version, 'second', v_second);
end $$;

-- The second step. The Worker reads the key and says which code of the clock it was (`p_step`), or the print of a code from paper. After five wrong ones it rests.
create function public.staff_second_step(p_id integer, p_step bigint default null, p_recovery text default null) returns jsonb
  language plpgsql set search_path = '' as $$
declare
  s public.staff_second;
  a public.admins;
begin
  select * into s from public.staff_second where admin_id = p_id and on_since is not null for update;
  select * into a from public.admins where id = p_id and active;
  if s.admin_id is null or a.id is null then
    raise exception 'not_found';
  end if;
  if s.locked_until > now() then
    return jsonb_build_object('locked', true);
  end if;
  if p_step > s.last_step then
    update public.staff_second set last_step = p_step, failures = 0, locked_until = null where admin_id = p_id;
  elsif p_recovery = any (s.recovery) then
    update public.staff_second set recovery = array_remove(recovery, p_recovery), failures = 0, locked_until = null where admin_id = p_id;
  else
    update public.staff_second set failures = case when s.failures >= 5 then 1 else s.failures + 1 end,
      locked_until = case when s.failures + 1 = 5 then now() + interval '15 minutes' end where admin_id = p_id;
    return jsonb_build_object('ok', false);
  end if;
  update public.admins set last_login_at = now() where id = p_id;
  return jsonb_build_object('ok', true, 'id', a.id, 'name', a.name, 'role', a.role, 'session', a.session_version,
    'left', (select cardinality(recovery) from public.staff_second where admin_id = p_id), 'paper', p_step is null or p_step <= s.last_step);
end $$;

create or replace function public.staff_save_account(p_by integer, p jsonb) returns void
  language plpgsql set search_path = '' as $$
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
  -- Somebody lost the phone with their codes. Their own they turn off themselves, with their password.
  if coalesce((p ->> 'second_off')::boolean, false) and v_id <> p_by then
    delete from public.staff_second where admin_id = v_id;
  end if;
end $$;

-- What visitors do, still without anybody in it. New: where they came from, what was put in the bag, who began to order, from which kind of page they wrote, and how quick the site was for them.
create or replace function public.count_event(p_event text, p_label text default '') returns void
  language plpgsql set search_path = '' as $$
declare
  v_day date := (now() at time zone 'Asia/Beirut')::date;
  v_label text := left(lower(trim(regexp_replace(coalesce(p_label, ''), '\s+', ' ', 'g'))), case when p_event = 'error' then 120 else 40 end);
begin
  if p_event not in ('search', 'search_none', 'bag', 'chat', 'visit', 'look', 'error', 'from', 'put', 'start', 'speed') then
    raise exception 'bad_event';
  end if;
  if p_event = 'put' then
    -- The bag knows a product by its address. What is counted is its number.
    select id::text into v_label from public.products where slug = left(lower(trim(coalesce(p_label, ''))), 120) and active;
    if v_label is null then
      return;
    end if;
  elsif p_event = 'look' then
    -- The number of a product that is in the shop, and nothing else.
    if v_label !~ '^\d{1,9}$' or not exists (select 1 from public.products where id = v_label::integer and active) then
      return;
    end if;
  elsif p_event = 'from' then
    if v_label not in ('google', 'search', 'instagram', 'facebook', 'tiktok', 'whatsapp', 'maps', 'other', 'direct') then
      return;
    end if;
  elsif p_event = 'chat' then
    if v_label not in ('home', 'shop', 'product', 'repair', 'trade-in', 'bag', 'help', 'contact', 'other') then
      v_label := '';
    end if;
  elsif p_event = 'speed' then
    -- How soon the page was there, whether it jumped, how quickly it answered a tap: "good ok none".
    if v_label !~ '^(good|ok|slow) (good|ok|slow) (good|ok|slow|none)$' then
      return;
    end if;
  elsif p_event not in ('search_none', 'error') then
    v_label := '';
  -- Somebody typed a phone number, a reference or an email into the search box. That is not kept.
  elsif length(v_label) < 2 or v_label ~ '(\d[ -]?){7}|@|(^|[^a-z])(iw|rp|ti)-' then
    return;
  -- Nobody can fill the database with made-up words.
  elsif (select count(*) from public.site_counts where day = v_day and event = p_event) >= (case when p_event = 'error' then 30 else 200 end) then
    v_label := '';
  end if;
  insert into public.site_counts as c (day, event, label, times) values (v_day, p_event, v_label, 1)
    on conflict (day, event, label) do update set times = c.times + 1;
  if random() < 0.01 then
    delete from public.site_counts where day < v_day - 180;
  end if;
end $$;

-- What the goods in the shop are worth right now, by what they cost and by what they sell for.
create function public.stock_worth() returns table (pieces integer, cost numeric, uncosted integer, price numeric)
  language sql stable set search_path = '' as $$
  select coalesce(sum(s.stock), 0)::integer, coalesce(sum(s.stock * coalesce(s.cost, p.cost_price)), 0), coalesce(sum(s.stock) filter (where s.cost is null and p.cost_price is null), 0)::integer,
    coalesce(sum(s.stock * coalesce((p.storage_prices ->> s.storage)::numeric, p.price)) filter (where not p.price_on_request), 0)
  from public.product_stock s join public.products p on p.id = s.product_id where s.stock > 0;
$$;

-- For somebody who sits down to look at the shop: everything staff_sales and staff_counts do not say.
create function public.staff_numbers(p_days integer, p_until date default null) returns jsonb
  language sql stable set search_path = '' as $$
  with span as (
    select coalesce(p_until, public.shop_day()) - least(greatest(coalesce(p_days, 30), 1), 366) + 1 as first, coalesce(p_until, public.shop_day()) as last
  ), edge as (
    select first, last, first::timestamp at time zone 'Asia/Beirut' as since, (last + 1)::timestamp at time zone 'Asia/Beirut' as until from span
  ), placed as (
    select o.*, public.normalize_phone(o.phone) as key from public.orders o, edge where o.created_at >= edge.since and o.created_at < edge.until and o.status <> 'cancelled'
  ), counter as (
    select m.* from public.stock_movements m, edge where m.reason in ('sold', 'returned') and coalesce(m.ref, '') not like 'IW-%' and m.created_at >= edge.since and m.created_at < edge.until
  ), moments as (
    select created_at as at from placed union all select created_at from counter where reason = 'sold'
    union all select r.created_at from public.repair_bookings r, edge where r.created_at >= edge.since and r.created_at < edge.until and r.status <> 'cancelled'
  ), seen as (
    select event, label, sum(times)::integer as times from public.site_counts c, edge where c.day between edge.first and edge.last group by 1, 2
  ), fixed as (
    select r.*, (select max((h ->> 'at')::timestamptz) from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected') as out_at,
      (select min((h ->> 'at')::timestamptz) from jsonb_array_elements(r.history) h where h ->> 'status' = 'received') as in_at,
      (select min((h ->> 'at')::timestamptz) from jsonb_array_elements(r.history) h where h ->> 'status' = 'ready') as ready_at
    from public.repair_bookings r where r.status = 'collected'
  ), gone as (
    select i.product_id from public.order_items i join placed on placed.id = i.order_id where i.product_id is not null union select product_id from counter where reason = 'sold' and product_id is not null
  )
  select jsonb_build_object(
    'hours', (select coalesce(jsonb_agg(h), '[]') from (select extract(isodow from at at time zone 'Asia/Beirut')::integer as day, extract(hour from at at time zone 'Asia/Beirut')::integer as hour, count(*)::integer as n from moments group by 1, 2 order by 1, 2) h),
    'from', (select coalesce(jsonb_agg(jsonb_build_object('label', label, 'times', times) order by times desc, label), '[]') from seen where event = 'from'),
    'path', jsonb_build_object(
      'visits', (select coalesce(sum(times), 0) from seen where event = 'visit'), 'looks', (select coalesce(sum(times), 0) from seen where event = 'look'), 'puts', (select coalesce(sum(times), 0) from seen where event = 'put'),
      'starts', (select coalesce(sum(times), 0) from seen where event = 'start'), 'orders', (select count(*) from placed where source = 'website')),
    'chats', (select coalesce(jsonb_agg(jsonb_build_object('label', label, 'times', times) order by times desc, label), '[]') from seen where event = 'chat'),
    'speed', (select coalesce(jsonb_object_agg(what, marks), '{}') from (
      select what, jsonb_object_agg(mark, times) as marks from (
        select w.what, split_part(s.label, ' ', w.n) as mark, sum(s.times)::integer as times from seen s cross join (values ('show', 1), ('jump', 2), ('tap', 3)) w (what, n) where s.event = 'speed' group by 1, 2
      ) x where mark <> 'none' group by what) y),
    -- Opened often, and nobody took one: most of the time it is the price or the photo.
    'unsold', (select coalesce(jsonb_agg(u), '[]') from (
      select p.id, p.name_en as name, p.stock, s.times as looks, coalesce((select times from seen where event = 'put' and label = s.label), 0) as puts
      from seen s join public.products p on p.id = s.label::integer where s.event = 'look' and s.times >= 5 and p.active and p.stock > 0 and not p.coming and p.id not in (select product_id from gone)
      order by s.times desc, p.name_en limit 8) u),
    'towns', (select coalesce(jsonb_agg(t), '[]') from (
      select min(trim(city)) as name, count(*)::integer as orders, sum(total) as sales from placed where trim(coalesce(city, '')) <> '' and zone_id is not null group by lower(trim(city)) order by 2 desc, 3 desc limit 12) t),
    'orders', (select jsonb_build_object('n', count(*), 'average', round(coalesce(avg(total) filter (where not has_price_on_request), 0), 2),
      'pieces', round(coalesce(avg((select sum(quantity) from public.order_items i where i.order_id = placed.id)), 0), 1),
      'several', count(*) filter (where (select count(*) from public.order_items i where i.order_id = placed.id) > 1)) from placed),
    -- Twice in these days, or already there before them.
    'buyers', (select jsonb_build_object('n', count(*), 'again', count(*) filter (where b.n > 1
        or b.key in (select public.normalize_phone(o.phone) from public.orders o, edge where o.status <> 'cancelled' and o.created_at < edge.since)))
      from (select key, count(*) as n from placed where key <> '' group by key) b),
    'codes', (select coalesce(jsonb_agg(c), '[]') from (select promo_code as code, count(*)::integer as orders, sum(total) as sales, sum(discount) as cost from placed where promo_code is not null group by 1 order by 2 desc, 1 limit 12) c),
    'repairs', (select coalesce(jsonb_agg(r), '[]') from (
      select f.services[1] as service, count(*)::integer as n, coalesce(sum(f.quote), 0) as sales, round(avg(extract(epoch from coalesce(f.ready_at, f.out_at) - coalesce(f.in_at, f.created_at)) / 86400)::numeric, 1) as days
      from fixed f, edge where f.out_at >= edge.since and f.out_at < edge.until group by 1 order by 2 desc, 1) r),
    -- Who sold at the counter, and whose orders and repairs were paid for. A sale that came back counts less again.
    'people', (select coalesce(jsonb_agg(w order by w.counter + w.orders + w.repairs desc, w.name), '[]') from (
      select name, sum(counter) as counter, sum(orders) as orders, sum(repairs) as repairs, sum(n)::integer as n from (
        select by_name as name, -change * unit_price as counter, 0 as orders, 0 as repairs, case when reason = 'sold' then 1 else 0 end as n from counter
        union all select o.responsible, 0, o.total - o.delivery_fee - (select coalesce(sum(i.refunded), 0) from public.order_items i where i.order_id = o.id), 0, 1
          from public.orders o, edge where o.status = 'delivered' and coalesce(o.delivered_at, o.updated_at) >= edge.since and coalesce(o.delivered_at, o.updated_at) < edge.until
        union all select f.responsible, 0, 0, f.quote, 1 from fixed f, edge where f.out_at >= edge.since and f.out_at < edge.until and f.quote > 0
      ) x where coalesce(name, '') <> '' group by name) w),
    'stock', (select to_jsonb(w) from public.stock_worth() w),
    'stock_days', (select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'cost', d.cost, 'price', d.price) order by d.day), '[]') from public.day_figures d, edge where d.day > edge.last - 90 and d.day <= edge.last)
  );
$$;

-- What the shop does by itself every 15 minutes, next to the alerts: writes down what lies in the shop, tells the owner how the day was, and throws away what nobody needs.
create function public.keep_house() returns void
  language plpgsql set search_path = '' as $$
declare
  v_day date := public.shop_day();
  v_at text := (select value #>> '{}' from public.settings where key = 'dayReport');
  v_sales jsonb;
  v_out integer;
begin
  insert into public.day_figures (day, pieces, cost, uncosted, price) select v_day, w.pieces, w.cost, w.uncosted, w.price from public.stock_worth() w
    on conflict (day) do update set pieces = excluded.pieces, cost = excluded.cost, uncosted = excluded.uncosted, price = excluded.price
    where (public.day_figures.pieces, public.day_figures.cost, public.day_figures.price) is distinct from (excluded.pieces, excluded.cost, excluded.price);
  delete from public.day_figures where day < v_day - 400;
  delete from public.staff_log where at < now() - interval '400 days';
  delete from public.staff_sessions where seen_at < now() - interval '30 days';
  -- Once a day, from the hour the owner chose. After midnight the day is over, and nobody wants to hear about it any more.
  if v_at ~ '^\d{2}:\d{2}$' and (now() at time zone 'Asia/Beirut')::time >= v_at::time and not exists (select 1 from public.notifications where kind = 'day' and ref = v_day::text) then
    v_sales := public.staff_sales(1, null);
    select count(*) into v_out from public.products where active and not preorder and not coming and stock = 0
      and exists (select 1 from public.stock_movements m where m.product_id = products.id and m.change < 0 and (m.created_at at time zone 'Asia/Beirut')::date = v_day);
    insert into public.notifications (kind, ref, body) values ('day', v_day::text, concat_ws(E'\n',
      format('Today: $%s', to_char(round((v_sales #>> '{totals,now,sales}')::numeric, 2), 'FM999,999,990.00')),
      format('%s sold. %s still open.', v_sales #>> '{totals,now,deals}', v_sales #>> '{waiting,orders}'),
      case when v_out > 0 then format('%s sold out today.', case when v_out = 1 then '1 product' else v_out || ' products' end) end));
  end if;
end $$;

-- Takes a person out of orders, repairs and trade-ins that are finished. What was sold, for how much and when stays: the books need it.
create function public.erase_rows(p_orders uuid[], p_repairs uuid[], p_trades uuid[]) returns void
  language plpgsql set search_path = '' as $$
begin
  delete from public.notifications where ref in (select number from public.orders where id = any (p_orders) union all select number from public.repair_bookings where id = any (p_repairs)
    union all select number from public.trade_in_requests where id = any (p_trades));
  update public.orders set customer_name = 'Erased', phone = '', email = null, address = '', notes = null, admin_note = null, facts = '{}', user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12),
    rating_said = '', rating_name = '', remind_at = null, remind_text = '', courier_url = '', cancel_reason = '' where id = any (p_orders);
  update public.order_items set note = '' where order_id = any (p_orders) and note <> '';
  update public.repair_bookings set customer_name = 'Erased', phone = '', details = null, admin_note = null, user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12),
    rating_said = '', rating_name = '', remind_at = null, remind_text = '' where id = any (p_repairs);
  update public.trade_in_requests set customer_name = 'Erased', phone = '', admin_note = null, user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12), remind_at = null, remind_text = '' where id = any (p_trades);
end $$;

-- Somebody asks the shop to forget them. Nothing that is still open can be forgotten: the shop has to call them about it.
create function public.erase_customer(p_phone text) returns jsonb
  language plpgsql set search_path = '' as $$
declare
  v_key text := public.normalize_phone(p_phone);
  v_orders uuid[]; v_repairs uuid[]; v_trades uuid[];
begin
  if length(v_key) < 6 then
    raise exception 'not_found';
  end if;
  if exists (select 1 from public.orders where public.normalize_phone(phone) = v_key and status not in ('delivered', 'cancelled'))
    or exists (select 1 from public.repair_bookings where public.normalize_phone(phone) = v_key and status not in ('collected', 'cancelled'))
    or exists (select 1 from public.trade_in_requests where public.normalize_phone(phone) = v_key and status not in ('completed', 'declined', 'cancelled')) then
    raise exception 'customer_open';
  end if;
  select coalesce(array_agg(id), '{}') into v_orders from public.orders where public.normalize_phone(phone) = v_key;
  select coalesce(array_agg(id), '{}') into v_repairs from public.repair_bookings where public.normalize_phone(phone) = v_key;
  select coalesce(array_agg(id), '{}') into v_trades from public.trade_in_requests where public.normalize_phone(phone) = v_key;
  perform public.erase_rows(v_orders, v_repairs, v_trades);
  delete from public.messages where public.normalize_phone(phone) = v_key;
  delete from public.stock_alerts where public.normalize_phone(phone) = v_key;
  delete from public.wishes where public.normalize_phone(phone) = v_key;
  delete from public.customer_notes where phone_key = v_key;
  update public.gifts set customer_name = 'Erased', phone = '000000' where public.normalize_phone(phone) = v_key;
  return jsonb_build_object('orders', cardinality(v_orders), 'repairs', cardinality(v_repairs), 'trades', cardinality(v_trades));
end $$;

-- A customer deletes their account. What is finished forgets them at once. What is open stays with the shop until it is done, without the account.
create function public.erase_account(p_user uuid) returns void
  language plpgsql set search_path = '' as $$
begin
  perform public.erase_rows(
    (select coalesce(array_agg(id), '{}') from public.orders where user_id = p_user and status in ('delivered', 'cancelled')),
    (select coalesce(array_agg(id), '{}') from public.repair_bookings where user_id = p_user and status in ('collected', 'cancelled')),
    (select coalesce(array_agg(id), '{}') from public.trade_in_requests where user_id = p_user and status in ('completed', 'declined', 'cancelled')));
  update public.orders set user_id = null where user_id = p_user;
  update public.repair_bookings set user_id = null where user_id = p_user;
  update public.trade_in_requests set user_id = null where user_id = p_user;
end $$;

-- Everything the shop keeps about the account of a customer, for a file of their own. Notes of the staff are not theirs, and the link of an order is left out of a file that may be sent around.
create function public.my_data(p_user uuid) returns jsonb
  language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('number', o.number, 'made_at', o.created_at, 'status', o.status, 'name', o.customer_name, 'phone', o.phone, 'email', o.email, 'town', o.city, 'address', o.address, 'notes', o.notes,
        'more', o.facts, 'subtotal', o.subtotal, 'discount', o.discount, 'delivery', o.delivery_fee, 'total', o.total, 'paid_with', o.pay_how, 'what_you_said', o.rating_said,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'storage', i.storage, 'color', i.color, 'quantity', i.quantity, 'price', i.unit_price) order by i.id), '[]') from public.order_items i where i.order_id = o.id)) order by o.created_at), '[]')
      from public.orders o where o.user_id = p_user),
    'repairs', (select coalesce(jsonb_agg(jsonb_build_object('number', r.number, 'made_at', r.created_at, 'status', r.status, 'name', r.customer_name, 'phone', r.phone, 'model', r.model, 'services', r.services, 'details', r.details,
        'visit', r.preferred_date, 'price', r.quote, 'what_you_said', r.rating_said) order by r.created_at), '[]') from public.repair_bookings r where r.user_id = p_user),
    'trade_ins', (select coalesce(jsonb_agg(jsonb_build_object('number', t.number, 'made_at', t.created_at, 'status', t.status, 'name', t.customer_name, 'phone', t.phone, 'model', t.model, 'storage', t.storage, 'condition', t.condition,
        'battery', t.battery, 'offer', t.offer) order by t.created_at), '[]') from public.trade_in_requests t where t.user_id = p_user)
  );
$$;

-- The list of customers, with what the team wrote about them and without those who asked to be forgotten.
create or replace function public.staff_customers(p_words text default '') returns jsonb
  language sql stable set search_path = '' as $$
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
  select coalesce(jsonb_agg(to_jsonb(c) - 'key' || jsonb_build_object('note', coalesce(n.note, ''), 'tags', coalesce(to_jsonb(n.tags), '[]')) order by c.last desc), '[]') from (
    select public.normalize_phone(phone) as key, (array_agg(name order by created_at desc))[1] as name, (array_agg(phone order by created_at desc))[1] as phone,
      (array_agg(city order by created_at desc) filter (where city <> ''))[1] as city,
      sum(orders)::integer as orders, sum(repairs)::integer as repairs, sum(trades)::integer as trades, sum(spent) as spent, max(created_at) as last, sum(lost)::integer as lost,
      -- What they said the last time they ordered.
      coalesce((array_agg(offers order by created_at desc) filter (where offers is not null))[1], false) as offers,
      (select least(sum(filled), places)::integer from rules) as card
    from seen where public.normalize_phone(phone) <> '' group by public.normalize_phone(phone)
    having coalesce(p_words, '') = '' or bool_or(strpos(lower(concat_ws(' ', name, city)), lower(p_words)) > 0)
      or (length(public.normalize_phone(p_words)) > 2 and strpos(public.normalize_phone(max(phone)), public.normalize_phone(p_words)) > 0)
      or exists (select 1 from public.customer_notes cn where cn.phone_key = public.normalize_phone(max(seen.phone)) and strpos(lower(concat_ws(' ', cn.note, array_to_string(cn.tags, ' '))), lower(p_words)) > 0)
    order by max(created_at) desc limit 300) c left join public.customer_notes n on n.phone_key = c.key;
$$;

-- What the team wrote about a customer. Emptied, it is gone.
create function public.staff_note_customer(p_phone text, p_note text, p_tags text[], p_by text) returns void
  language plpgsql set search_path = '' as $$
declare v_key text := public.normalize_phone(p_phone);
begin
  if trim(coalesce(p_note, '')) = '' and cardinality(coalesce(p_tags, '{}')) = 0 then
    delete from public.customer_notes where phone_key = v_key;
  else
    insert into public.customer_notes (phone_key, note, tags, by_name) values (v_key, trim(coalesce(p_note, '')), coalesce(p_tags, '{}'), coalesce(p_by, ''))
      on conflict (phone_key) do update set note = excluded.note, tags = excluded.tags, by_name = excluded.by_name, updated_at = now();
  end if;
end $$;

do $$
declare f text;
begin
  foreach f in array array['staff_second_step(integer, bigint, text)', 'stock_worth()', 'staff_numbers(integer, date)', 'keep_house()', 'erase_rows(uuid[], uuid[], uuid[])', 'erase_customer(text)', 'erase_account(uuid)', 'my_data(uuid)',
    'staff_note_customer(text, text, text[], text)', 'desk_marks()', 'export_shop()', 'staff_login(text, text)', 'staff_save_account(integer, jsonb)', 'count_event(text, text)', 'staff_customers(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
