# University Management System — Database Migrations

## Files

| File | Description |
|------|-------------|
| `001_initial_schema.sql` | 27 tables + 18 ENUMs — run directly in psql |
| `002_indexes_triggers.sql` | Indexes, triggers, functions, views |
| `003_seed_data.sql` | Demo users, courses, enrollments, notifications |
| `1700000000001-InitialSchema.ts` | TypeORM migration (same as 001) |
| `1700000000002-IndexesAndTriggers.ts` | TypeORM migration (same as 002) |
| `data-source.ts` | TypeORM DataSource config |

---

## Schema Overview — 27 Tables

### Auth & Users (6 tables)
- `users` — all roles in one table (student_code / staff_code columns)
- `refresh_tokens` — JWT refresh token store
- `otp_codes` — forgot-password & email verification OTPs
- `fcm_tokens` — Firebase push notification device tokens
- `faculties` — university faculties
- `departments` — departments within faculties

### Academic (7 tables)
- `semesters` — fall / spring / summer with registration windows
- `courses` — course catalog with prerequisites
- `course_offerings` — course × semester × instructor × section
- `schedule_slots` — recurring weekly time slots per offering
- `enrollments` — student enrollment + grades (grade_letter, grade_points, grade_numeric)
- `lectures` — individual lecture sessions
- `lecture_materials` — PDFs / videos attached to lectures

### Attendance & Assignments (3 tables)
- `attendance` — per-student per-lecture attendance record
- `assignments` — homework / quiz / project / exam
- `assignment_submissions` — student file submissions + grading

### Meetings & Messaging (4 tables)
- `meetings` — Zoom / Jitsi virtual meetings
- `conversations` — DM, group, or course chat rooms
- `conversation_members` — membership + last-read tracking
- `messages` — individual chat messages with soft-delete

### Finance (3 tables)
- `financial_accounts` — one account per student
- `invoices` — tuition & other fee invoices (computed `amount_due`)
- `payments` — Stripe / bank / cash payments

### Services (4 tables)
- `student_requests` — enrollment cert, transcript, deferral, etc.
- `notifications` — in-app notifications with action URLs
- `announcements` — broadcast to roles / departments
- `audit_logs` — full audit trail of every write operation

---

## Database Functions & Views

### Functions
- `calculate_gpa(student_id, semester_id?)` → NUMERIC — weighted GPA
- `attendance_percentage(student_id, offering_id)` → NUMERIC — % presence
- `set_updated_at()` — auto-stamp `updated_at` on every UPDATE
- `sync_enrollment_count()` — keeps `course_offerings.enrolled_count` accurate
- `update_conversation_last_message()` — syncs `conversations.last_message_at`
- `update_invoice_status()` — auto-marks invoice as `paid` / `partially_paid` on payment insert

### Views
- `student_transcript` — full transcript with semester GPA
- `offering_grade_sheet` — grade sheet per offering with attendance %
- `student_financial_summary` — outstanding balance + invoice counts per student

---

## Quick Start

### Option A — Raw SQL (psql)
```bash
psql -U postgres -d university_db -f migrations/001_initial_schema.sql
psql -U postgres -d university_db -f migrations/002_indexes_triggers.sql
psql -U postgres -d university_db -f migrations/003_seed_data.sql
```

### Option B — TypeORM CLI
```bash
# Install
npm install typeorm reflect-metadata pg dotenv

# Run migrations
npx typeorm migration:run -d data-source.ts

# Roll back last migration
npx typeorm migration:revert -d data-source.ts

# Generate new migration from entity changes
npx typeorm migration:generate migrations/NewMigration -d data-source.ts
```

### package.json scripts (add these)
```json
{
  "scripts": {
    "migration:run":      "typeorm migration:run -d data-source.ts",
    "migration:revert":   "typeorm migration:revert -d data-source.ts",
    "migration:generate": "typeorm migration:generate migrations/Migration -d data-source.ts",
    "migration:create":   "typeorm migration:create migrations/Migration",
    "seed":               "ts-node migrations/003_seed_data_runner.ts"
  }
}
```

---

## Demo Credentials

All demo users have password: **`Password123!`**

| Role | Email |
|------|-------|
| super_admin | admin@university.edu |
| faculty_dean | dean.eng@university.edu |
| dept_head | cs.head@university.edu |
| professor | prof.ali@university.edu |
| professor | prof.sara@university.edu |
| lecturer | lect.omar@university.edu |
| student_affairs | affairs@university.edu |
| accountant | accountant@university.edu |
| student | student.ahmed@university.edu |
| student | student.nour@university.edu |
| student | student.yasser@university.edu |
| student | student.layla@university.edu |
