-- An offer for a phone can have a last day. The customer sees it, and a yes after that day asks the shop first.
-- A question says what it is about, so the one who knows the answer finds it.
-- The state a phone was in when it came for a repair, for its paper. And customers are found by what they bought.

alter table public.trade_in_requests add column offer_until date;
alter table public.messages add column topic text not null default '' constraint messages_topic_check check (char_length(topic) <= 40);
alter table public.repair_bookings add column came_in text not null default '' constraint repair_bookings_came_in_check check (char_length(came_in) <= 500);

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
      'estimate_low', t.estimate_low, 'estimate_high', t.estimate_high, 'offer', t.offer, 'offer_until', t.offer_until, 'wanted', t.wanted)
    from public.trade_in_requests t, asked a where t.number = a.number and (public.normalize_phone(t.phone) = a.phone or t.link_key = a.key)
  ) s limit 1;
$$;

create or replace function public.my_data(p_user uuid)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  select jsonb_build_object(
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('number', o.number, 'made_at', o.created_at, 'status', o.status, 'name', o.customer_name, 'phone', o.phone, 'email', o.email, 'town', o.city, 'address', o.address, 'notes', o.notes,
        'more', o.facts, 'subtotal', o.subtotal, 'discount', o.discount, 'delivery', o.delivery_fee, 'total', o.total, 'paid_with', o.pay_how, 'what_you_said', o.rating_said,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.name, 'storage', i.storage, 'color', i.color, 'quantity', i.quantity, 'price', i.unit_price) order by i.id), '[]') from public.order_items i where i.order_id = o.id)) order by o.created_at), '[]')
      from public.orders o where o.user_id = p_user),
    'repairs', (select coalesce(jsonb_agg(jsonb_build_object('number', r.number, 'made_at', r.created_at, 'status', r.status, 'name', r.customer_name, 'phone', r.phone, 'model', r.model, 'services', r.services, 'details', r.details, 'state_when_it_came', r.came_in,
        'visit', r.preferred_date, 'price', r.quote, 'what_you_said', r.rating_said) order by r.created_at), '[]') from public.repair_bookings r where r.user_id = p_user),
    'trade_ins', (select coalesce(jsonb_agg(jsonb_build_object('number', t.number, 'made_at', t.created_at, 'status', t.status, 'name', t.customer_name, 'phone', t.phone, 'model', t.model, 'storage', t.storage, 'condition', t.condition,
        'battery', t.battery, 'offer', t.offer, 'offer_until', t.offer_until) order by t.created_at), '[]') from public.trade_in_requests t where t.user_id = p_user)
  );
$$;

create or replace function public.customer_answer(p_number text, p_phone text, p_key text, p_answer text, p_amount numeric DEFAULT NULL::numeric)
 returns jsonb
 language plpgsql
 set search_path = ''
as $$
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
      where number = v_number and ((p_answer = 'cancel' and status = 'requested') or (p_answer <> 'cancel' and status = 'offered' and offer = p_amount
          -- After its last day the shop says first whether the offer still stands. Saying no is always possible.
          and (p_answer = 'no' or offer_until is null or offer_until >= (now() at time zone 'Asia/Beirut')::date)));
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

create or replace function public.erase_rows(p_orders uuid[], p_repairs uuid[], p_trades uuid[])
 returns void
 language plpgsql
 set search_path = ''
as $$
begin
  delete from public.notifications where ref in (select number from public.orders where id = any (p_orders) union all select number from public.repair_bookings where id = any (p_repairs)
    union all select number from public.trade_in_requests where id = any (p_trades));
  update public.orders set customer_name = 'Erased', phone = '', email = null, address = '', notes = null, admin_note = null, facts = '{}', user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12),
    rating_said = '', rating_name = '', remind_at = null, remind_text = '', courier_url = '', cancel_reason = '' where id = any (p_orders);
  update public.order_items set note = '' where order_id = any (p_orders) and note <> '';
  update public.repair_bookings set customer_name = 'Erased', phone = '', details = null, came_in = '', admin_note = null, user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12),
    rating_said = '', rating_name = '', remind_at = null, remind_text = '' where id = any (p_repairs);
  update public.trade_in_requests set customer_name = 'Erased', phone = '', admin_note = null, user_id = null, link_key = left(replace(gen_random_uuid()::text, '-', ''), 12), remind_at = null, remind_text = '' where id = any (p_trades);
end $$;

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
      (status = 'cancelled')::integer as lost, coalesce((facts ->> 'offers')::boolean, false) as offers,
      case when p_words <> '' and status <> 'cancelled' then (select string_agg(i.name, ' ') from public.order_items i where i.order_id = orders.id) end as what from public.orders
    union all
    select customer_name, phone, null, created_at, case when status = 'collected' then coalesce(quote, 0) else 0 end, 0, 1, 0, 0, 0, null, model from public.repair_bookings where status <> 'cancelled'
    union all
    select customer_name, phone, null, created_at, 0, 0, 0, 1, 0, 0, null, model from public.trade_in_requests where status <> 'cancelled'
  )
  select coalesce(jsonb_agg(to_jsonb(c) - 'key' || jsonb_build_object('note', coalesce(n.note, ''), 'tags', coalesce(to_jsonb(n.tags), '[]')) order by c.last desc), '[]') from (
    select public.normalize_phone(phone) as key, (array_agg(name order by created_at desc))[1] as name, (array_agg(phone order by created_at desc))[1] as phone,
      (array_agg(city order by created_at desc) filter (where city <> ''))[1] as city,
      sum(orders)::integer as orders, sum(repairs)::integer as repairs, sum(trades)::integer as trades, sum(spent) as spent, max(created_at) as last, sum(lost)::integer as lost,
      -- What they said the last time they ordered.
      coalesce((array_agg(offers order by created_at desc) filter (where offers is not null))[1], false) as offers,
      (select least(sum(filled), places)::integer from rules) as card
    from seen where public.normalize_phone(phone) <> '' group by public.normalize_phone(phone)
    having coalesce(p_words, '') = '' or bool_or(strpos(lower(concat_ws(' ', name, city, what)), lower(p_words)) > 0)
      or (length(public.normalize_phone(p_words)) > 2 and strpos(public.normalize_phone(max(phone)), public.normalize_phone(p_words)) > 0)
      or exists (select 1 from public.customer_notes cn where cn.phone_key = public.normalize_phone(max(seen.phone)) and strpos(lower(concat_ws(' ', cn.note, array_to_string(cn.tags, ' '))), lower(p_words)) > 0)
    order by max(created_at) desc limit 300) c left join public.customer_notes n on n.phone_key = c.key;
$$;
