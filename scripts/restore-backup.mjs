#!/usr/bin/env node
/**
 * Puts a weekly copy of the shop back, into an EMPTY database.
 *   node scripts/restore-backup.mjs iphone-world-2026-12-25.json > restore.sql
 * It only writes SQL and talks to no database itself. docs/launch.md says what to do with it.
 * The SQL works as a whole or not at all: it refuses a database that already has a shop in it, and it counts every row at the end.
 */
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const stop = (why) => { console.error(why); process.exit(1); };
const [file] = process.argv.slice(2);
if (!file) stop('Say which copy: node scripts/restore-backup.mjs iphone-world-2026-12-25.json > restore.sql');
let copy;
try { copy = JSON.parse(readFileSync(file, 'utf8')); } catch (error) { stop(`${file} cannot be read as a copy: ${error.message}`); }
if (copy.shop !== 'iPhone World' || copy.format !== 1 || copy.complete !== true) stop(`${file} is not a complete copy of the shop.`);
for (const [name, rows] of Object.entries(copy.tables)) if (rows.length !== copy.rows[name]) stop(`${file} has ${rows.length} rows in ${name}, but should have ${copy.rows[name]}.`);

const tag = `$c${randomBytes(8).toString('hex')}$`;
const text = (value) => `${tag}${JSON.stringify(value)}${tag}`;
const out = (sql) => process.stdout.write(`${sql}\n`);

out(`-- The copy of ${copy.made_at}. Only for an empty database that has every file of supabase/migrations.
begin;
create temporary table shop_copy (name text not null, rows jsonb not null) on commit drop;`);
for (const [name, rows] of Object.entries(copy.tables)) {
  for (let i = 0; i < rows.length; i += 500) out(`insert into shop_copy values ('${name.replaceAll("'", "''")}', ${text(rows.slice(i, i + 500))}::jsonb);`);
}
out(`do $restore$
declare
  v_expected constant jsonb := ${text(copy.rows)}::jsonb;
  v_left text[] := array(select jsonb_object_keys(v_expected) order by 1);
  v_table text; v_keys text[]; v_unknown text; v_columns text; v_values text; v_count bigint; v_column text; v_number bigint;
begin
  foreach v_table in array v_left loop
    if to_regclass(format('public.%I', v_table)) is null then raise exception 'There is no table %. Run every file of supabase/migrations first. Nothing was changed.', v_table; end if;
    execute format('select count(*) from public.%I', v_table) into v_count;
    if v_count > 0 then raise exception 'This database already has rows in %. A copy only goes into an empty shop, so nothing was changed.', v_table; end if;
  end loop;

  while cardinality(v_left) > 0 loop
    -- A table comes after the ones it points to.
    select t into v_table from unnest(v_left) t where not exists (
      select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class o on o.oid = c.confrelid
      where c.contype = 'f' and c.conrelid = format('public.%I', t)::regclass and c.confrelid <> c.conrelid
        and o.relnamespace = 'public'::regnamespace and o.relname = any(v_left)) order by t limit 1;
    if v_table is null then raise exception 'These tables point to each other in a circle: %. Nothing was changed.', v_left; end if;
    v_left := array_remove(v_left, v_table);

    -- The stock book and the other automatic work already happened when these rows were written the first time.
    execute format('alter table public.%I disable trigger user', v_table);
    select array(select jsonb_object_keys(rows -> 0)) into v_keys from shop_copy where name = v_table limit 1;
    if found then
      select string_agg(k, ', ') into v_unknown from unnest(v_keys) k where not exists (
        select 1 from pg_catalog.pg_attribute a where a.attrelid = format('public.%I', v_table)::regclass and a.attname = k and a.attnum > 0 and not a.attisdropped);
      if v_unknown is not null then raise exception 'The table % has no %. Run every file of supabase/migrations first. Nothing was changed.', v_table, v_unknown; end if;
      -- An account of a customer lives with Supabase Auth and is not in the copy. Its orders stay, and are found by reference and phone.
      select string_agg(format('%I', a.attname), ', ' order by a.attnum),
        string_agg(case when exists (select 1 from pg_catalog.pg_constraint c where c.contype = 'f' and c.conrelid = a.attrelid and c.conkey = array[a.attnum] and c.confrelid = 'auth.users'::regclass)
          then format('(select u.id from auth.users u where u.id = r.%I)', a.attname) else format('r.%I', a.attname) end, ', ' order by a.attnum)
      into v_columns, v_values from pg_catalog.pg_attribute a
      where a.attrelid = format('public.%I', v_table)::regclass and a.attname = any(v_keys) and a.attnum > 0 and a.attgenerated = '';
      -- Nobody can sign in with this until the owner sets a new password.
      if v_table = 'admins' then v_columns := v_columns || ', password_hash'; v_values := v_values || ', extensions.crypt(gen_random_uuid()::text, extensions.gen_salt(''bf''))'; end if;
      execute format('insert into public.%1$I (%2$s) overriding system value select %3$s from shop_copy s cross join lateral jsonb_populate_recordset(null::public.%1$I, s.rows) r where s.name = %1$L', v_table, v_columns, v_values);
    end if;
    execute format('alter table public.%I enable trigger user', v_table);

    execute format('select count(*) from public.%I', v_table) into v_count;
    if v_count <> (v_expected ->> v_table)::bigint then raise exception '% has % rows and should have %. Nothing was changed.', v_table, v_count, v_expected ->> v_table; end if;
    -- The next order or product gets the next free number.
    for v_column in select a.attname from pg_catalog.pg_attribute a where a.attrelid = format('public.%I', v_table)::regclass and a.attnum > 0 and not a.attisdropped
      and pg_get_serial_sequence(format('public.%I', v_table), a.attname) is not null loop
      execute format('select max(%I) from public.%I', v_column, v_table) into v_number;
      if v_number is not null then perform setval(pg_get_serial_sequence(format('public.%I', v_table), v_column), v_number); end if;
    end loop;
  end loop;
  -- Products of a copy from before there were short codes get one now.
  update public.products set code = null where code is null;
end $restore$;
commit;
select 'The copy is back' as result, (select count(*) from public.products) as products, (select count(*) from public.orders) as orders, (select count(*) from public.admins) as staff;`);
