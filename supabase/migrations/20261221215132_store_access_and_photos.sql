-- Already applied to the iPhone-world-store project under this version number.
-- Kept here so the local history matches. The role check lets it run on a fresh project too.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'store_runtime') then
    grant usage on schema extensions to store_runtime;
  end if;
end $$;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 12582912, array['image/webp', 'image/png', 'image/jpeg', 'image/avif'])
on conflict (id) do nothing;
