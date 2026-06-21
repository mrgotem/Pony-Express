-- Pony Express schema
-- Single source of truth: cattle feed delivery MVP

create extension if not exists pgcrypto;

-- =========================================================
-- Reference enums
-- =========================================================
do $$ begin
  create type order_status as enum (
    'placed', 'assigned', 'picked_up', 'delivered', 'cancelled', 'refused'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type assignment_status as enum (
    'offered', 'accepted', 'declined', 'picked_up', 'delivered', 'expired'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type truck_type as enum ('pickup', 'flatbed', 'gooseneck', 'dump');
exception when duplicate_object then null; end $$;

do $$ begin
  create type delivery_event_type as enum (
    'placed', 'assigned', 'pickup', 'delivered', 'issue', 'cancelled'
  );
exception when duplicate_object then null; end $$;

-- =========================================================
-- Tables
-- =========================================================

create table if not exists stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  phone text not null,
  hours_json jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  name text not null,
  brand text,
  size_lbs integer not null,
  price_cents integer not null check (price_cents >= 0),
  image_url text,
  category text,
  sku text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_products_store on products(store_id);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  phone text not null unique,
  email text,
  default_address text,
  ranch_name text,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete restrict,
  store_id uuid not null references stores(id) on delete restrict,
  status order_status not null default 'placed',
  delivery_address text not null,
  delivery_lat double precision,
  delivery_lng double precision,
  distance_miles double precision,
  window_start timestamptz not null,
  window_end timestamptz not null,
  weight_lbs integer not null default 0,
  truck_size truck_type not null default 'pickup',
  subtotal_cents integer not null default 0,
  delivery_fee_cents integer not null default 0,
  tip_cents integer not null default 0,
  total_cents integer not null default 0,
  payment_intent_id text,
  checkout_session_id text,
  special_instructions text,
  has_forklift_on_site boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_customer on orders(customer_id);
create index if not exists idx_orders_window on orders(window_start);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  qty integer not null check (qty > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  name_snapshot text not null,
  size_lbs_snapshot integer not null
);
create index if not exists idx_order_items_order on order_items(order_id);

create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  truck_type truck_type not null default 'pickup',
  capacity_lbs integer not null default 1500,
  insurance_expires date,
  active boolean not null default true,
  last_offered_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  driver_id uuid not null references drivers(id) on delete restrict,
  offer_token text not null unique,
  status assignment_status not null default 'offered',
  payout_cents integer not null default 0,
  offered_at timestamptz not null default now(),
  accepted_at timestamptz,
  picked_up_at timestamptz,
  delivered_at timestamptz,
  pod_photo_url text
);
create index if not exists idx_assignments_order on assignments(order_id);
create index if not exists idx_assignments_driver on assignments(driver_id);
create index if not exists idx_assignments_token on assignments(offer_token);

create table if not exists delivery_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  event_type delivery_event_type not null,
  photo_url text,
  lat double precision,
  lng double precision,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_events_order on delivery_events(order_id);

-- =========================================================
-- updated_at trigger for orders
-- =========================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_orders_updated on orders;
create trigger trg_orders_updated
  before update on orders
  for each row execute function set_updated_at();
