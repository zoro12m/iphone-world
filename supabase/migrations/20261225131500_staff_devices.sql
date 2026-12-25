-- Phones and computers of the staff that hear about new work: an order, a repair, a trade-in or a question.
--
-- A browser gives out an address at its maker's push service and two keys for the text. Whoever has them can only write to that
-- one device. `session` is the number of the sign-in the alerts were turned on with (admins.session_version). A new password raises
-- it, so a phone that was lost hears nothing more from then on, until somebody signs in there again.

create table public.staff_devices (
  id bigint generated always as identity primary key,
  admin_id integer not null references public.admins (id) on delete cascade,
  session integer not null,
  endpoint text not null unique check (length(endpoint) between 10 and 1000),
  p256dh text not null check (length(p256dh) = 87),
  auth text not null check (length(auth) = 22),
  label text not null default '' check (length(label) <= 40),
  created_at timestamptz not null default now()
);
create index staff_devices_admin_idx on public.staff_devices (admin_id);

alter table public.staff_devices enable row level security;
revoke all on public.staff_devices from public, anon, authenticated;
grant select, insert, update, delete on public.staff_devices to service_role;

-- The weekly copy leaves the devices out, like the alerts themselves: a copy that is put back must not write to phones that were
-- turned off meanwhile, and each phone turns its alerts on again with one tap. Nothing else changes in this function.
create or replace function public.export_shop() returns json
language plpgsql stable set search_path = '' set statement_timeout = '60s' as $$
declare
  v_table text; v_text text; v_count bigint;
  v_tables text[] := '{}'; v_rows text[] := '{}';
begin
  for v_table in
    select c.relname from pg_catalog.pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
      and c.relname not in ('staff_login_attempts', 'notifications', 'staff_devices')
    order by c.relname
  loop
    execute format('select coalesce(json_agg(to_jsonb(t) - ''password_hash''), ''[]'')::text, count(*) from public.%I t', v_table) into v_text, v_count;
    v_tables := v_tables || (to_json(v_table)::text || ':' || v_text);
    v_rows := v_rows || (to_json(v_table)::text || ':' || v_count);
  end loop;
  return (format('{"shop":"iPhone World","format":1,"made_at":%s,"tables":{', to_json(now())) || array_to_string(v_tables, E',\n')
    || E'},\n"rows":{' || array_to_string(v_rows, ',') || '},"complete":true}')::json;
end $$;
