-- Gallery photos live in the public "gallery" bucket.
-- Anyone can view. Only the admin account can upload or delete.
-- Admin email is hardcoded here; update the policies if the admin changes.

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

drop policy if exists "gallery public read" on storage.objects;
create policy "gallery public read" on storage.objects
  for select using (bucket_id = 'gallery');

drop policy if exists "gallery admin upload" on storage.objects;
create policy "gallery admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and (auth.jwt() ->> 'email') in ('prasusan123@gmail.com', 'aviyanbayarea@gmail.com'));

drop policy if exists "gallery admin delete" on storage.objects;
create policy "gallery admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and (auth.jwt() ->> 'email') in ('prasusan123@gmail.com', 'aviyanbayarea@gmail.com'));
