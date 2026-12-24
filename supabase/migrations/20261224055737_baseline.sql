-- The starting tables of the shop, the same as in the old shop's database, so products can be moved between them.

create table if not exists public.admins (
  id serial primary key,
  email text not null,
  name text not null default '',
  password_hash text not null,
  role text not null default 'owner',
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  constraint admins_email_unique unique (email)
);

create table if not exists public.categories (
  id serial primary key,
  slug text not null,
  name_en text not null,
  name_ar text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  image text,
  parent_id integer,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists categories_slug_idx on public.categories (slug);

create table if not exists public.products (
  id serial primary key,
  slug text not null,
  name_en text not null,
  name_ar text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  brand text not null default '',
  category_id integer constraint products_category_id_categories_id_fk references public.categories (id) on delete set null,
  price numeric(10, 2) not null,
  compare_at_price numeric(10, 2),
  cost_price numeric(10, 2),
  sku text not null default '',
  stock integer not null default 0,
  low_stock_threshold integer not null default 3,
  featured boolean not null default false,
  best_seller boolean not null default false,
  preorder boolean not null default false,
  price_on_request boolean not null default false,
  active boolean not null default true,
  condition text not null default 'new',
  compatible_models text[] not null default '{}',
  storage_options text[] not null default '{}',
  colors jsonb not null default '[]',
  images jsonb not null default '[]',
  specs jsonb not null default '[]',
  video_url text,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  views integer not null default 0,
  sold_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists products_slug_idx on public.products (slug);
create index if not exists products_active_idx on public.products (active);
create index if not exists products_category_idx on public.products (category_id);

create table if not exists public.delivery_zones (
  id serial primary key,
  name_en text not null,
  name_ar text not null default '',
  fee numeric(10, 2) not null default 0,
  eta_en text not null default '',
  eta_ar text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true
);

create table if not exists public.promo_codes (
  id serial primary key,
  code text not null,
  type text not null default 'percent',
  value numeric(10, 2) not null,
  min_subtotal numeric(10, 2) not null default 0,
  max_uses integer,
  used_count integer not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists promo_codes_code_idx on public.promo_codes (code);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  customer_name text not null,
  phone text not null,
  email text,
  zone_id integer,
  city text not null,
  address text not null,
  notes text,
  subtotal numeric(10, 2) not null,
  discount numeric(10, 2) not null default 0,
  delivery_fee numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  promo_code text,
  status text not null default 'pending',
  payment_method text not null default 'cod',
  locale text not null default 'ar',
  has_preorder boolean not null default false,
  has_price_on_request boolean not null default false,
  admin_note text,
  history jsonb not null default '[]',
  seen_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists orders_number_idx on public.orders (number);
create index if not exists orders_created_idx on public.orders (created_at);
create index if not exists orders_phone_idx on public.orders (phone);

create table if not exists public.order_items (
  id serial primary key,
  order_id uuid not null constraint order_items_order_id_orders_id_fk references public.orders (id) on delete cascade,
  product_id integer constraint order_items_product_id_products_id_fk references public.products (id) on delete set null,
  name text not null,
  image text,
  unit_price numeric(10, 2) not null,
  unit_cost numeric(10, 2),
  quantity integer not null,
  model text,
  color text,
  storage text,
  preorder boolean not null default false,
  price_on_request boolean not null default false
);
create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.messages (
  id serial primary key,
  name text not null,
  phone text,
  email text,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.stock_alerts (
  id serial primary key,
  product_id integer not null constraint stock_alerts_product_id_products_id_fk references public.products (id) on delete cascade,
  phone text not null,
  model text,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.banners (
  id serial primary key,
  title_en text not null,
  title_ar text not null default '',
  subtitle_en text not null default '',
  subtitle_ar text not null default '',
  cta_en text not null default '',
  cta_ar text not null default '',
  link text not null default '',
  image text,
  active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.testimonials (
  id serial primary key,
  name text not null,
  body text not null,
  rating integer not null default 5,
  active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Closed from the first moment. A new Supabase project gives visitors rights to every new table until the next migration
-- takes them away. The Worker's secret key is not held back by row level security.
do $$
declare t text;
begin
  foreach t in array array['admins', 'categories', 'products', 'delivery_zones', 'promo_codes', 'orders', 'order_items',
    'messages', 'stock_alerts', 'banners', 'testimonials', 'settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;
grant usage on all sequences in schema public to service_role;
