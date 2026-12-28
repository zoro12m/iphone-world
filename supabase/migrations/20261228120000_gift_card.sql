-- The gift card: six orders fill a card, and a full card brings a gift. What the six cost together decides which one.
--
-- There is no account and no card to carry: the phone number is the card. An order counts once it is delivered, like all money here, and a cancelled
-- one never does. When the gift is given, its six orders belong to that gift, and the next card starts with the orders after them.
-- What the gifts are and which orders are large enough is typed by the owner: the key "giftCard" in the settings.

create table public.gifts (
  id integer generated always as identity primary key,
  idempotency_key uuid not null unique,
  -- As normalize_phone writes it, so it is the same number however somebody typed it.
  phone text not null check (length(phone) >= 6),
  customer_name text not null,
  -- What the six orders cost together, without delivery, and what it was that day. A later change of the gifts never rewrites it.
  spent numeric(10, 2) not null,
  gift text not null check (gift <> ''),
  given_by text,
  created_at timestamptz not null default now()
);
create index gifts_created on public.gifts (created_at desc);
alter table public.gifts enable row level security;
revoke all on public.gifts from anon, authenticated;
grant select, insert, update, delete on public.gifts to service_role;

-- The gift an order was part of. Taking a gift back puts its orders on the card again.
alter table public.orders add column gift_id integer references public.gifts (id) on delete set null;
create index orders_gift on public.orders (gift_id) where gift_id is not null;
create index orders_on_card on public.orders (public.normalize_phone(phone), created_at) where gift_id is null and status <> 'cancelled';

-- No row while the card is switched off, or while nobody has said what the gift is: then there is nothing to promise.
create function public.gift_rules() returns table (places integer, smallest numeric, gifts jsonb)
language sql stable set search_path = '' as $$
  select 6, coalesce((s.value ->> 'smallest')::numeric, 0), s.value -> 'gifts' from public.settings s
  where s.key = 'giftCard' and s.value -> 'on' = 'true'::jsonb
    and case when jsonb_typeof(s.value -> 'gifts') = 'array' then jsonb_array_length(s.value -> 'gifts') > 0 else false end;
$$;

create function public.gift_for(p_spent numeric) returns text
language sql stable set search_path = '' as $$
  select g ->> 'gift' from public.gift_rules() r cross join lateral jsonb_array_elements(r.gifts) g
  where (g ->> 'from')::numeric <= p_spent order by (g ->> 'from')::numeric desc limit 1;
$$;

-- The card of one customer. Asked for with the reference and the phone number of an order, as in tracking, or later with the id of that order,
-- which nobody can guess. The answer has no name, number or address in it.
-- Anybody can place an order with the number of somebody else. So the whole card shows only for an order that was delivered, after the shop spoke with
-- whoever has that number. Before that, the answer is about this one order. With both a reference and an id, the one that was delivered speaks.
create function public.gift_card(p_card uuid default null, p_number text default null, p_phone text default null) returns jsonb
language sql stable set search_path = '' as $$
  with asked as (
    select o.id, o.number, o.status = 'delivered' as proven, public.normalize_phone(o.phone) as phone from public.orders o
    where o.number = upper(trim(p_number)) and length(public.normalize_phone(p_phone)) >= 6 and public.normalize_phone(o.phone) = public.normalize_phone(p_phone)),
  known as (
    select * from (
      select * from asked
      union all
      select o.id, o.number, o.status = 'delivered', public.normalize_phone(o.phone) from public.orders o
      where o.id = p_card and (p_number is null or public.normalize_phone(o.phone) = (select phone from asked))) x
    order by proven desc limit 1),
  mine as (
    select o.status, o.subtotal - o.discount as worth, row_number() over (partition by o.status = 'delivered' order by o.created_at, o.id) as n
    from known k join public.orders o on public.normalize_phone(o.phone) = k.phone and o.gift_id is null and o.status <> 'cancelled' and (k.proven or o.id = k.id)
    cross join public.gift_rules() r
    where o.subtotal - o.discount >= r.smallest or (o.has_price_on_request and o.status <> 'delivered')),
  so_far as (
    select r.places, count(*) filter (where m.status = 'delivered' and m.n <= r.places) as have, count(*) filter (where m.status <> 'delivered') as coming,
      coalesce(sum(m.worth) filter (where m.status = 'delivered' and m.n <= r.places), 0) as spent
    from public.gift_rules() r left join mine m on true group by r.places)
  select jsonb_build_object('card', k.id, 'number', k.number, 'proven', k.proven, 'places', s.places, 'have', s.have, 'coming', s.coming, 'spent', s.spent,
    'gift', case when s.have = s.places then public.gift_for(s.spent) end)
  from known k cross join so_far s;
$$;

