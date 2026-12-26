-- Finding goods quickly: every product has a short code, like AP2 for the AirPods Pro 2, and knows the barcodes on its boxes.
--
-- The short code is made from the name, and staff can type another one. A barcode belongs to one product, and where that has sizes and colours to
-- one of those: the maker prints another one on each. Both are for the staff desk only. The shop never shows them.

-- ------------------------------------------------------------------ short codes

alter table public.products add column code text;

-- The first letter of every word, and its numbers: "iPhone 17 Pro Max" is I17PM, "20W charger" is 20WC. Small words say nothing.
create function public.short_code(p_name text) returns text
language sql immutable set search_path = '' as $$
  with words as (
    select w, i, w = any (array['A', 'AN', 'AND', 'FOR', 'IN', 'OF', 'ON', 'THE', 'TO', 'WITH']) as small
    from regexp_split_to_table(upper(coalesce(p_name, '')), '[^A-Z0-9]+') with ordinality t (w, i) where w <> ''),
  made as (
    select string_agg(case when w ~ '^[0-9]' then left(w, 4) else left(w, 1) || coalesce(substring(w from '[0-9]+'), '') end, '' order by i) filter (where not small) as code,
      left(string_agg(w, '' order by i), 3) as start
    from words)
  select case when code ~ '[A-Z]' and length(code) > 1 then left(code, 8) when start ~ '[A-Z]' and length(start) > 1 then start else 'P' || coalesce(left(code, 7), '1') end from made;
$$;

create function public.set_short_code() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_start text;
  n integer := 1;
begin
  -- Two products never get the same code, also when they are saved in the same moment.
  perform pg_advisory_xact_lock(hashtextextended('short codes', 0));
  new.code := nullif(upper(regexp_replace(coalesce(new.code, ''), '\s+', '', 'g')), '');
  if new.code is not null then
    if exists (select 1 from public.products where code = new.code and id is distinct from new.id) then
      raise exception 'code_taken';
    end if;
    return new;
  end if;
  v_start := public.short_code(new.name_en);
  new.code := v_start;
  while exists (select 1 from public.products where code = new.code and id is distinct from new.id) loop
    n := n + 1;
    new.code := v_start || '-' || n;
  end loop;
  return new;
end $$;

create trigger products_short_code before insert or update of code on public.products
  for each row execute function public.set_short_code();

-- Those that are there already get one now, one after the other.
do $$
declare
  v_id integer;
begin
  for v_id in select id from public.products order by sort_order, id loop
    update public.products set code = null where id = v_id;
  end loop;
end $$;

-- Not "not null": a copy of the shop from before this has no codes, and scripts/restore-backup.mjs makes them afterwards.
alter table public.products
  add constraint products_code_form check (code ~ '^[A-Z0-9][A-Z0-9-]{1,11}$' and code ~ '[A-Z]');
create unique index products_code_key on public.products (code);

-- ------------------------------------------------------------------ barcodes

create table public.product_codes (
  -- What a scanner reads, the way src/lib/codes.ts writes it.
  code text primary key check (length(code) between 4 and 200 and code ~ '^[!-~]([ -~]*[!-~])$'),
  product_id integer not null references public.products (id) on delete cascade,
  -- Empty where the product has no sizes or colours, or nobody said which one it is.
  storage text not null default '',
  color text not null default '',
  created_at timestamptz not null default now()
);
create index product_codes_product on public.product_codes (product_id);
alter table public.product_codes enable row level security;
revoke all on public.product_codes from anon, authenticated;
grant select, insert, update, delete on public.product_codes to service_role;

-- Writes down barcodes of a product. `p_all` is for the form of the product, which knows all of them: those it does not name are taken off.
create function public.save_codes(p_id integer, p_codes jsonb, p_all boolean) returns void
language plpgsql volatile set search_path = '' as $$
declare
  pr public.products;
  c record;
begin
  select * into pr from public.products where id = p_id for update;
  if not found then
    raise exception 'not_found';
  end if;
  if p_all then
    delete from public.product_codes where product_id = p_id and code not in (select x ->> 'code' from jsonb_array_elements(p_codes) x);
  end if;
  for c in select * from jsonb_to_recordset(p_codes) as x (code text, storage text, color text) loop
    insert into public.product_codes (code, product_id, storage, color)
      values (c.code, p_id, public.piece_part(c.storage, pr.storage_options), public.piece_part(c.color, public.color_names(pr.colors)))
      on conflict (code) do update set storage = excluded.storage, color = excluded.color where public.product_codes.product_id = p_id;
    -- Nothing was written, so the barcode is on another product.
    if not found then
      raise exception 'barcode_taken';
    end if;
  end loop;
end $$;

do $$
declare
  f text;
begin
  foreach f in array array['short_code(text)', 'save_codes(integer, jsonb, boolean)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  revoke all on function public.set_short_code() from public, anon, authenticated;
end $$;
