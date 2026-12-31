-- What changed since the desk looked last.
--
-- An open desk looks for new work every minute. Until now it was sent everything each time, and with some hundred products that is more than half a
-- megabyte, so one desk that stays open would use up a good part of the 5 GB a month Supabase sends for free. Now it asks for two short marks first.
-- "goods" is another one when a product, its stock, a barcode or a phone of the ledger changed, and "rest" when anything else did.
--
-- Postgres counts every row that is added, changed or deleted anyway, so nothing has to be written down for this and no order waits for another one.
-- But it counts a little later: often within a second, at times after ten, and then the next look of the desk brings it. What has to be there at once
-- is asked for as well: every product with its stock, and everything that customers send.
-- Left out is what the desk does not show, and "ledger_link", which is written every minute and always sent along.
create function public.desk_marks() returns jsonb
language sql stable set search_path = '' as $$
  with counted as (
    select c.relname in ('products', 'product_stock', 'product_codes', 'ledger_phones') as goods,
      pg_catalog.pg_stat_get_tuples_inserted(c.oid) + pg_catalog.pg_stat_get_tuples_updated(c.oid) + pg_catalog.pg_stat_get_tuples_deleted(c.oid) as n
    from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname not in ('ledger_link', 'site_counts', 'staff_login_attempts')
  )
  select jsonb_build_object(
    'goods', concat_ws('-', (select coalesce(sum(n), 0) from counted where goods), (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.products)),
    'rest', concat_ws('-', (select coalesce(sum(n), 0) from counted where not goods),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.orders),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.repair_bookings),
      (select concat_ws('-', count(*), extract(epoch from max(updated_at))) from public.trade_in_requests),
      (select count(*) from public.messages), (select count(*) from public.stock_alerts))
  );
$$;

revoke all on function public.desk_marks() from public, anon, authenticated;
grant execute on function public.desk_marks() to service_role;
