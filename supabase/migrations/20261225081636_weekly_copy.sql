-- Everything the shop knows in one piece, for the weekly copy that is kept outside this database.
--
-- "stable" makes the whole function see one moment, so an order that comes in meanwhile is either complete in the copy or not in it.
-- New tables come along by themselves. Three things stay out:
--   staff_login_attempts, which only counts wrong passwords for 15 minutes
--   notifications, because alerts that were sent already must not go out again when a copy is put back
--   admins.password_hash, so a copy that gets into the wrong hands opens nothing
-- The end of the text says how many rows each table has and that the copy is complete. A copy without that end is not kept.

create function public.export_shop() returns json
language plpgsql stable set search_path = '' set statement_timeout = '60s' as $$
declare
  v_table text; v_text text; v_count bigint;
  v_tables text[] := '{}'; v_rows text[] := '{}';
begin
  for v_table in
    select c.relname from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
      and c.relname not in ('staff_login_attempts', 'notifications')
    order by c.relname
  loop
    execute format('select coalesce(json_agg(to_jsonb(t) - ''password_hash''), ''[]'')::text, count(*) from public.%I t', v_table) into v_text, v_count;
    v_tables := v_tables || (to_json(v_table)::text || ':' || v_text);
    v_rows := v_rows || (to_json(v_table)::text || ':' || v_count);
  end loop;
  return (format('{"shop":"iPhone World","format":1,"made_at":%s,"tables":{', to_json(now())) || array_to_string(v_tables, E',\n')
    || E'},\n"rows":{' || array_to_string(v_rows, ',') || '},"complete":true}')::json;
end $$;

revoke all on function public.export_shop() from public, anon, authenticated;
grant execute on function public.export_shop() to service_role;
