-- =============================================================================
--  University Management System — Full Database Schema
--  Migration: 001_initial_schema.sql
--  PostgreSQL 16+  |  27 tables
-- =============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";   -- for fast name/text search

-- =============================================================================
--  ENUMS
-- =============================================================================

CREATE TYPE user_role AS ENUM (
  'super_admin',
  'faculty_dean',
  'dept_head',
  'professor',
  'assistant_prof',
  'lecturer',
  'teaching_asst',
  'student_affairs',
  'accountant',
  'it_support',
  'student'
);

CREATE TYPE gender AS ENUM ('male', 'female');

CREATE TYPE enrollment_status AS ENUM (
  'active',
  'dropped',
  'completed',
  'failed',
  'incomplete'
);

CREATE TYPE grade_letter AS ENUM (
  'A+', 'A', 'A-',
  'B+', 'B', 'B-',
  'C+', 'C', 'C-',
  'D+', 'D', 'D-',
  'F', 'W', 'I'
);

CREATE TYPE offering_status AS ENUM (
  'draft',
  'open',
  'closed',
  'completed',
  'cancelled'
);

CREATE TYPE attendance_status AS ENUM (
  'present', 'absent', 'late', 'excused'
);

CREATE TYPE assignment_type AS ENUM (
  'homework', 'quiz', 'project', 'lab', 'midterm', 'final'
);

CREATE TYPE submission_status AS ENUM (
  'submitted', 'late', 'graded', 'returned'
);

CREATE TYPE meeting_platform AS ENUM ('zoom', 'jitsi', 'teams');

CREATE TYPE meeting_status AS ENUM (
  'scheduled', 'live', 'ended', 'cancelled'
);

CREATE TYPE material_type AS ENUM (
  'pdf', 'video', 'image', 'link', 'other'
);

CREATE TYPE invoice_status AS ENUM (
  'pending', 'paid', 'partially_paid', 'overdue', 'cancelled', 'refunded'
);

CREATE TYPE payment_method AS ENUM (
  'stripe', 'bank_transfer', 'cash', 'other'
);

CREATE TYPE student_request_type AS ENUM (
  'enrollment_cert',
  'transcript',
  'graduation_cert',
  'excuse_letter',
  'deferral',
  'withdrawal',
  'id_replacement',
  'other'
);

CREATE TYPE request_status AS ENUM (
  'pending', 'in_review', 'approved', 'rejected', 'completed'
);

CREATE TYPE notification_type AS ENUM (
  'grade_posted',
  'assignment_due',
  'assignment_graded',
  'enrollment_confirmed',
  'payment_due',
  'payment_confirmed',
  'meeting_scheduled',
  'message_received',
  'request_update',
  'announcement',
  'system'
);

CREATE TYPE conversation_type AS ENUM ('direct', 'group', 'course');

CREATE TYPE semester_name AS ENUM ('fall', 'spring', 'summer');

