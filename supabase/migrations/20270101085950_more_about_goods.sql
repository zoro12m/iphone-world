-- More about the goods: where something lies, how few of each piece are too few, what goes with it, what was looked at on a pre-owned phone, when it
-- goes up, what is still to come, every price it ever had, an offer for many at once, an archive, and what people look for that is not there.

alter table public.products
  -- What the owner puts next to it. Empty: the shop chooses by what fits.
  add column goes_with integer[] not null default '{}',
  -- Hidden until then. The job that runs every 15 minutes puts it up.
  add column shows_from timestamptz,
  -- Sold out, because it was never here: people can ask to hear about it. It ends when the first piece comes in.
  add column coming boolean not null default false,
  -- The shelf or the drawer, for whoever gets it.
  add column place text not null default '',
  -- What somebody looked at on this one, by the names of the list under Settings.
  add column checks text[] not null default '{}',
  -- How few are too few, for a size in a colour: [{"storage", "color", "low"}].
  add column lows jsonb not null default '[]',
  add column archived_at timestamptz,
  -- Since when it costs less than before, and what every size cost before the offer, so its end puts back exactly that.
  add column reduced_at timestamptz,
  add column sale_before jsonb;

-- Every price that changed: what it was, what it is now, who did it. Nobody writes here by hand.
create table public.price_book (
  id integer generated always as identity primary key,
  product_id integer not null references public.products (id) on delete cascade,
  at timestamptz not null default now(),
  by_name text,
  why text not null default 'edited' constraint price_book_why_check check (why in ('edited', 'many', 'offer', 'offer_over')),
  before jsonb not null,
  after jsonb not null
);
create index price_book_product on public.price_book (product_id, id desc);

-- What people look for: a pre-owned phone up to some price, or something the shop has, once it costs less.
create table public.wishes (
  id integer generated always as identity primary key,
  kind text not null constraint wishes_kind_check check (kind in ('used', 'price')),
  phone text not null,
  -- For a pre-owned phone. Empty: any of them.
  model text not null default '',
  storage text not null default '',
  product_id integer references public.products (id) on delete cascade,
  -- The most they want to pay, or what it cost when they asked.
  most numeric(10, 2) constraint wishes_most_check check (most >= 0),
  created_at timestamptz not null default now(),
  done_at timestamptz,
  constraint wishes_about_check check ((kind = 'price') = (product_id is not null))
);
-- Somebody who asks for the same twice stands on the list once.
create unique index wishes_once on public.wishes (kind, phone, model, storage, (coalesce(product_id, 0))) where done_at is null;
create index wishes_product on public.wishes (product_id);

