-- A sale with a last day. The home page counts down to it, and when it is over the old prices come back,
-- so the countdown is always true. The sale is every product that has an old price.
-- Only adds two functions. Nothing changes until staff start a sale.

-- Starts a sale, or changes its name and last day. Without a day it takes the timer away and leaves the prices alone.
create or replace function public.staff_set_sale(p_title text, p_until date) returns void
language plpgsql volatile set search_path = '' as $$
declare
  v_ends timestamptz := (p_until + 1)::timestamp at time zone 'Asia/Beirut' - interval '1 second';
begin
  if p_until is null then
    delete from public.settings where key in ('saleTitle', 'saleEnds');
    return;
  end if;
  if v_ends <= now() then
    raise exception 'sale_day_past';
  end if;
  insert into public.settings (key, value, updated_at) values
    ('saleTitle', to_jsonb(coalesce(trim(p_title), '')), now()), ('saleEnds', to_jsonb(v_ends), now())
    on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
end $$;

-- Puts the old prices back and returns how many products changed. Without `p_now` it does that only for a sale whose
-- last day is over. Safe to call again and again: the first caller takes the row away, and the others find nothing to do.
create or replace function public.end_sale(p_now boolean default false) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  v_ends timestamptz;
  v_changed integer;
begin
  select (value #>> '{}')::timestamptz into v_ends from public.settings where key = 'saleEnds' for update;
  if not p_now and (v_ends is null or v_ends > now()) then
    return 0;
  end if;
  delete from public.settings where key in ('saleTitle', 'saleEnds');
  -- A size that costs less than the old price was shown as reduced, so it goes back to the old price. The others stay.
  update public.products set
    storage_prices = coalesce((
      select jsonb_object_agg(s.key, case when (s.value #>> '{}')::numeric < compare_at_price then to_jsonb(compare_at_price) else s.value end)
      from jsonb_each(storage_prices) s where jsonb_typeof(s.value) = 'number'), '{}'),
    price = compare_at_price, compare_at_price = null, updated_at = now()
    where compare_at_price > price and not price_on_request;
  get diagnostics v_changed = row_count;
  return v_changed;
end $$;

do $$
declare f text;
begin
  foreach f in array array['staff_set_sale(text, date)', 'end_sale(boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
