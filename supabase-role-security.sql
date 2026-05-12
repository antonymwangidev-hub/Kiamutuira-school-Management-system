-- Apply this in the Supabase SQL editor after confirming your table names.
-- Frontend role gates are helpful, but these RLS policies are the real production guard.

create or replace function public.current_user_role()
returns text
language sql
security definer
set search_path = public
stable
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.has_role(allowed_roles text[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(public.current_user_role() = 'admin' or public.current_user_role() = any(allowed_roles), false)
$$;

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.teachers enable row level security;
alter table public.attendance enable row level security;
alter table public.grades enable row level security;
alter table public.fee_payments enable row level security;
alter table public.notices enable row level security;
alter table public.timetable enable row level security;
alter table public.library_books enable row level security;
alter table public.book_issues enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.has_role(array['principal']));

drop policy if exists "Admin manages profiles" on public.profiles;
create policy "Admin manages profiles"
on public.profiles for all
to authenticated
using (public.has_role(array[]::text[]))
with check (public.has_role(array[]::text[]));

drop policy if exists "Learner records by office" on public.students;
create policy "Learner records by office"
on public.students for all
to authenticated
using (public.has_role(array['principal', 'secretary']))
with check (public.has_role(array['principal', 'secretary']));

drop policy if exists "Teachers can view learners" on public.students;
create policy "Teachers can view learners"
on public.students for select
to authenticated
using (public.has_role(array['teacher', 'exam_officer', 'librarian', 'bursar']));

drop policy if exists "Teachers managed by admin office" on public.teachers;
create policy "Teachers managed by admin office"
on public.teachers for all
to authenticated
using (public.has_role(array['principal']))
with check (public.has_role(array['principal']));

drop policy if exists "Staff can view teachers" on public.teachers;
create policy "Staff can view teachers"
on public.teachers for select
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher', 'exam_officer']));

drop policy if exists "Attendance managed by office and teachers" on public.attendance;
create policy "Attendance managed by office and teachers"
on public.attendance for all
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher']))
with check (public.has_role(array['principal', 'secretary', 'teacher']));

drop policy if exists "Grades managed by academic staff" on public.grades;
create policy "Grades managed by academic staff"
on public.grades for all
to authenticated
using (public.has_role(array['principal', 'teacher', 'exam_officer']))
with check (public.has_role(array['principal', 'teacher', 'exam_officer']));

drop policy if exists "Fees managed by bursar" on public.fee_payments;
create policy "Fees managed by bursar"
on public.fee_payments for all
to authenticated
using (public.has_role(array['principal', 'bursar']))
with check (public.has_role(array['principal', 'bursar']));

drop policy if exists "Staff notices access" on public.notices;
create policy "Staff notices access"
on public.notices for all
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher', 'exam_officer', 'bursar', 'librarian']))
with check (public.has_role(array['principal', 'secretary']));

drop policy if exists "Timetable access" on public.timetable;
create policy "Timetable access"
on public.timetable for all
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher', 'exam_officer']))
with check (public.has_role(array['principal', 'secretary']));

drop policy if exists "Library access" on public.library_books;
create policy "Library access"
on public.library_books for all
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher', 'librarian']))
with check (public.has_role(array['principal', 'librarian']));

drop policy if exists "Book issue access" on public.book_issues;
create policy "Book issue access"
on public.book_issues for all
to authenticated
using (public.has_role(array['principal', 'secretary', 'teacher', 'librarian']))
with check (public.has_role(array['principal', 'librarian']));

-- Parent policies assume parent login email matches students.parent_email.
drop policy if exists "Parents view their children" on public.students;
create policy "Parents view their children"
on public.students for select
to authenticated
using (public.current_user_role() = 'parent' and parent_email = auth.email());

drop policy if exists "Parents view own child grades" on public.grades;
create policy "Parents view own child grades"
on public.grades for select
to authenticated
using (
  public.current_user_role() = 'parent'
  and exists (
    select 1 from public.students
    where students.id = grades.student_id
    and students.parent_email = auth.email()
  )
);

drop policy if exists "Parents view own child attendance" on public.attendance;
create policy "Parents view own child attendance"
on public.attendance for select
to authenticated
using (
  public.current_user_role() = 'parent'
  and exists (
    select 1 from public.students
    where students.id = attendance.student_id
    and students.parent_email = auth.email()
  )
);

drop policy if exists "Parents view own child fees" on public.fee_payments;
create policy "Parents view own child fees"
on public.fee_payments for select
to authenticated
using (
  public.current_user_role() = 'parent'
  and exists (
    select 1 from public.students
    where students.id = fee_payments.student_id
    and students.parent_email = auth.email()
  )
);
