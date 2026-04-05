-- Create the performances storage bucket
insert into storage.buckets (id, name, public)
values ('performances', 'performances', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload to their own folder
create policy "Users can upload own performances"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'performances'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow authenticated users to read their own files
create policy "Users can read own performance files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'performances'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow public read access (since bucket is public)
create policy "Public can read performance files"
  on storage.objects for select
  to anon
  using (bucket_id = 'performances');