-- =============================================================================
--  TABLE 1: faculties
-- =============================================================================
CREATE TABLE faculties (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(150) NOT NULL,
  name_ar       VARCHAR(150),
  code          VARCHAR(20)  NOT NULL UNIQUE,
  description   TEXT,
  logo_url      VARCHAR(500),
  dean_id       UUID,          -- FK added after users table
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 2: departments
-- =============================================================================
CREATE TABLE departments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  faculty_id    UUID         NOT NULL REFERENCES faculties(id) ON DELETE RESTRICT,
  name          VARCHAR(150) NOT NULL,
  name_ar       VARCHAR(150),
  code          VARCHAR(20)  NOT NULL UNIQUE,
  description   TEXT,
  head_id       UUID,          -- FK added after users table
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 3: users
-- =============================================================================
CREATE TABLE users (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email               VARCHAR(255) NOT NULL UNIQUE,
  password_hash       VARCHAR(255) NOT NULL,
  role                user_role    NOT NULL DEFAULT 'student',
  first_name          VARCHAR(100) NOT NULL,
  last_name           VARCHAR(100) NOT NULL,
  first_name_ar       VARCHAR(100),
  last_name_ar        VARCHAR(100),
  phone               VARCHAR(30),
  national_id         VARCHAR(50)  UNIQUE,
  gender              gender,
  date_of_birth       DATE,
  avatar_url          VARCHAR(500),
  department_id       UUID         REFERENCES departments(id) ON DELETE SET NULL,
  -- student-specific
  student_code        VARCHAR(50)  UNIQUE,
  admission_year      SMALLINT,
  -- staff-specific
  staff_code          VARCHAR(50)  UNIQUE,
  hire_date           DATE,
  academic_title      VARCHAR(100),
  specialization      VARCHAR(200),
  office_location     VARCHAR(200),
  --
  is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
  is_email_verified   BOOLEAN      NOT NULL DEFAULT FALSE,
  last_login_at       TIMESTAMPTZ,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Now add the FK back to faculties and departments
ALTER TABLE faculties   ADD CONSTRAINT fk_faculties_dean       FOREIGN KEY (dean_id)  REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE departments ADD CONSTRAINT fk_departments_head     FOREIGN KEY (head_id)  REFERENCES users(id) ON DELETE SET NULL;

-- =============================================================================
--  TABLE 4: refresh_tokens
-- =============================================================================
CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  VARCHAR(255) NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  is_revoked  BOOLEAN     NOT NULL DEFAULT FALSE,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 5: otp_codes
-- =============================================================================
CREATE TABLE otp_codes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code        VARCHAR(10) NOT NULL,
  purpose     VARCHAR(50) NOT NULL,   -- 'forgot_password', 'email_verify'
  expires_at  TIMESTAMPTZ NOT NULL,
  used_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 6: fcm_tokens  (push notification device tokens)
-- =============================================================================
CREATE TABLE fcm_tokens (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT        NOT NULL,
  platform    VARCHAR(20),   -- 'android', 'ios', 'web'
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, token)
);

-- =============================================================================
--  TABLE 7: semesters
-- =============================================================================
CREATE TABLE semesters (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          semester_name NOT NULL,
  academic_year VARCHAR(9)    NOT NULL,   -- e.g. '2024-2025'
  start_date    DATE          NOT NULL,
  end_date      DATE          NOT NULL,
  reg_start     DATE,
  reg_end       DATE,
  drop_deadline DATE,
  is_active     BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE(name, academic_year)
);

-- =============================================================================
--  TABLE 8: courses
-- =============================================================================
CREATE TABLE courses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  department_id   UUID         NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  code            VARCHAR(20)  NOT NULL UNIQUE,
  title           VARCHAR(200) NOT NULL,
  title_ar        VARCHAR(200),
  description     TEXT,
  credit_hours    SMALLINT     NOT NULL DEFAULT 3 CHECK (credit_hours BETWEEN 1 AND 12),
  contact_hours   SMALLINT,
  level           SMALLINT     CHECK (level BETWEEN 1 AND 8),
  prerequisite_id UUID         REFERENCES courses(id) ON DELETE SET NULL,
  is_elective     BOOLEAN      NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 9: course_offerings  (a course offered in a specific semester/section)
-- =============================================================================
CREATE TABLE course_offerings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id       UUID           NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  semester_id     UUID           NOT NULL REFERENCES semesters(id) ON DELETE RESTRICT,
  instructor_id   UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  section         VARCHAR(10)    NOT NULL DEFAULT 'A',
  max_students    SMALLINT       NOT NULL DEFAULT 40,
  enrolled_count  SMALLINT       NOT NULL DEFAULT 0,
  room            VARCHAR(50),
  schedule_info   JSONB,         -- { days: ['Sun','Tue'], time: '10:00-11:30' }
  status          offering_status NOT NULL DEFAULT 'draft',
  syllabus_url    VARCHAR(500),
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  UNIQUE(course_id, semester_id, section)
);

-- =============================================================================
--  TABLE 10: enrollments
-- =============================================================================
CREATE TABLE enrollments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id      UUID             NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  offering_id     UUID             NOT NULL REFERENCES course_offerings(id) ON DELETE RESTRICT,
  status          enrollment_status NOT NULL DEFAULT 'active',
  grade_letter    grade_letter,
  grade_points    NUMERIC(3,2),    -- 4.0 scale
  grade_numeric   NUMERIC(5,2),    -- 0-100
  midterm_grade   NUMERIC(5,2),
  final_grade     NUMERIC(5,2),
  graded_at       TIMESTAMPTZ,
  graded_by       UUID             REFERENCES users(id) ON DELETE SET NULL,
  dropped_at      TIMESTAMPTZ,
  enrolled_at     TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, offering_id)
);

