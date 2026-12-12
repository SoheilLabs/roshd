-- رُشد: ساختار کامل و تمیز دیتابیس (برای نصب از صفر). یک‌بار در SQL Editor اجرا کنید.
create table public.activities(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,title text not null,category text default 'سایر',start_time time,end_time time,notes text,on_date date not null,done_dates date[] default '{}');
create table public.homework(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,title text not null,course text,notes text,due date,priority text default 'متوسط',done boolean default false);
create table public.exams(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,course text not null,exam_date date not null,topics text,notes text,readiness int default 0);
create table public.workouts(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,name text not null,guide text,days int[] default '{}',duration_min int,unit text,goal numeric,video_url text,video_path text,done_dates date[] default '{}');
create table public.workout_logs(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,workout_id uuid not null references public.workouts(id) on delete cascade,log_date date not null default current_date,value numeric not null);
create table public.body_metrics(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,measured_at timestamptz not null default now(),height numeric,weight numeric);
create index on public.workout_logs(workout_id);

do $$ declare t text; begin foreach t in array array['activities','homework','exams','workouts','workout_logs','body_metrics'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from anon',t);
  execute format('grant select, insert, update, delete on table public.%I to authenticated',t);
end loop; end $$;
do $$ declare t text; begin foreach t in array array['activities','homework','exams','workouts','body_metrics'] loop
  execute format('create policy "own" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)',t);
end loop; end $$;
create policy "own" on public.workout_logs for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id and exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit) values ('workout-videos','workout-videos',false,52428800) on conflict (id) do nothing;
create policy "videos_select_own" on storage.objects for select to authenticated using (bucket_id='workout-videos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "videos_insert_own" on storage.objects for insert to authenticated with check (bucket_id='workout-videos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "videos_delete_own" on storage.objects for delete to authenticated using (bucket_id='workout-videos' and (storage.foldername(name))[1]=auth.uid()::text);

create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin delete from auth.users where id = auth.uid(); end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
