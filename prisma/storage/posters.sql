-- Event posters live in the public "posters" bucket.
-- Anyone can view. Only the admin account can upload or delete.
-- Admin email is hardcoded here; update the policies if the admin changes.

insert into storage.buckets (id, name, public)
values ('posters', 'posters', true)
on conflict (id) do update set public = true;

drop policy if exists "posters public read" on storage.objects;
create policy "posters public read" on storage.objects
  for select using (bucket_id = 'posters');

drop policy if exists "posters admin upload" on storage.objects;
create policy "posters admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'posters' and (auth.jwt() ->> 'email') in ('prasusan123@gmail.com', 'aviyanbayarea@gmail.com'));

drop policy if exists "posters admin delete" on storage.objects;
create policy "posters admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters' and (auth.jwt() ->> 'email') in ('prasusan123@gmail.com', 'aviyanbayarea@gmail.com'));