-- =============================================================================
--  TABLE 11: schedule_slots  (weekly recurring schedule)
-- =============================================================================
CREATE TABLE schedule_slots (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offering_id     UUID         NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
  day_of_week     SMALLINT     NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun
  start_time      TIME         NOT NULL,
  end_time        TIME         NOT NULL,
  room            VARCHAR(50),
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 12: lectures
-- =============================================================================
CREATE TABLE lectures (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offering_id     UUID         NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
  title           VARCHAR(300) NOT NULL,
  description     TEXT,
  lecture_date    TIMESTAMPTZ  NOT NULL,
  duration_mins   SMALLINT,
  room            VARCHAR(50),
  is_online       BOOLEAN      NOT NULL DEFAULT FALSE,
  recording_url   VARCHAR(500),
  created_by      UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 13: lecture_materials
-- =============================================================================
CREATE TABLE lecture_materials (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id      UUID          NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  title           VARCHAR(300)  NOT NULL,
  type            material_type NOT NULL DEFAULT 'pdf',
  file_url        VARCHAR(500)  NOT NULL,
  file_size_kb    INTEGER,
  uploaded_by     UUID          NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 14: attendance
-- =============================================================================
CREATE TABLE attendance (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lecture_id      UUID              NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  student_id      UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status          attendance_status NOT NULL DEFAULT 'absent',
  note            TEXT,
  recorded_by     UUID              NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  recorded_at     TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  UNIQUE(lecture_id, student_id)
);

-- =============================================================================
--  TABLE 15: assignments
-- =============================================================================
CREATE TABLE assignments (
  id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
  offering_id     UUID            NOT NULL REFERENCES course_offerings(id) ON DELETE CASCADE,
  title           VARCHAR(300)    NOT NULL,
  description     TEXT,
  type            assignment_type NOT NULL DEFAULT 'homework',
  max_points      NUMERIC(6,2)    NOT NULL DEFAULT 100,
  weight_percent  NUMERIC(5,2),   -- % of final grade
  due_date        TIMESTAMPTZ     NOT NULL,
  allow_late      BOOLEAN         NOT NULL DEFAULT FALSE,
  late_penalty    NUMERIC(5,2),   -- points deducted per day
  attachment_url  VARCHAR(500),
  created_by      UUID            NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 16: assignment_submissions
-- =============================================================================
CREATE TABLE assignment_submissions (
  id              UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id   UUID              NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id      UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_url        VARCHAR(500),
  notes           TEXT,
  status          submission_status NOT NULL DEFAULT 'submitted',
  points_awarded  NUMERIC(6,2),
  feedback        TEXT,
  graded_by       UUID              REFERENCES users(id) ON DELETE SET NULL,
  graded_at       TIMESTAMPTZ,
  submitted_at    TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  UNIQUE(assignment_id, student_id)
);

-- =============================================================================
--  TABLE 17: meetings
-- =============================================================================
CREATE TABLE meetings (
  id              UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  offering_id     UUID             REFERENCES course_offerings(id) ON DELETE SET NULL,
  title           VARCHAR(300)     NOT NULL,
  description     TEXT,
  platform        meeting_platform NOT NULL DEFAULT 'zoom',
  meeting_uid     VARCHAR(200),    -- external platform meeting ID
  join_url        VARCHAR(500),
  host_url        VARCHAR(500),
  password        VARCHAR(100),
  start_time      TIMESTAMPTZ      NOT NULL,
  duration_mins   SMALLINT,
  status          meeting_status   NOT NULL DEFAULT 'scheduled',
  recording_url   VARCHAR(500),
  created_by      UUID             NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 18: conversations
-- =============================================================================
CREATE TABLE conversations (
  id              UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  type            conversation_type NOT NULL DEFAULT 'direct',
  title           VARCHAR(300),
  offering_id     UUID              REFERENCES course_offerings(id) ON DELETE SET NULL,
  created_by      UUID              NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  last_message_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 19: conversation_members
-- =============================================================================
CREATE TABLE conversation_members (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID        NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_admin        BOOLEAN     NOT NULL DEFAULT FALSE,
  last_read_at    TIMESTAMPTZ,
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(conversation_id, user_id)
);

-- =============================================================================
--  TABLE 20: messages
-- =============================================================================
CREATE TABLE messages (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID        NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  content         TEXT,
  attachment_url  VARCHAR(500),
  attachment_type VARCHAR(20),
  is_edited       BOOLEAN     NOT NULL DEFAULT FALSE,
  is_deleted      BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 21: financial_accounts  (one per student)
-- =============================================================================
CREATE TABLE financial_accounts (
  id              UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id      UUID         NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,
  balance         NUMERIC(12,2) NOT NULL DEFAULT 0,   -- can go negative (debt)
  currency        VARCHAR(3)   NOT NULL DEFAULT 'EGP',
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 22: invoices
-- =============================================================================
CREATE TABLE invoices (
  id              UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id      UUID           NOT NULL REFERENCES financial_accounts(id) ON DELETE RESTRICT,
  semester_id     UUID           REFERENCES semesters(id) ON DELETE SET NULL,
  title           VARCHAR(300)   NOT NULL,
  description     TEXT,
  amount          NUMERIC(12,2)  NOT NULL CHECK (amount > 0),
  discount        NUMERIC(12,2)  NOT NULL DEFAULT 0,
  amount_due      NUMERIC(12,2)  GENERATED ALWAYS AS (amount - discount) STORED,
  amount_paid     NUMERIC(12,2)  NOT NULL DEFAULT 0,
  status          invoice_status NOT NULL DEFAULT 'pending',
  due_date        DATE           NOT NULL,
  issued_by       UUID           NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 23: payments
-- =============================================================================
CREATE TABLE payments (
  id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id          UUID           NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
  amount              NUMERIC(12,2)  NOT NULL CHECK (amount > 0),
  method              payment_method NOT NULL DEFAULT 'stripe',
  stripe_payment_id   VARCHAR(200)   UNIQUE,
  stripe_receipt_url  VARCHAR(500),
  status              VARCHAR(50)    NOT NULL DEFAULT 'completed',
  notes               TEXT,
  processed_by        UUID           REFERENCES users(id) ON DELETE SET NULL,
  paid_at             TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  created_at          TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 24: student_requests
-- =============================================================================
CREATE TABLE student_requests (
  id              UUID                 PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id      UUID                 NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  type            student_request_type NOT NULL,
  subject         VARCHAR(300)         NOT NULL,
  body            TEXT,
  attachment_url  VARCHAR(500),
  status          request_status       NOT NULL DEFAULT 'pending',
  response_note   TEXT,
  response_doc_url VARCHAR(500),
  assigned_to     UUID                 REFERENCES users(id) ON DELETE SET NULL,
  responded_at    TIMESTAMPTZ,
  responded_by    UUID                 REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ          NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ          NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 25: notifications
-- =============================================================================
CREATE TABLE notifications (
  id              UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            notification_type NOT NULL DEFAULT 'system',
  title           VARCHAR(300)      NOT NULL,
  body            TEXT,
  image_url       VARCHAR(500),
  action_url      VARCHAR(500),     -- deep link / frontend route
  data            JSONB,            -- extra payload
  is_read         BOOLEAN           NOT NULL DEFAULT FALSE,
  read_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ       NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 26: announcement_channels  (broadcast to all students/staff/dept)
-- =============================================================================
CREATE TABLE announcements (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id       UUID        NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  title           VARCHAR(300) NOT NULL,
  body            TEXT         NOT NULL,
  target_role     user_role,            -- NULL = everyone
  target_dept_id  UUID        REFERENCES departments(id) ON DELETE SET NULL,
  attachment_url  VARCHAR(500),
  is_pinned       BOOLEAN     NOT NULL DEFAULT FALSE,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
--  TABLE 27: audit_logs
-- =============================================================================
CREATE TABLE audit_logs (
  id          BIGSERIAL    PRIMARY KEY,
  user_id     UUID         REFERENCES users(id) ON DELETE SET NULL,
  action      VARCHAR(100) NOT NULL,   -- 'grade.update', 'payment.create'
  entity      VARCHAR(100),
  entity_id   UUID,
  old_data    JSONB,
  new_data    JSONB,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
