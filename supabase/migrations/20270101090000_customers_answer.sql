-- Customers can answer by themselves: cancel an order nobody has confirmed yet, say yes or no to the price of a repair, and to an offer for their phone.
-- A link of their own opens it without typing a reference and a phone number. The owner sees any days they choose, what sells, and how many people come.

-- The link. It is made from the number of the row that only the database knows, so nobody can work it out from a reference.
alter table public.orders add column link_key text not null generated always as (left(md5('iphone-world ' || id::text), 12)) stored;
alter table public.repair_bookings add column link_key text not null generated always as (left(md5('iphone-world ' || id::text), 12)) stored;
alter table public.trade_in_requests add column link_key text not null generated always as (left(md5('iphone-world ' || id::text), 12)) stored;

-- With the phone number, as before, or with the key of the link. The version of the site before this one asks with the first two, and that still works.
drop function public.track(text, text);
create function public.track(p_number text, p_phone text default null, p_key text default null) returns jsonb
language sql stable set search_path = '' as $$
  with asked as (select upper(trim(p_number)) as number, case when length(public.normalize_phone(p_phone)) >= 6 then public.normalize_phone(p_phone) end as phone, nullif(lower(trim(p_key)), '') as key)
  select x from (
    select jsonb_build_object('kind', 'order', 'number', o.number, 'status', o.status, 'created_at', o.created_at,
      'updated_at', o.updated_at, 'history', public.public_history(o.history), 'total', o.total, 'payment_method', o.payment_method,
      'subtotal', o.subtotal, 'discount', o.discount, 'delivery_fee', o.delivery_fee, 'has_price_on_request', o.has_price_on_request,
      'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'qty', i.quantity, 'storage', i.storage, 'color', i.color,
                'unit_price', i.unit_price, 'price_on_request', i.price_on_request) order by i.id), '[]')
                from public.order_items i where i.order_id = o.id)) as x
    from public.orders o, asked a where o.number = a.number and (public.normalize_phone(o.phone) = a.phone or o.link_key = a.key)
    union all
    select jsonb_build_object('kind', 'repair', 'number', b.number, 'status', b.status, 'created_at', b.created_at,
      'updated_at', b.updated_at, 'history', public.public_history(b.history), 'model', b.model, 'services', to_jsonb(b.services),
      'estimate', b.estimate, 'quote', b.quote, 'preferred_date', b.preferred_date, 'preferred_time', b.preferred_time)
    from public.repair_bookings b, asked a where b.number = a.number and (public.normalize_phone(b.phone) = a.phone or b.link_key = a.key)
    union all
    select jsonb_build_object('kind', 'trade_in', 'number', t.number, 'status', t.status, 'created_at', t.created_at,
      'updated_at', t.updated_at, 'history', public.public_history(t.history), 'model', t.model, 'storage', t.storage,
      'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high, 'offer', t.offer, 'wanted', t.wanted)
    from public.trade_in_requests t, asked a where t.number = a.number and (public.normalize_phone(t.phone) = a.phone or t.link_key = a.key)
  ) s limit 1;
$$;

-- What the customer says: 'cancel', 'yes' or 'no'. Yes and no belong to the amount they saw. When the shop changed it, or went on already, nothing happens
-- and they look at it again. The answer stands in the history, and the shop hears about it like about anything new.
create function public.customer_answer(p_number text, p_phone text, p_key text, p_answer text, p_amount numeric default null) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  f jsonb := public.track(p_number, p_phone, p_key);
  v_number text := f ->> 'number';
  v_kind text := f ->> 'kind';
  v_said text;
  v_done boolean := false;
  b public.repair_bookings;
