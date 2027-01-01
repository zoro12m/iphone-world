-- 5,000 made-up products and 50,000 made-up orders, to see what gets slow before a real shop gets there. Only for the database on this machine: `npm run db reset` takes them out again.
-- psql -h 127.0.0.1 -p 54422 -U postgres -v ON_ERROR_STOP=1 -f tests/big/many.sql, then node tests/big/many.mjs while the site runs.
set session_replication_role = replica;
insert into public.products (slug, name_en, brand, category_id, price, cost_price, stock, active, condition, storage_options, colors, images, description_en, code, created_at)
select 'much-'||n, (array['Case','Cable','Charger','Glass','iPhone 15 cover','Earbuds','Stand','Power bank'])[1+n%8]||' '||(array['Silk','Aura','Nova','Prime','Flex'])[1+n%5]||' '||n, (array['Apple','Anker','Ugreen','Green','Samsung'])[1+n%5],
 (select id from public.categories order by id offset 2 limit 1), 5+n%200, 3+n%100, n%9, true, 'new', '{}', '[]', '[{"url":"/photos/tile-repair-500.webp","color":null}]', 'A made-up thing with number '||n||' that is only there to see what happens with many of them.', 'M'||n, now() - (n||' minutes')::interval from generate_series(1,5000) n;
insert into public.product_stock (product_id, storage, color, stock, cost) select id, '', '', stock, cost_price from public.products where slug like 'much-%';
insert into public.orders (number, customer_name, phone, city, address, subtotal, total, status, payment_method, history, seen_by_admin, created_at, updated_at, delivered_at, idempotency_key, source, pay_how)
select 'IW-M'||lpad(to_hex(n),5,'0'), 'Customer '||(n%20000), '70'||lpad((n%20000)::text,6,'0'), 'Tripoli', 'Street 1', 40, 40, case when n%50=0 then 'cancelled' else 'delivered' end, 'cod', '[]', true, now()-(n*10||' minutes')::interval, now()-(n*10||' minutes')::interval, now()-(n*10||' minutes')::interval, gen_random_uuid(), 'website', 'cash' from generate_series(1,50000) n;
insert into public.order_items (order_id, product_id, name, unit_price, unit_cost, quantity) select o.id, p.id, p.name_en, 20, 10, 2 from (select id, row_number() over () as n from public.orders where number like 'IW-M%') o join (select id, name_en, row_number() over () as n from public.products where slug like 'much-%') p on p.n = 1+o.n%5000;
set session_replication_role = default;
analyze;
