alter table public.workouts add column if not exists days int[] default '{}';
update public.workouts set days = array[day] where day is not null and (days is null or days = '{}');
alter table public.workouts alter column day drop not null;
