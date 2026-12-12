-- پاک‌سازی کامل ساختار قدیمی (قبل از اجرای supabase.sql تمیز)
drop table if exists public.workout_logs, public.workouts, public.activities, public.homework, public.exams, public.body_metrics cascade;
drop function if exists public.delete_my_account();
drop policy if exists "videos_select_own" on storage.objects;
drop policy if exists "videos_insert_own" on storage.objects;
drop policy if exists "videos_delete_own" on storage.objects;
