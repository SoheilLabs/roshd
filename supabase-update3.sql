alter table public.activities add column if not exists on_date date;
alter table public.workouts add column if not exists unit text, add column if not exists goal numeric;

create table public.workout_logs(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  workout_id uuid not null references public.workouts(id) on delete cascade,
  log_date date not null default current_date,
  value numeric not null
);
create index on public.workout_logs(workout_id);
alter table public.workout_logs enable row level security;
create policy "own" on public.workout_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = auth.uid()));
revoke all on table public.workout_logs from anon;
grant select, insert, update, delete on table public.workout_logs to authenticated;
