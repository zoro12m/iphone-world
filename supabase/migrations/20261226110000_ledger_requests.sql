-- What the site asks the shop's money ledger to write down: a phone that was sold on the site, other money that came in, and goods that were
-- bought. Each one is a request there. It changes nothing until the owner says yes in the ledger, and the answer comes back here, so the two
-- books can be compared at any time. See docs/ledger-link.md.

-- What the owner of the ledger lets the site ask for, as it was at the last look: phoneSale, income, expense.
alter table public.ledger_link add column allowed text[] not null default '{}';

create table public.ledger_requests (
  -- The same in the ledger. Sending it twice makes one request there.
  id uuid primary key default gen_random_uuid(),
  -- buy is what a supplier was paid for goods. The ledger has a word of its own for it, Buy stock, because goods are not spending: the money
  -- lies in the shop from then on. expense is money that is gone, like what a customer got back.
  kind text not null check (kind in ('phoneSale', 'income', 'expense', 'buy', 'correction')),
  amount numeric(12, 2) not null check (amount >= 0),
  -- What the goods in it cost the shop: they leave the Inventory of the ledger with a sale, and come back with a return. Only for the owner.
  goods numeric(12, 2) not null default 0 check (goods >= 0),
  -- What the ledger shows next to it, and the order, repair or purchase it is about.
  note text not null default '',
  ref text not null default '',
  phone_id text references public.ledger_phones (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  repair_id uuid references public.repair_bookings (id) on delete set null,
  payment_id integer references public.purchase_payments (id) on delete set null,
  -- A sale at the counter that was written down in the desk: its key in the stock book.
  sale_key uuid,
  -- new: not sent yet. sent: waits for the owner in the ledger. voided: was approved there, and taken out again later.
  -- by_hand: the phone left the ledger before the request did, so somebody wrote the sale there already.
  status text not null default 'new' check (status in ('new', 'sent', 'approved', 'declined', 'voided', 'by_hand')),
  -- What the ledger has, when the owner changed the amount there.
  booked numeric(12, 2),
  receipt_no integer,
  -- Somebody looked at a difference and said that it is fine.
  fine boolean not null default false,
  -- The request that this one asks to undo.
  corrects uuid references public.ledger_requests (id) on delete set null,
  -- It does not count any more: the sale was undone here, or a newer request took its place.
  over boolean not null default false,
  problem text,
  tries integer not null default 0,
  -- Two minutes, so a wrong tap can be taken back before the ledger hears of it.
  next_try_at timestamptz not null default now() + interval '2 minutes',
  sent_at timestamptz,
  answered_at timestamptz,
  checked_at timestamptz,
  created_at timestamptz not null default now()
);
create index ledger_requests_new_idx on public.ledger_requests (next_try_at) where status = 'new' and not over;
create index ledger_requests_open_idx on public.ledger_requests (created_at desc) where not over;
create index ledger_requests_order_idx on public.ledger_requests (order_id) where order_id is not null;
create index ledger_requests_repair_idx on public.ledger_requests (repair_id) where repair_id is not null;
create index ledger_requests_payment_idx on public.ledger_requests (payment_id) where payment_id is not null;
create unique index ledger_requests_sale_idx on public.ledger_requests (sale_key) where sale_key is not null and not over;
-- A phone can only be sold once.
create unique index ledger_requests_phone_idx on public.ledger_requests (phone_id) where kind = 'phoneSale' and not over and status in ('new', 'sent', 'approved');

alter table public.ledger_requests enable row level security;
revoke all on public.ledger_requests from public, anon, authenticated;
grant select, insert, update, delete on public.ledger_requests to service_role;

-- ---------------------------------------------------------------- what belongs in the ledger

/*
 * What the ledger should know about an order, a repair or a payment to a supplier, as things are now. The parts of an order add up to its total: each
 * phone of the ledger is a sale of that phone, and the rest is one line of money in. A discount comes off the rest first, then off the phones.
 */
create function public.ledger_wanted(p_order uuid, p_repair uuid, p_payment integer) returns table (kind text, phone_id text, amount numeric, goods numeric, note text, ref text)
language plpgsql stable set search_path = '' as $$
declare
  o public.orders;
  f record;
  v_rest numeric;
  v_left numeric;
begin
  if p_order is not null then
    select * into o from public.orders where id = p_order and status = 'delivered';
    if found then
      ref := o.number;
      v_rest := o.total;
      -- What is still to come after a phone, at the prices before a promo code.
      v_left := o.subtotal + o.delivery_fee;
      for f in
        select l.id, l.gone_at is null or exists (select 1 from public.ledger_requests r where r.phone_id = l.id and r.order_id = o.id and r.kind = 'phoneSale' and (not r.over or r.status = 'approved')) as ours, i.unit_price
        from public.ledger_phones l cross join lateral (select x.unit_price from public.order_items x where x.order_id = o.id and x.product_id = l.product_id and not x.preorder
          and coalesce(x.storage, '') = l.piece_storage and coalesce(x.color, '') = l.piece_color order by x.id limit 1) i
        where l.order_id = o.id order by i.unit_price desc, l.id
      loop
        kind := 'phoneSale'; phone_id := f.id; goods := 0; note := format('Order %s on the website', o.number);
        -- A promo code takes its part off everything in the order. So each phone counts with what was paid for it, and the rest is still
        -- there to go to the ledger with what it cost. When nothing else is left, the last cents of the order are this phone's.
        v_left := v_left - f.unit_price;
        amount := case when v_left <= 0 then v_rest else least(round(f.unit_price * (o.subtotal - o.discount) / nullif(o.subtotal, 0), 2), v_rest) end;
        v_rest := v_rest - amount;
        -- One that left the ledger before we asked was written down there by hand.
        if f.ours and amount > 0 then
          return next;
        end if;
      end loop;
      if v_rest > 0 then
        kind := 'income'; phone_id := null; amount := v_rest;
        select left(format('Order %s on the website: %s', o.number, concat_ws(', ', string_agg(format('%s x %s', x.n, x.name), ', ' order by x.id), case when o.delivery_fee > 0 then 'delivery' end)), 300), coalesce(sum(x.n * x.unit_cost), 0) into note, goods
          from (select i.id, i.name, i.unit_cost, i.quantity - (select count(*) from public.ledger_phones l where l.order_id = o.id and not i.preorder and l.product_id = i.product_id and l.piece_storage = coalesce(i.storage, '')
            and l.piece_color = coalesce(i.color, '')) as n from public.order_items i where i.order_id = o.id) x where x.n > 0;
        return next;
      end if;
    end if;
  end if;
  if p_repair is not null then
    return query select 'income', null::text, r.quote, 0::numeric, left(format('Repair %s: %s, %s', r.number, r.model, replace(array_to_string(r.services, ', '), '-', ' ')), 300), r.number
      from public.repair_bookings r where r.id = p_repair and r.status = 'collected' and r.quote > 0;
  end if;
  if p_payment is not null then
    -- What was bought comes first: that is what the ledger shows as its name.
    return query select 'buy', null::text, m.amount, 0::numeric, left(format('%s%s, %s%s%s%s', case when length(l.goods) > 150 then left(l.goods, 149) || '…' else l.goods end, ' from ' || s.name, b.number,
        case when m.amount < b.total then format(', $%s of $%s', m.amount, b.total) end, case when m.day < public.shop_day() then format(', paid on %s', to_char(m.day, 'DD Mon YYYY')) end,
        case when m.note <> '' then format('. %s', m.note) end), 300), b.number
      from public.purchase_payments m join public.purchases b on b.id = m.purchase_id left join public.suppliers s on s.id = b.supplier_id
        cross join lateral (select string_agg(format('%s x %s', x.n, x.name), ', ' order by x.first) as goods from (select y.name, sum(y.quantity) as n, min(y.id) as first from public.purchase_lines y where y.purchase_id = b.id group by y.name) x) l
      where m.id = p_payment and m.to_ledger and m.undone_at is null;
  end if;
end $$;

-- Puts one request on the way, when the ledger lets the site ask for that.
create function public.ask_ledger(r public.ledger_requests, p_now boolean default false) returns boolean
language plpgsql volatile set search_path = '' as $$
begin
  -- Buy stock goes with the permission for money out.
  if not exists (select 1 from public.ledger_link l where r.kind = 'correction' or case r.kind when 'buy' then 'expense' else r.kind end = any (l.allowed)) then
    return false;
  end if;
  insert into public.ledger_requests (kind, amount, goods, note, ref, phone_id, order_id, repair_id, payment_id, sale_key, corrects, next_try_at)
    values (r.kind, r.amount, coalesce(r.goods, 0), r.note, r.ref, r.phone_id, r.order_id, r.repair_id, r.payment_id, r.sale_key, r.corrects, now() + case when p_now then interval '0' else interval '2 minutes' end);
  return true;
end $$;

/*
 * Makes the requests fit what happened. What is not true any more is taken back: it goes away when the ledger never heard of it, and otherwise the
 * ledger gets a note that asks the owner to undo it. What is missing is asked for.
 */
create function public.match_ledger(p_order uuid, p_repair uuid, p_payment integer, p_now boolean default false) returns void
language plpgsql volatile set search_path = '' as $$
declare
  r public.ledger_requests;
  w record;
  n public.ledger_requests;
  v_undo uuid;
begin
  if not exists (select 1 from public.ledger_link) then
    return;
  end if;
  for r in
    select * from public.ledger_requests q where not q.over and q.kind <> 'correction' and (q.order_id = p_order or q.repair_id = p_repair or q.payment_id = p_payment) order by q.created_at, q.id for update
  loop
    continue when exists (select 1 from public.ledger_wanted(p_order, p_repair, p_payment) x where x.kind = r.kind and x.phone_id is not distinct from r.phone_id and x.amount = r.amount);
    if r.status = 'new' and r.tries = 0 then
      delete from public.ledger_requests where id = r.id;
      continue;
    end if;
    update public.ledger_requests set over = true where id = r.id;
    if r.status in ('new', 'sent', 'approved') then
      n := null;
      n.kind := 'correction';
      n.amount := 0;
      n.note := left(format('Undone on the website: %s of $%s. If you approved it, take it out again. If not, decline it. %s',
        case r.kind when 'phoneSale' then 'the sale of ' || coalesce((select btrim(f.name) from public.ledger_phones f where f.id = r.phone_id), 'a phone') when 'income' then 'money in' when 'buy' then 'Buy stock' else 'money out' end, r.amount, r.note), 300);
      n.ref := r.ref; n.corrects := r.id; n.order_id := r.order_id; n.repair_id := r.repair_id; n.payment_id := r.payment_id;
      perform public.ask_ledger(n);
    end if;
  end loop;
  for w in select * from public.ledger_wanted(p_order, p_repair, p_payment) x
    where not exists (select 1 from public.ledger_requests q where not q.over and q.kind = x.kind and q.phone_id is not distinct from x.phone_id
      and (q.order_id = p_order or q.repair_id = p_repair or q.payment_id = p_payment))
  loop
    -- It was undone and done again before the ledger heard of it. Then everything is as it was.
    update public.ledger_requests q set over = false from public.ledger_requests c
      where c.corrects = q.id and c.status = 'new' and c.tries = 0 and q.status in ('sent', 'approved') and q.over and q.kind = w.kind and q.phone_id is not distinct from w.phone_id
        and q.amount = w.amount and (q.order_id = p_order or q.repair_id = p_repair or q.payment_id = p_payment) returning c.id into v_undo;
    if found then
      delete from public.ledger_requests where id = v_undo;
      continue;
    end if;
    n := null;
    n.kind := w.kind; n.amount := w.amount; n.goods := w.goods; n.note := w.note; n.ref := w.ref; n.phone_id := w.phone_id;
    n.order_id := p_order; n.repair_id := p_repair; n.payment_id := p_payment;
    perform public.ask_ledger(n, p_now);
  end loop;
end $$;

-- An order that is delivered, or is not after all, and one that gets another total later.
create function public.order_to_ledger() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform public.match_ledger(new.id, null, null);
  return null;
end $$;
-- Triggers run by their names. This one comes before orders_free_ledger_phones, which lets go of the phones of a cancelled order.
create trigger orders_ask_ledger after update of status, total on public.orders for each row
  when ((new.status = 'delivered' or old.status = 'delivered') and (new.status, new.total) is distinct from (old.status, old.total)) execute function public.order_to_ledger();

create function public.repair_to_ledger() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform public.match_ledger(null, new.id, null);
  return null;
end $$;
create trigger repair_bookings_ask_ledger after update of status, quote on public.repair_bookings for each row
  when ((new.status = 'collected' or old.status = 'collected') and (new.status, new.quote) is distinct from (old.status, old.quote)) execute function public.repair_to_ledger();

create function public.payment_to_ledger() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform public.match_ledger(null, null, new.id);
  return null;
end $$;
create trigger purchase_payments_ask_ledger after insert or update of undone_at on public.purchase_payments for each row
  when (new.to_ledger) execute function public.payment_to_ledger();

/*
 * Moves pieces by hand like staff_move_stock, and asks the ledger to write the money down when p.ledger says so: money in for a sale at the counter,
 * money out for what a customer got back.
 */
create function public.staff_move_and_tell(p jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_key uuid := (p ->> 'key')::uuid;
  v_result jsonb := public.staff_move_stock(p);
  n public.ledger_requests;
begin
  if not coalesce((p ->> 'ledger')::boolean, false) or p ->> 'reason' not in ('sold', 'returned')
    or exists (select 1 from public.ledger_requests where sale_key = v_key) then
    return v_result;
  end if;
  select abs(sum(change * unit_price)), abs(coalesce(sum(change * unit_cost), 0)), left(format('%s: %s%s', case when p ->> 'reason' = 'sold' then 'Sold in the shop' else 'Given back to a customer' end,
      string_agg(format('%s x %s', abs(change), concat_ws(', ', product_name, storage, color)), ', ' order by id), case when p ->> 'by' <> '' then format(', by %s', p ->> 'by') end), 300)
    into n.amount, n.goods, n.note from public.stock_movements where key = v_key;
  if n.amount > 0 then
    n.kind := case when p ->> 'reason' = 'sold' then 'income' else 'expense' end;
    n.ref := '';
    n.sale_key := v_key;
    perform public.ask_ledger(n);
  end if;
  return v_result;
end $$;

-- ---------------------------------------------------------------- the Worker

/*
 * What has to go to the ledger now, with everything the ledger wants to know. A request that is handed out comes back later by itself, a little later
 * every time, so nothing is lost when the Worker stops halfway. "skip locked" keeps two runs from sending the same one.
 */
create function public.claim_ledger_requests(p_limit integer default 6) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  v_found jsonb;
begin
  update public.ledger_requests r set status = 'by_hand', answered_at = now(), problem = null
    from public.ledger_phones f where f.id = r.phone_id and f.gone_at is not null and r.kind = 'phoneSale' and not r.over and ((r.status = 'new' and r.tries = 0) or r.status = 'declined');
  with due as (
    select id from public.ledger_requests where status = 'new' and not over and next_try_at <= now() order by next_try_at limit p_limit for update skip locked
  ), mine as (
    update public.ledger_requests r set tries = r.tries + 1, next_try_at = now() + least(r.tries + 1, 12) * interval '5 minutes' from due where r.id = due.id returning r.*
  )
  select jsonb_agg(jsonb_build_object('id', m.id, 'kind', m.kind, 'cents', round(m.amount * 100)::bigint, 'goods', round(m.goods * 100)::bigint, 'note', m.note, 'phone_id', coalesce(m.phone_id, ''),
      'name', case when m.kind = 'phoneSale' then coalesce(f.name, '') else '' end,
      -- The ledger prints the receipt, and that has the name and the number of whoever bought the phone.
      'buyer', case when m.kind = 'phoneSale' then left(coalesce(o.customer_name, ''), 100) else '' end, 'buyer_phone', case when m.kind = 'phoneSale' then left(coalesce(o.phone, ''), 32) else '' end, 'again', m.tries > 1) order by m.created_at, m.kind desc, m.amount desc)
    into v_found from mine m left join public.ledger_phones f on f.id = m.phone_id left join public.orders o on o.id = m.order_id;
  return coalesce(v_found, '[]');
end $$;

-- What the ledger said: that it has a request, why it did not take one, or what the owner decided. p: [{id, status, problem, booked, receipt_no}].
create function public.ledger_told(p jsonb) returns void
language sql volatile set search_path = '' as $$
  update public.ledger_requests r set
    status = coalesce(x.status, r.status),
    problem = x.problem,
    sent_at = case when x.status is not null then coalesce(r.sent_at, now()) end,
    checked_at = case when x.status is not null then now() end,
    answered_at = case when x.status in ('approved', 'declined', 'voided') and x.status <> r.status then now() else r.answered_at end,
    booked = coalesce(x.booked, r.booked), receipt_no = coalesce(x.receipt_no, r.receipt_no),
    -- Another answer than the one somebody said was fine has to be looked at again.
    fine = r.fine and coalesce(x.status, r.status) = r.status and coalesce(x.booked, r.booked) is not distinct from r.booked
  from jsonb_to_recordset(p) as x (id uuid, status text, problem text, booked numeric, receipt_no integer) where r.id = x.id;
$$;

-- ---------------------------------------------------------------- the desk

-- Asks once more for something the owner declined or took out, with a number of its own.
create function public.ledger_ask_again(p_id uuid) returns void
language plpgsql volatile set search_path = '' as $$
declare
  r public.ledger_requests;
begin
  select * into r from public.ledger_requests where id = p_id and not over and status in ('declined', 'voided') for update;
  if not found then
    raise exception 'not_found';
  end if;
  if r.kind = 'phoneSale' and exists (select 1 from public.ledger_phones where id = r.phone_id and gone_at is not null) then
    raise exception 'phone_gone';
  end if;
  update public.ledger_requests set over = true where id = r.id;
  if not public.ask_ledger(r, true) then
    raise exception 'ledger_not_allowed';
  end if;
end $$;

-- Sends what the ledger does not have about an order or a repair: it was finished before the ledger let the site ask, for example. With p_there
-- somebody wrote it in the ledger by hand, so nothing is sent and both say the same from now on.
create function public.ledger_send(p_ref text, p_there boolean default false) returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_order uuid;
  v_repair uuid;
begin
  select id into v_order from public.orders where number = p_ref for update;
  if not found then
    select id into v_repair from public.repair_bookings where number = p_ref for update;
    if not found then
      raise exception 'not_found';
    end if;
  end if;
  perform public.match_ledger(v_order, v_repair, null, true);
  if p_there then
    update public.ledger_requests set status = 'by_hand', answered_at = now() where ref = p_ref and status = 'new' and tries = 0 and not over and kind = 'income';
  end if;
end $$;

/*
 * The customer got another phone of the same kind than the one that was kept for them. When the first one left the ledger already, it was sold there,
 * so now both are gone from the shelf. Otherwise one takes the place of the other.
 */
create function public.ledger_swap(p_from text, p_to text, p_by text) returns void
language plpgsql volatile set search_path = '' as $$
declare
  f public.ledger_phones;
  t public.ledger_phones;
begin
  perform public.lock_ledger();
  perform 1 from public.products where id = (select product_id from public.ledger_phones where id = p_from) for update;
  select * into f from public.ledger_phones where id = p_from for update;
  select * into t from public.ledger_phones where id = p_to for update;
  if f.order_id is null or t.id is null or t.gone_at is not null or t.order_id is not null
    or (t.product_id, t.piece_storage, t.piece_color) is distinct from (f.product_id, f.piece_storage, f.piece_color) then
    raise exception 'phone_gone';
  end if;
  update public.ledger_phones set order_id = null, taken = f.gone_at is not null
    and public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f, 'ledger', p_by)) is not null where id = f.id;
  update public.ledger_phones set order_id = f.order_id where id = t.id;
  perform public.match_ledger(f.order_id, null, null);