begin
  if f is null then
    raise exception 'no_match';
  end if;
  if p_answer not in ('cancel', 'yes', 'no') then
    raise exception 'answer_late';
  end if;

  if v_kind = 'order' and p_answer = 'cancel' then
    perform 1 from public.orders where number = v_number and status = 'pending' for update;
    if found then
      perform public.staff_set_order_status(v_number, 'cancelled', null);
      -- Nobody at the shop did this, so it is new to them.
      update public.orders set seen_by_admin = false where number = v_number;
      v_done := true;
      v_said := E'Order %s is cancelled\nThe customer cancelled it on the site. What was in it can be sold again.';
    end if;
  elsif v_kind = 'repair' then
    select * into b from public.repair_bookings where number = v_number for update;
    if p_answer = 'cancel' and b.status in ('booked', 'visit_confirmed') then
      update public.repair_bookings set status = 'cancelled', history = history || public.history_entry('cancelled'), updated_at = now() where id = b.id;
      v_done := true;
      v_said := E'Repair %s is cancelled\nThe customer will not come.';
    elsif p_answer <> 'cancel' and b.status = 'waiting_approval' and b.quote = p_amount then
      -- Tapped twice, or from two phones: one answer.
      if b.history -> -1 ->> 'status' = 'price_' || p_answer and (b.history -> -1 ->> 'amount')::numeric = b.quote then
        return public.track(p_number, p_phone, p_key);
      end if;
      update public.repair_bookings set history = history || jsonb_build_array(jsonb_build_object('status', 'price_' || p_answer, 'at', now(), 'amount', b.quote)), updated_at = now() where id = b.id;
      v_done := true;
      v_said := case p_answer when 'yes' then format(E'Yes to the repair %%s\nThe customer agrees to $%s. You can start.', trim_scale(b.quote))
        else format(E'No to the repair %%s\nThe customer does not want it for $%s.', trim_scale(b.quote)) end;
    end if;
  elsif v_kind = 'trade_in' then
    update public.trade_in_requests set updated_at = now(), status = case p_answer when 'yes' then 'accepted' when 'no' then 'declined' else 'cancelled' end,
        history = history || public.history_entry(case p_answer when 'yes' then 'accepted' when 'no' then 'declined' else 'cancelled' end)
      where number = v_number and ((p_answer = 'cancel' and status = 'requested') or (p_answer <> 'cancel' and status = 'offered' and offer = p_amount));
    v_done := found;
    v_said := case p_answer when 'yes' then format(E'Yes to your offer %%s\nThey take $%s and bring the phone.', trim_scale(p_amount))
      when 'no' then format(E'No to your offer %%s\nThey do not want $%s for it.', trim_scale(p_amount)) else E'Trade-in %s is cancelled\nThe customer does not need an offer any more.' end;
  end if;

  if not v_done then
    raise exception 'answer_late';
  end if;
  insert into public.notifications (kind, ref, body) values (v_kind, v_number, format(v_said, v_number));
  return public.track(p_number, p_phone, p_key);
end $$;

-- An order keeps its goods for the customer. Nobody can keep the whole shop with one phone number: after five orders that wait for an answer, the next one waits for the shop.
create function public.orders_not_too_many() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.orders o where public.normalize_phone(o.phone) = public.normalize_phone(new.phone) and o.gift_id is null and o.status = 'pending'
      and o.source = 'website' and o.created_at > now() - interval '1 day') >= 5 then
    raise exception 'too_many_open';
  end if;
  return new;
end $$;
create trigger orders_not_too_many before insert on public.orders for each row when (new.source = 'website') execute function public.orders_not_too_many();

-- The receipt has the key, so the link the customer sends to themselves opens the order.
create or replace function public.order_receipt(p_order uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'number', o.number, 'status', o.status, 'total', o.total, 'subtotal', o.subtotal,
    'discount', o.discount, 'delivery_fee', o.delivery_fee, 'payment_method', o.payment_method,
    'has_price_on_request', o.has_price_on_request, 'created_at', o.created_at, 'link_key', o.link_key,
    'eta', case when o.payment_method <> 'pickup' then nullif(z.eta_en, '') end
  )
  from public.orders o left join public.delivery_zones z on z.id = o.zone_id
  where o.id = p_order;
$$;

-- Any days the owner chooses, up to a year, and everything that was sold in them with what it earned. The site leaves the profit out for everybody else.
drop function public.staff_sales(integer);
create function public.staff_sales(p_days integer, p_until date default null) returns jsonb
language sql stable set search_path = '' as $$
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
    select 'shop', m.created_at, -m.change * m.unit_price, 0, case when m.reason = 'sold' then 1 else 0 end, -m.change * (m.unit_price - m.unit_cost),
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