do $$
declare t text;
begin
  foreach t in array array['price_book', 'wishes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

-- A price that changes writes itself down, whoever changed it and wherever.
create function public.price_changed() returns trigger
  language plpgsql set search_path = '' as $$
declare
  c jsonb := coalesce(nullif(current_setting('shop.price', true), '')::jsonb, '{}');
begin
  if tg_op = 'INSERT' then
    new.reduced_at := case when new.compare_at_price is not null then now() end;
    return new;
  end if;
  if new.compare_at_price is distinct from old.compare_at_price then
    new.reduced_at := case when new.compare_at_price is not null then now() end;
  end if;
  -- What it cost before an offer is of no use once the offer is over, or somebody typed another old price.
  if new.compare_at_price is null or (new.sale_before is not distinct from old.sale_before and new.compare_at_price is distinct from old.compare_at_price) then
    new.sale_before := null;
  end if;
  insert into public.price_book (product_id, by_name, why, before, after) values (new.id, nullif(c ->> 'by', ''), coalesce(c ->> 'why', 'edited'),
    jsonb_build_object('price', old.price, 'compare_at', old.compare_at_price, 'sizes', old.storage_prices),
    jsonb_build_object('price', new.price, 'compare_at', new.compare_at_price, 'sizes', new.storage_prices));
  return new;
end $$;
create trigger products_price_insert before insert on public.products for each row execute function public.price_changed();
create trigger products_price_update before update of price, compare_at_price, storage_prices on public.products for each row
  when (old.price is distinct from new.price or old.compare_at_price is distinct from new.compare_at_price or old.storage_prices is distinct from new.storage_prices)
  execute function public.price_changed();

-- The parts of a product that only some forms know. Whatever is left out stays as it was.
create function public.save_more(p_id integer, p jsonb) returns void
  language plpgsql set search_path = '' as $$
declare
  n public.products := jsonb_populate_record(null::public.products, p);
begin
  update public.products set goes_with = coalesce(n.goes_with, goes_with), coming = coalesce(n.coming, coming), place = coalesce(n.place, place), checks = coalesce(n.checks, checks), lows = coalesce(n.lows, lows),
    -- One that shows has no day on which it goes up, and does not lie in the archive.
    shows_from = case when active then null when p ? 'shows_from' then n.shows_from else shows_from end,
    archived_at = case when active then null else archived_at end
    where id = p_id;
end $$;

-- What was planned goes up when its time has come.
create function public.show_planned() returns integer
  language plpgsql set search_path = '' as $$
declare
  v_changed integer;
begin
  update public.products set active = true, shows_from = null, updated_at = now() where shows_from <= now() and not active and archived_at is null;
  get diagnostics v_changed = row_count;
  return v_changed;
end $$;

-- An offer: many products at once cost less until a day. Each keeps what it cost, size by size, so the end of the offer puts back exactly that.
create function public.staff_set_offer(p jsonb) returns integer
  language plpgsql set search_path = '' as $$
declare
  v_asked integer := jsonb_array_length(p -> 'changes');
  v_changed integer;
begin
  perform 1 from public.products pr where pr.id in (select (c ->> 'id')::integer from jsonb_array_elements(p -> 'changes') c) order by pr.id for update;
  perform set_config('shop.price', jsonb_build_object('why', 'offer', 'by', p ->> 'by')::text, true);
  update public.products pr set sale_before = jsonb_build_object('price', pr.price, 'sizes', pr.storage_prices), compare_at_price = pr.price, price = c.price, storage_prices = c.sizes, updated_at = now()
    from (select (x ->> 'id')::integer as id, (x ->> 'was')::numeric as was, (x ->> 'price')::numeric as price, x -> 'was_sizes' as was_sizes, x -> 'sizes' as sizes
          from jsonb_array_elements(p -> 'changes') x) c
    where pr.id = c.id and pr.price = c.was and pr.storage_prices = c.was_sizes and pr.compare_at_price is null and not pr.price_on_request and c.price > 0 and c.price < c.was;
  get diagnostics v_changed = row_count;
  perform set_config('shop.price', '', true);
  if v_changed <> v_asked then
    raise exception 'prices_changed';
  end if;
  perform public.staff_set_sale(p ->> 'title', (p ->> 'until')::date);
  return v_changed;
end $$;

-- Somebody leaves their number. Asking again changes the price they want to pay.
create function public.add_wish(p jsonb) returns void
  language plpgsql set search_path = '' as $$
declare
  v_id integer;
begin
  if p ->> 'kind' = 'price' then
    select id into v_id from public.products where slug = p ->> 'slug' and active;
    if v_id is null then
      raise exception 'not_found';
    end if;
  end if;
  insert into public.wishes as w (kind, phone, model, storage, product_id, most)
    values (p ->> 'kind', p ->> 'phone', case when v_id is null then coalesce(p ->> 'model', '') else '' end, coalesce(p ->> 'storage', ''), v_id,
      case when v_id is null then (p ->> 'most')::numeric else (select case when price_on_request then null else coalesce((storage_prices ->> (p ->> 'storage'))::numeric, price) end from public.products where id = v_id) end)
    on conflict (kind, phone, model, storage, (coalesce(product_id, 0))) where done_at is null do update set most = excluded.most, created_at = now();
end $$;


-- New pieces end "still to come", and take a product out of the archive.
create or replace function public.change_stock(p_id integer, p_storage text, p_color text, p_change integer, p_about jsonb, p_sold integer DEFAULT 0, p_cost numeric DEFAULT NULL::numeric)
 returns integer
 language plpgsql
 set search_path = ''
as $$
declare
  pr public.products;
  v_storage text;
  v_color text;
  v_left integer;
  v_cost numeric;
begin
  -- The product is the lock for all its sizes and colours. Everyone takes it first, so nobody waits in a circle.
  select * into pr from public.products where id = p_id for update;
  if not found then
    return null;
  end if;
  v_storage := public.piece_part(p_storage, pr.storage_options);
  v_color := public.piece_part(p_color, public.color_names(pr.colors));

  if p_change < 0 then
    update public.product_stock set stock = stock + p_change
      where product_id = p_id and storage = v_storage and color = v_color and stock + p_change >= 0
      returning stock, cost into v_left, v_cost;
    if not found then
      return null;
    end if;
  else
    -- Nobody said what these cost: like the others of that size, or like the product.
    v_cost := coalesce(p_cost, (select max(o.cost) from public.product_stock o where o.product_id = p_id and o.storage = v_storage and o.color = v_color),
      (select max(o.cost) from public.product_stock o where o.product_id = p_id and o.storage = v_storage), pr.cost_price);
    insert into public.product_stock as s (product_id, storage, color, stock, cost) values (p_id, v_storage, v_color, p_change, v_cost)
      on conflict (product_id, storage, color) do update set stock = s.stock + excluded.stock,
        cost = case when s.stock = 0 or s.cost is null or p_change = 0 then excluded.cost else (s.stock * s.cost + p_change * excluded.cost) / (s.stock + p_change) end
      returning s.stock into v_left;
  end if;

  perform set_config('shop.stock', jsonb_strip_nulls(p_about || jsonb_build_object('storage', v_storage, 'color', v_color, 'left', v_left, 'unit_cost', round(v_cost, 2)))::text, true);
  update public.products set stock = stock + p_change, sold_count = greatest(0, sold_count + p_sold), updated_at = now(),
    coming = coming and p_change <= 0, archived_at = case when p_change > 0 then null else archived_at end where id = p_id;
  -- Nothing later in the same transaction may borrow this reason.
  perform set_config('shop.stock', '', true);
  if p_cost is not null then
    perform public.set_product_cost(p_id, p_cost);
  end if;
  return v_left;
end $$;

-- Who changed a price stands in the price book, and the new parts are saved.
create or replace function public.staff_save_product(p_id integer, p jsonb, p_by text)
 returns integer
 language plpgsql
 set search_path = ''
as $$
declare
  was public.products;
  n public.products := jsonb_populate_record(null::public.products, p);
  it record;
  v_colors text[] := public.color_names(p -> 'colors');
  v_rows jsonb;
begin
  if p_id is null then
    insert into public.products (slug, name_en, description_en, brand, category_id, price, compare_at_price, cost_price, low_stock_threshold,
      active, featured, best_seller, preorder, price_on_request, condition, storage_options, storage_prices, colors, images, specs, compatible_models, fits_all, arrives, code)
    values (n.slug, n.name_en, n.description_en, n.brand, n.category_id, n.price, n.compare_at_price, n.cost_price, n.low_stock_threshold,
      n.active, n.featured, n.best_seller, n.preorder, n.price_on_request, n.condition, n.storage_options, n.storage_prices, n.colors, n.images, n.specs, n.compatible_models,
      coalesce(n.fits_all, false), coalesce(n.arrives, ''), n.code)
    returning id into p_id;
    for it in select * from jsonb_to_recordset(coalesce(p -> 'pieces', '[]')) as x (storage text, color text, quantity integer) where quantity > 0 loop
      if (cardinality(n.storage_options) > 0 and public.piece_part(it.storage, n.storage_options) <> all (n.storage_options))
        or (cardinality(v_colors) > 0 and public.piece_part(it.color, v_colors) <> all (v_colors)) then
        raise exception 'choose_piece';
      end if;
      perform public.change_stock(p_id, it.storage, it.color, it.quantity, jsonb_build_object('reason', 'added', 'by', p_by));
    end loop;
    perform public.save_codes(p_id, coalesce(p -> 'codes', '[]'), true);
    perform public.save_more(p_id, p);
    return p_id;
  end if;

  select * into was from public.products where id = p_id for update;
  if not found then
    raise exception 'not_found';
  end if;
  perform set_config('shop.price', jsonb_build_object('by', p_by)::text, true);
  update public.products set name_en = n.name_en, description_en = n.description_en, brand = n.brand, category_id = n.category_id, price = n.price,
    compare_at_price = n.compare_at_price, cost_price = case when p ? 'cost_price' then n.cost_price else was.cost_price end, low_stock_threshold = n.low_stock_threshold, active = n.active, featured = n.featured,
    best_seller = n.best_seller, preorder = n.preorder, price_on_request = n.price_on_request, condition = n.condition, storage_options = n.storage_options,
    storage_prices = n.storage_prices, colors = n.colors, images = n.images, specs = n.specs, compatible_models = n.compatible_models,
    fits_all = coalesce(n.fits_all, was.fits_all), arrives = coalesce(n.arrives, was.arrives), code = case when p ? 'code' then n.code else was.code end, updated_at = now()
    where id = p_id;
  perform set_config('shop.price', '', true);
  perform public.save_more(p_id, p);

  -- A cost that somebody types counts for every piece that is there.
  if p ? 'cost_price' and n.cost_price is distinct from was.cost_price then
    update public.product_stock set cost = n.cost_price where product_id = p_id;
  end if;

  if was.storage_options is distinct from n.storage_options or public.color_names(was.colors) is distinct from v_colors then
    -- The pieces follow the new list where that is certain: another name, the only size there is, or no sizes any more.
    -- All others keep the name they had. The sum stays the same, so there is nothing to write in the book.
    select jsonb_agg(x) into v_rows from (
      select public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options) as storage,
        public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) as color, sum(stock)::integer as stock,
        coalesce(sum(stock * cost) / nullif(sum(stock) filter (where cost is not null), 0), max(cost)) as cost
      from public.product_stock where product_id = p_id group by 1, 2) x;
    update public.product_stock set stock = 0 where product_id = p_id;
    insert into public.product_stock (product_id, storage, color, stock, cost)
      select p_id, x.storage, x.color, x.stock, x.cost from jsonb_to_recordset(coalesce(v_rows, '[]')) as x (storage text, color text, stock integer, cost numeric)
      on conflict (product_id, storage, color) do update set stock = excluded.stock, cost = excluded.cost;
    -- Whoever waits for one of them goes along with the new name.
    update public.stock_alerts set storage = coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), color = coalesce(p -> 'renamed' -> 'colors' ->> color, color)
      where product_id = p_id and not notified;
    -- And so do the phones from the ledger that lie there.
    update public.ledger_phones set piece_storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> piece_storage, piece_storage), n.storage_options),
      piece_color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> piece_color, piece_color), v_colors) where product_id = p_id;
    -- And the purchases they came with, so one can still be undone.
    update public.purchase_lines set storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options),
      color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) where product_id = p_id;
    update public.product_codes set storage = public.piece_part(coalesce(p -> 'renamed' -> 'sizes' ->> storage, storage), n.storage_options),
      color = public.piece_part(coalesce(p -> 'renamed' -> 'colors' ->> color, color), v_colors) where product_id = p_id;
  end if;
  -- Left out by a form that did not change them.
  if p ? 'codes' then
    perform public.save_codes(p_id, p -> 'codes', true);
  end if;
  return p_id;