-- For the desk: who has a full card, the longest waiting first, and the last gifts that were given.
create function public.staff_gifts() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'due', (select coalesce(jsonb_agg(jsonb_build_object('phone', d.phone, 'name', d.name, 'spent', d.spent, 'gift', public.gift_for(d.spent)) order by d.since), '[]') from (
      select (array_agg(o.phone order by o.n desc))[1] as phone, (array_agg(o.customer_name order by o.n desc))[1] as name, sum(o.worth) as spent, max(o.updated_at) as since
      from (
        select c.phone, c.customer_name, c.updated_at, c.subtotal - c.discount as worth, r.places,
          row_number() over (partition by public.normalize_phone(c.phone) order by c.created_at, c.id) as n
        from public.orders c cross join public.gift_rules() r
        where c.status = 'delivered' and c.gift_id is null and c.subtotal - c.discount >= r.smallest and length(public.normalize_phone(c.phone)) >= 6) o
      where o.n <= o.places group by public.normalize_phone(o.phone), o.places having count(*) = o.places) d),
    'given', (select coalesce(jsonb_agg(g order by g.created_at desc, g.id desc), '[]') from (
      select id, phone, customer_name as name, spent, gift, given_by, created_at from public.gifts order by created_at desc, id desc limit 30) g));
$$;

-- Gives the gift of a full card. The same key again changes nothing, and two members of staff can never give one card twice.
create function public.staff_give_gift(p_key uuid, p_phone text, p_by text) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_phone text := public.normalize_phone(p_phone);
  v_places integer; v_smallest numeric;
  v_ids uuid[]; v_name text; v_spent numeric;
  g public.gifts;
begin
  perform pg_advisory_xact_lock(hashtextextended('gift ' || v_phone, 0));
  select * into g from public.gifts where idempotency_key = p_key;
  if found then
    return jsonb_build_object('id', g.id, 'gift', g.gift);
  end if;
  select places, smallest into v_places, v_smallest from public.gift_rules();
  select array_agg(t.id), (array_agg(t.customer_name order by t.created_at desc, t.id desc))[1], sum(t.worth) into v_ids, v_name, v_spent from (
    select o.id, o.customer_name, o.created_at, o.subtotal - o.discount as worth from public.orders o
    where public.normalize_phone(o.phone) = v_phone and o.status = 'delivered' and o.gift_id is null and o.subtotal - o.discount >= v_smallest
    order by o.created_at, o.id limit v_places for update) t;
  if v_places is null or length(v_phone) < 6 or coalesce(cardinality(v_ids), 0) < v_places then
    raise exception 'card_not_full';
  end if;
  insert into public.gifts (idempotency_key, phone, customer_name, spent, gift, given_by)
    values (p_key, v_phone, v_name, v_spent, public.gift_for(v_spent), p_by) returning * into g;
  update public.orders set gift_id = g.id where id = any (v_ids);
  return jsonb_build_object('id', g.id, 'gift', g.gift);
end $$;

-- One line per phone number, as before, and now with how many orders are on its gift card. Null while there is no card.
create or replace function public.staff_customers(p_words text default '') returns jsonb
language sql stable set search_path = '' as $$
  with rules as (select places, smallest from public.gift_rules()),
  seen as (
    select customer_name as name, phone, city, created_at, case when status = 'delivered' then total else 0 end as spent,
      (status <> 'cancelled')::integer as orders, 0 as repairs, 0 as trades,
      (status = 'delivered' and gift_id is null and subtotal - discount >= (select smallest from rules))::integer as filled from public.orders
    union all
    select customer_name, phone, null, created_at, case when status = 'collected' then coalesce(quote, 0) else 0 end, 0, 1, 0, 0 from public.repair_bookings where status <> 'cancelled'
    union all
    select customer_name, phone, null, created_at, 0, 0, 0, 1, 0 from public.trade_in_requests where status <> 'cancelled'
  )
  select coalesce(jsonb_agg(c order by c.last desc), '[]') from (
    select (array_agg(name order by created_at desc))[1] as name, (array_agg(phone order by created_at desc))[1] as phone,
      (array_agg(city order by created_at desc) filter (where city <> ''))[1] as city,
      sum(orders)::integer as orders, sum(repairs)::integer as repairs, sum(trades)::integer as trades, sum(spent) as spent, max(created_at) as last,
      (select least(sum(filled), places)::integer from rules) as card
    from seen group by public.normalize_phone(phone)
    having coalesce(p_words, '') = '' or bool_or(strpos(lower(concat_ws(' ', name, city)), lower(p_words)) > 0)
      or (length(public.normalize_phone(p_words)) > 2 and strpos(public.normalize_phone(max(phone)), public.normalize_phone(p_words)) > 0)
    order by max(created_at) desc limit 300) c;
$$;

do $$
declare
  f text;
begin
  foreach f in array array['gift_rules()', 'gift_for(numeric)', 'gift_card(uuid, text, text)', 'staff_gifts()', 'staff_give_gift(uuid, text, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