-- Three more small counts: visits, which products are opened, and pages that broke. None of them says who it was.
create or replace function public.count_event(p_event text, p_label text default '') returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_day date := (now() at time zone 'Asia/Beirut')::date;
  v_label text := left(lower(trim(regexp_replace(coalesce(p_label, ''), '\s+', ' ', 'g'))), case when p_event = 'error' then 120 else 40 end);
begin
  if p_event not in ('search', 'search_none', 'bag', 'chat', 'visit', 'look', 'error') then
    raise exception 'bad_event';
  end if;
  if p_event = 'look' then
    -- The number of a product that is in the shop, and nothing else.
    if v_label !~ '^\d{1,9}$' or not exists (select 1 from public.products where id = v_label::integer and active) then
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

drop function public.staff_counts(integer);
create function public.staff_counts(p_days integer, p_until date default null) returns jsonb
language sql stable set search_path = '' as $$
  with last as (select coalesce(p_until, (now() at time zone 'Asia/Beirut')::date) as day),
  since as (select day - least(greatest(coalesce(p_days, 7), 1), 366) + 1 as day, day as last from last),
  c as (select event, label, times from public.site_counts, since where site_counts.day between since.day and since.last)
  select jsonb_build_object(
    'visits', (select coalesce(sum(times), 0) from c where event = 'visit'),
    'looks', (select coalesce(sum(times), 0) from c where event = 'look'),
    'searches', (select coalesce(sum(times), 0) from c where event in ('search', 'search_none')),
    'none', (select coalesce(sum(times), 0) from c where event = 'search_none'),
    'bags', (select coalesce(sum(times), 0) from c where event = 'bag'),
    'chats', (select coalesce(sum(times), 0) from c where event = 'chat'),
    'orders', (select count(*) from public.orders, since where source = 'website' and (created_at at time zone 'Asia/Beirut')::date between since.day and since.last),
    'words', (select coalesce(jsonb_agg(w order by w.times desc, w.words), '[]') from (
      select label as words, sum(times)::integer as times from c where event = 'search_none' and label <> '' group by 1 order by 2 desc, 1 limit 8) w),
    'looked', (select coalesce(jsonb_agg(w order by w.times desc, w.name), '[]') from (
      select p.id, p.name_en as name, sum(c.times)::integer as times from c join public.products p on p.id = c.label::integer where c.event = 'look' group by p.id order by 3 desc, 2 limit 6) w),
    'errors', (select coalesce(jsonb_agg(w order by w.times desc), '[]') from (
      select label as what, sum(times)::integer as times from c where event = 'error' and label <> '' group by 1 order by 2 desc limit 5) w)
  );
$$;

-- Many new products out of a list somebody pasted, all or none. An address that is taken already gets a few signs more. One with the same name and
-- condition is left out, so the same list sent again after a lost connection never makes anything twice.
create function public.staff_add_products(p_products jsonb, p_by text) returns integer[]
language plpgsql set search_path = '' as $$
declare
  p jsonb;
  v_slug text;
  v_ids integer[] := '{}';
begin
  -- One list after the other: a second try while the first is still working would not see what is going in.
  perform pg_advisory_xact_lock(hashtext('staff_add_products'));
  for p in select value from jsonb_array_elements(p_products) loop
    if exists (select 1 from public.products where lower(name_en) = lower(p ->> 'name_en') and condition = p ->> 'condition') then
      continue;
    end if;
    v_slug := left(p ->> 'slug', 70);
    while exists (select 1 from public.products where slug = v_slug) loop
      v_slug := left(p ->> 'slug', 70) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);
    end loop;
    v_ids := v_ids || public.staff_save_product(null, p || jsonb_build_object('slug', v_slug), p_by);
  end loop;
  return v_ids;
end $$;

do $$
declare f regprocedure;
begin
  foreach f in array array['public.staff_add_products(jsonb, text)', 'public.track(text, text, text)', 'public.customer_answer(text, text, text, text, numeric)', 'public.orders_not_too_many()', 'public.order_receipt(uuid)',
    'public.staff_sales(integer, date)', 'public.count_event(text, text)', 'public.staff_counts(integer, date)']::regprocedure[] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