end $$;

-- Sales since the two are linked that the ledger never heard of, although it lets the site ask for them. At most the last 60 days.
create function public.ledger_missing() returns jsonb
language sql stable set search_path = '' as $$
  with l as (select greatest(created_at, now() - interval '60 days') as since, allowed from public.ledger_link),
  done as (
    select o.id as order_id, null::uuid as repair_id from l, public.orders o where o.status = 'delivered' and o.updated_at >= l.since
      and exists (select 1 from jsonb_array_elements(o.history) h where h ->> 'status' = 'delivered' and (h ->> 'at')::timestamptz >= l.since)
    union all
    select null, r.id from l, public.repair_bookings r where r.status = 'collected' and r.updated_at >= l.since
      and exists (select 1 from jsonb_array_elements(r.history) h where h ->> 'status' = 'collected' and (h ->> 'at')::timestamptz >= l.since)
  )
  select coalesce(jsonb_agg(jsonb_build_object('ref', w.ref, 'kind', w.kind, 'amount', w.amount, 'note', w.note, 'phone_id', w.phone_id) order by w.ref, w.kind desc), '[]')
  from done cross join l cross join lateral public.ledger_wanted(done.order_id, done.repair_id, null) w
  where w.kind = any (l.allowed) and not exists (select 1 from public.ledger_requests q where not q.over and q.kind = w.kind and q.phone_id is not distinct from w.phone_id
    and (q.order_id = done.order_id or q.repair_id = done.repair_id));
$$;

do $$
declare
  f text;
begin
  foreach f in array array['ledger_wanted(uuid, uuid, integer)', 'ask_ledger(public.ledger_requests, boolean)', 'match_ledger(uuid, uuid, integer, boolean)', 'staff_move_and_tell(jsonb)',
    'claim_ledger_requests(integer)', 'ledger_told(jsonb)', 'ledger_ask_again(uuid)', 'ledger_send(text, boolean)', 'ledger_swap(text, text, text)', 'ledger_missing()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  foreach f in array array['order_to_ledger()', 'repair_to_ledger()', 'payment_to_ledger()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
