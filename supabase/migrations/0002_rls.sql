-- Row Level Security policies
-- Catalog (stores, products) is publicly readable.
-- Customers can read their own customer row + their own orders/items/events.
-- Admin/service work goes through the service_role key which bypasses RLS.

alter table stores enable row level security;
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table drivers enable row level security;
alter table assignments enable row level security;
alter table delivery_events enable row level security;

-- Public catalog reads
drop policy if exists "stores: public read" on stores;
create policy "stores: public read" on stores
  for select using (active = true);

drop policy if exists "products: public read" on products;
create policy "products: public read" on products
  for select using (active = true);

-- Customers can read their own customer row
drop policy if exists "customers: self read" on customers;
create policy "customers: self read" on customers
  for select using (auth.uid() = user_id);

drop policy if exists "customers: self update" on customers;
create policy "customers: self update" on customers
  for update using (auth.uid() = user_id);

-- Orders: a customer can read their own
drop policy if exists "orders: self read" on orders;
create policy "orders: self read" on orders
  for select using (
    customer_id in (select id from customers where user_id = auth.uid())
  );

drop policy if exists "order_items: self read" on order_items;
create policy "order_items: self read" on order_items
  for select using (
    order_id in (
      select o.id from orders o
      join customers c on c.id = o.customer_id
      where c.user_id = auth.uid()
    )
  );

drop policy if exists "delivery_events: self read" on delivery_events;
create policy "delivery_events: self read" on delivery_events
  for select using (
    order_id in (
      select o.id from orders o
      join customers c on c.id = o.customer_id
      where c.user_id = auth.uid()
    )
  );

-- Drivers/assignments are not readable by end-users via RLS.
-- Driver flows use the tokenized public job endpoint (server-side, service_role).
-- Admin dashboard uses service_role.
