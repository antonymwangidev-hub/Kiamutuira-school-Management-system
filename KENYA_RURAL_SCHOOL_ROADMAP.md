# Kenya Rural Secondary School Roadmap

This app already covers the core daily office work: learners, teachers, attendance, exams, fees, notices, timetable, library, settings, and a parent portal. The next upgrades should be added in phases so the school can start using the system quickly.

## Phase 1: Must-Have Office Work

- Learner biodata: admission number, UPI, gender, KCPE marks, birth certificate number, date admitted, form, stream, day/boarding status, guardian name, guardian phone, village/location, medical notes.
- Fees: term balances, M-Pesa reference, bank slip number, bursary/NG-CDF entries, fee waiver records, printable fee statement.
- Attendance: daily roll call, absentee list, late arrivals, weekly attendance summary by class teacher.
- Exams: opener, mid-term, end-term, CATs, KCSE-style grades, subject ranking, class mean, printable report card.
- Notices: fee reminders, parent meetings, exam dates, boarding updates, urgent announcements.

## Phase 2: Rural School Practical Needs

- SMS/WhatsApp-ready parent contact exports for low internet areas.
- Offline-friendly printouts: class lists, marksheets, fee balances, absentee lists, library issue slips.
- Boarding records: dormitory, bed number, house, leave-out/weekend pass, pocket money notes.
- Welfare tracking: vulnerable learners, bursary status, uniform/support needs, guidance and counselling notes.
- Store/inventory: textbooks, lab items, food stock, uniform stock, repair requests.

## Phase 3: Admin And Compliance

- Role permissions for principal, deputy, bursar, class teacher, exam office, librarian, parent.
- Audit trail for fee edits, deleted records, and grade changes.
- Data backups and export to Excel/CSV.
- School profile settings for name, logo, county, address, fee targets, terms, streams, and grading scale.

## Suggested Database Columns

Add these when you are ready to expand the Supabase schema:

```sql
alter table public.students
add column if not exists admission_no text unique,
add column if not exists upi text,
add column if not exists gender text,
add column if not exists guardian_name text,
add column if not exists guardian_phone text,
add column if not exists village text,
add column if not exists boarding_status text default 'day',
add column if not exists house text,
add column if not exists medical_notes text;

alter table public.fee_payments
add column if not exists receipt_no text,
add column if not exists recorded_by uuid references auth.users(id);
```
