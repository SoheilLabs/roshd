alter table public.workouts add column if not exists video_url text, add column if not exists video_path text;

insert into storage.buckets (id, name, public, file_size_limit)
values ('workout-videos', 'workout-videos', false, 52428800)
on conflict (id) do nothing;

create policy "videos_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'workout-videos' and (storage.foldername(name))[1] = auth.uid()::text);
