-- Team logos live in the public "team-logos" bucket.
-- Registration has no sign-in, so anyone can upload here. Limits keep it safe:
-- images only, 5 MB max per file. Only the admin account can delete.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('team-logos', 'team-logos', true, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

drop policy if exists "team logos public read" on storage.objects;
create policy "team logos public read" on storage.objects
  for select using (bucket_id = 'team-logos');

drop policy if exists "team logos public upload" on storage.objects;
create policy "team logos public upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'team-logos');

drop policy if exists "team logos admin delete" on storage.objects;
create policy "team logos admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'team-logos' and (auth.jwt() ->> 'email') in ('prasusan123@gmail.com', 'aviyanbayarea@gmail.com'));
