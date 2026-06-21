-- Storage buckets for product images and proof-of-delivery photos
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('pod', 'pod', true)
on conflict (id) do nothing;

-- Anyone can read product images / POD (we share read URLs with customers)
drop policy if exists "public read product-images" on storage.objects;
create policy "public read product-images" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "public read pod" on storage.objects;
create policy "public read pod" on storage.objects
  for select using (bucket_id = 'pod');

-- Writes are restricted to service_role (server-side only)