end $$;

-- The end of a sale: what an offer remembered goes back exactly, size by size.
create or replace function public.end_sale(p_now boolean DEFAULT false)
 returns integer
 language plpgsql
 set search_path = ''
as $$
declare
  v_ends timestamptz;
  v_changed integer;
begin
  select (value #>> '{}')::timestamptz into v_ends from public.settings where key = 'saleEnds' for update;
  if not p_now and (v_ends is null or v_ends > now()) then
    return 0;
  end if;
  delete from public.settings where key in ('saleTitle', 'saleEnds');
  perform set_config('shop.price', '{"why": "offer_over"}', true);
  -- What the offer remembered goes back. Without it, a size that costs less than the old price was shown as reduced, so it goes back to the old price, and the others stay.
  update public.products set
    storage_prices = coalesce((
      select jsonb_object_agg(s.key, case when jsonb_typeof(sale_before -> 'sizes' -> s.key) = 'number' then sale_before -> 'sizes' -> s.key when (s.value #>> '{}')::numeric < compare_at_price then to_jsonb(compare_at_price) else s.value end)
      from jsonb_each(storage_prices) s where jsonb_typeof(s.value) = 'number'), '{}'),
    price = compare_at_price, compare_at_price = null, updated_at = now()
    where compare_at_price > price and not price_on_request;
  get diagnostics v_changed = row_count;
  perform set_config('shop.price', '', true);
  return v_changed;
end $$;

drop function public.staff_set_prices(jsonb);
create or replace function public.staff_set_prices(p_changes jsonb, p_by text default null)
 returns integer
 language plpgsql
 set search_path = ''
as $$
declare
  v_asked integer := jsonb_array_length(p_changes);
  v_changed integer;
begin
  -- Always in the same order, so two people who do this at once wait for each other instead of blocking each other.
  perform 1 from public.products p where p.id in (select (c ->> 'id')::integer from jsonb_array_elements(p_changes) c) order by p.id for update;
  perform set_config('shop.price', jsonb_build_object('why', case when v_asked > 1 then 'many' else 'edited' end, 'by', p_by)::text, true);
  update public.products p set price = c.price, storage_prices = c.sizes, updated_at = now()
    from (select (x ->> 'id')::integer as id, (x ->> 'was')::numeric as was, (x ->> 'price')::numeric as price, x -> 'was_sizes' as was_sizes, x -> 'sizes' as sizes
          from jsonb_array_elements(p_changes) x) c
    where p.id = c.id and p.price = c.was and p.storage_prices = c.was_sizes and p.compare_at_price is null and not p.price_on_request and c.price >= 0;
  get diagnostics v_changed = row_count;
  perform set_config('shop.price', '', true);
  if v_changed <> v_asked then
    raise exception 'prices_changed';
  end if;
  return v_changed;
end $$;

-- And what each supplier asked for it the last time.
create or replace function public.staff_buying(p_words text DEFAULT ''::text)
 returns jsonb
 language sql
 stable
 set search_path = ''
as $$
  with words as (select '%' || replace(replace(replace(lower(btrim(coalesce(p_words, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%' as w, btrim(coalesce(p_words, '')) <> '' as asked),
  found as (
    select b.* from public.purchases b left join public.suppliers s on s.id = b.supplier_id, words
    where (not words.asked and (b.owed > 0 or b.id in (select id from public.purchases order by day desc, id desc limit 60)))
      or (words.asked and (lower(b.number) like words.w or lower(s.name) like words.w or lower(b.note) like words.w
        or exists (select 1 from public.purchase_lines l where l.purchase_id = b.id and lower(concat_ws(' ', l.name, l.storage, l.color, array_to_string(l.imeis, ' '))) like words.w)))
    order by b.day desc, b.id desc limit 200
  )
  select jsonb_build_object(
    'purchases', (select coalesce(jsonb_agg(jsonb_build_object('number', b.number, 'supplier_id', b.supplier_id, 'supplier', s.name, 'phone', s.phone, 'day', b.day, 'total', b.total, 'paid', b.paid, 'owed', b.owed,
        'pay_by', b.pay_by, 'note', b.note, 'by_name', b.by_name, 'undone_at', b.undone_at,
        'lines', (select coalesce(jsonb_agg(jsonb_build_object('product_id', l.product_id, 'name', l.name, 'storage', l.storage, 'color', l.color, 'quantity', l.quantity, 'unit_cost', l.unit_cost, 'imeis', l.imeis) order by l.id), '[]')
          from public.purchase_lines l where l.purchase_id = b.id),
        'payments', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'amount', m.amount, 'day', m.day, 'note', m.note, 'by_name', m.by_name, 'undone_at', m.undone_at) order by m.day, m.id), '[]')
          from public.purchase_payments m where m.purchase_id = b.id)) order by b.day desc, b.id desc), '[]')
      from found b left join public.suppliers s on s.id = b.supplier_id),
    'suppliers', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'phone', s.phone, 'note', s.note, 'purchases', x.n, 'bought', x.bought, 'owed', x.owed, 'last', x.last) order by x.owed desc, lower(s.name)), '[]')
      from public.suppliers s cross join lateral (select count(*)::integer as n, coalesce(sum(total), 0) as bought, coalesce(sum(owed), 0) as owed, max(day) as last
        from public.purchases where supplier_id = s.id and undone_at is null) x),
    'month', (select coalesce(sum(total), 0) from public.purchases where undone_at is null and day > public.shop_day() - 30),
    'owed', (select coalesce(sum(owed), 0) from public.purchases where owed > 0),
    'costs', (select coalesce(jsonb_agg(jsonb_build_object('product_id', x.product_id, 'storage', x.storage, 'supplier', x.name, 'cost', x.unit_cost, 'day', x.day) order by x.unit_cost), '[]') from (
      select distinct on (l.product_id, l.storage, b.supplier_id) l.product_id, l.storage, s.name, l.unit_cost, b.day
      from public.purchase_lines l join public.purchases b on b.id = l.purchase_id join public.suppliers s on s.id = b.supplier_id
      where b.undone_at is null and l.product_id is not null and b.day > public.shop_day() - 365
      order by l.product_id, l.storage, b.supplier_id, b.day desc, l.id desc) x)
  );
$$;

-- Many prices and counts typed in one list: all of it, or nothing. A count goes through the stock book like any other, with a key of its own.
create function public.staff_save_list(p jsonb) returns jsonb
  language plpgsql set search_path = '' as $$
declare
  it jsonb;
  v_prices integer := 0;
  v_counts integer := 0;
begin
  -- Every product first, always in the same order, so nobody waits in a circle.
  perform 1 from public.products pr where pr.id in (
    select (c ->> 'id')::integer from jsonb_array_elements(coalesce(p -> 'prices', '[]')) c union select (c ->> 'product_id')::integer from jsonb_array_elements(coalesce(p -> 'counts', '[]')) c
  ) order by pr.id for update;
  if jsonb_array_length(coalesce(p -> 'prices', '[]')) > 0 then
    v_prices := public.staff_set_prices(p -> 'prices', p ->> 'by');
  end if;
  for it in select value from jsonb_array_elements(coalesce(p -> 'counts', '[]')) loop
    perform public.staff_move_stock(it || jsonb_build_object('reason', 'counted', 'by', p ->> 'by', 'note', p ->> 'note'));
    v_counts := v_counts + 1;
  end loop;
  return jsonb_build_object('prices', v_prices, 'counts', v_counts);
end $$;

do $$
declare f text;
begin
  foreach f in array array['staff_save_list(jsonb)', 'price_changed()', 'save_more(integer, jsonb)', 'show_planned()', 'staff_set_offer(jsonb)', 'add_wish(jsonb)', 'staff_set_prices(jsonb, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
