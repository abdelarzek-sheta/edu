-- =============================================================================
--  University Management System
--  Migration: 002_indexes_triggers.sql
-- =============================================================================

-- =============================================================================
--  INDEXES
-- =============================================================================

-- users
CREATE INDEX idx_users_role          ON users(role);
CREATE INDEX idx_users_email         ON users(email);
CREATE INDEX idx_users_student_code  ON users(student_code) WHERE student_code IS NOT NULL;
CREATE INDEX idx_users_staff_code    ON users(staff_code)   WHERE staff_code IS NOT NULL;
CREATE INDEX idx_users_department    ON users(department_id);
CREATE INDEX idx_users_name_trgm     ON users USING gin((first_name || ' ' || last_name) gin_trgm_ops);

-- departments
CREATE INDEX idx_departments_faculty ON departments(faculty_id);

-- courses
CREATE INDEX idx_courses_department  ON courses(department_id);
CREATE INDEX idx_courses_code        ON courses(code);
CREATE INDEX idx_courses_search      ON courses USING gin(title gin_trgm_ops);

-- course_offerings
CREATE INDEX idx_offerings_course    ON course_offerings(course_id);
CREATE INDEX idx_offerings_semester  ON course_offerings(semester_id);
CREATE INDEX idx_offerings_instructor ON course_offerings(instructor_id);
CREATE INDEX idx_offerings_status    ON course_offerings(status);

-- enrollments
CREATE INDEX idx_enrollments_student  ON enrollments(student_id);
CREATE INDEX idx_enrollments_offering ON enrollments(offering_id);
CREATE INDEX idx_enrollments_status   ON enrollments(status);

-- lectures
CREATE INDEX idx_lectures_offering    ON lectures(offering_id);
CREATE INDEX idx_lectures_date        ON lectures(lecture_date);

-- attendance
CREATE INDEX idx_attendance_lecture   ON attendance(lecture_id);
CREATE INDEX idx_attendance_student   ON attendance(student_id);

-- assignments
CREATE INDEX idx_assignments_offering ON assignments(offering_id);
CREATE INDEX idx_assignments_due      ON assignments(due_date);

-- assignment_submissions
CREATE INDEX idx_submissions_assignment ON assignment_submissions(assignment_id);
CREATE INDEX idx_submissions_student    ON assignment_submissions(student_id);
CREATE INDEX idx_submissions_status     ON assignment_submissions(status);

-- messages
CREATE INDEX idx_messages_conversation  ON messages(conversation_id);
CREATE INDEX idx_messages_sender        ON messages(sender_id);
CREATE INDEX idx_messages_created_at    ON messages(created_at DESC);

-- conversation_members
CREATE INDEX idx_conv_members_user      ON conversation_members(user_id);

-- notifications
CREATE INDEX idx_notifications_user     ON notifications(user_id);
CREATE INDEX idx_notifications_unread   ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created  ON notifications(created_at DESC);

-- invoices
CREATE INDEX idx_invoices_account       ON invoices(account_id);
CREATE INDEX idx_invoices_status        ON invoices(status);
CREATE INDEX idx_invoices_due_date      ON invoices(due_date);

-- payments
CREATE INDEX idx_payments_invoice       ON payments(invoice_id);

-- student_requests
CREATE INDEX idx_requests_student       ON student_requests(student_id);
CREATE INDEX idx_requests_status        ON student_requests(status);
CREATE INDEX idx_requests_type          ON student_requests(type);

-- audit_logs
CREATE INDEX idx_audit_user             ON audit_logs(user_id);
CREATE INDEX idx_audit_entity           ON audit_logs(entity, entity_id);
CREATE INDEX idx_audit_action           ON audit_logs(action);
CREATE INDEX idx_audit_created          ON audit_logs(created_at DESC);

-- otp_codes
CREATE INDEX idx_otp_user               ON otp_codes(user_id);

-- refresh_tokens
CREATE INDEX idx_refresh_user           ON refresh_tokens(user_id);

-- fcm_tokens
CREATE INDEX idx_fcm_user               ON fcm_tokens(user_id);

-- meetings
CREATE INDEX idx_meetings_offering      ON meetings(offering_id);
CREATE INDEX idx_meetings_start         ON meetings(start_time);

-- =============================================================================
--  TRIGGER: updated_at auto-stamp
-- =============================================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables that have updated_at
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN SELECT unnest(ARRAY[
    'users','faculties','departments','courses','course_offerings',
    'lectures','assignments','meetings','conversations','messages',
    'financial_accounts','invoices','student_requests'
  ]) LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at
       BEFORE UPDATE ON %I
       FOR EACH ROW EXECUTE FUNCTION set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- =============================================================================
--  TRIGGER: keep enrolled_count in sync
-- =============================================================================

CREATE OR REPLACE FUNCTION sync_enrollment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'active' THEN
    UPDATE course_offerings
    SET enrolled_count = enrolled_count + 1
    WHERE id = NEW.offering_id;

  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status != 'active' AND NEW.status = 'active' THEN
      UPDATE course_offerings SET enrolled_count = enrolled_count + 1 WHERE id = NEW.offering_id;
    ELSIF OLD.status = 'active' AND NEW.status != 'active' THEN
      UPDATE course_offerings SET enrolled_count = GREATEST(enrolled_count - 1, 0) WHERE id = NEW.offering_id;
    END IF;

  ELSIF TG_OP = 'DELETE' AND OLD.status = 'active' THEN
    UPDATE course_offerings
    SET enrolled_count = GREATEST(enrolled_count - 1, 0)
    WHERE id = OLD.offering_id;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enrollment_count
AFTER INSERT OR UPDATE OR DELETE ON enrollments
FOR EACH ROW EXECUTE FUNCTION sync_enrollment_count();

-- =============================================================================
--  TRIGGER: update conversation last_message_at
-- =============================================================================

CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations
  SET last_message_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_message_last_at
AFTER INSERT ON messages
FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message();

-- =============================================================================
--  TRIGGER: update invoice status based on payments
-- =============================================================================

CREATE OR REPLACE FUNCTION update_invoice_status()
RETURNS TRIGGER AS $$
DECLARE
  v_amount_due NUMERIC;
  v_amount_paid NUMERIC;
BEGIN
  SELECT amount_due, amount_paid INTO v_amount_due, v_amount_paid
  FROM invoices WHERE id = NEW.invoice_id;

  v_amount_paid := v_amount_paid + NEW.amount;

  UPDATE invoices
  SET
    amount_paid = v_amount_paid,
    status = CASE
      WHEN v_amount_paid >= v_amount_due THEN 'paid'::invoice_status
      WHEN v_amount_paid > 0             THEN 'partially_paid'::invoice_status
      ELSE status
    END,
    updated_at = NOW()
  WHERE id = NEW.invoice_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_payment_invoice_status
AFTER INSERT ON payments
FOR EACH ROW EXECUTE FUNCTION update_invoice_status();

-- =============================================================================
--  FUNCTION: calculate GPA for a student in a semester
-- =============================================================================

CREATE OR REPLACE FUNCTION calculate_gpa(
  p_student_id UUID,
  p_semester_id UUID DEFAULT NULL
)
RETURNS NUMERIC(4,2) AS $$
DECLARE
  v_gpa NUMERIC(4,2);
BEGIN
  SELECT
    ROUND(
      SUM(e.grade_points * c.credit_hours) / NULLIF(SUM(c.credit_hours), 0),
    2)
  INTO v_gpa
  FROM enrollments e
  JOIN course_offerings co ON co.id = e.offering_id
  JOIN courses c           ON c.id  = co.course_id
  WHERE e.student_id = p_student_id
    AND e.status     = 'completed'
    AND e.grade_points IS NOT NULL
    AND (p_semester_id IS NULL OR co.semester_id = p_semester_id);

  RETURN COALESCE(v_gpa, 0.00);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
--  FUNCTION: attendance percentage for a student in an offering
-- =============================================================================

CREATE OR REPLACE FUNCTION attendance_percentage(
  p_student_id UUID,
  p_offering_id UUID
)
RETURNS NUMERIC(5,2) AS $$
DECLARE
  v_total   INTEGER;
  v_present INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_total
  FROM lectures WHERE offering_id = p_offering_id;

  SELECT COUNT(*) INTO v_present
  FROM attendance a
  JOIN lectures   l ON l.id = a.lecture_id
  WHERE a.student_id = p_student_id
    AND l.offering_id = p_offering_id
    AND a.status IN ('present', 'late');

  IF v_total = 0 THEN RETURN 0; END IF;
  RETURN ROUND((v_present::NUMERIC / v_total) * 100, 2);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
--  VIEW: student_transcript
-- =============================================================================

CREATE VIEW student_transcript AS
SELECT
  u.id                                AS student_id,
  u.student_code,
  u.first_name || ' ' || u.last_name  AS student_name,
  s.academic_year,
  s.name                              AS semester,
  c.code                              AS course_code,
  c.title                             AS course_title,
  c.credit_hours,
  e.grade_letter,
  e.grade_points,
  e.grade_numeric,
  e.status                            AS enrollment_status,
  calculate_gpa(u.id, s.id)          AS semester_gpa
FROM enrollments e
JOIN users           u  ON u.id  = e.student_id
JOIN course_offerings co ON co.id = e.offering_id
JOIN courses          c  ON c.id  = co.course_id
JOIN semesters        s  ON s.id  = co.semester_id
WHERE u.role = 'student'
ORDER BY s.academic_year DESC, s.name, c.code;

-- =============================================================================
--  VIEW: offering_grade_sheet
-- =============================================================================

CREATE VIEW offering_grade_sheet AS
SELECT
  co.id                                           AS offering_id,
  c.code                                          AS course_code,
  c.title                                         AS course_title,
  s.academic_year,
  s.name                                          AS semester,
  u.student_code,
  u.first_name || ' ' || u.last_name              AS student_name,
  e.grade_letter,
  e.grade_numeric,
  e.grade_points,
  e.midterm_grade,
  e.final_grade,
  attendance_percentage(u.id, co.id)             AS attendance_pct,
  e.status
FROM enrollments e
JOIN users            u  ON u.id  = e.student_id
JOIN course_offerings co ON co.id = e.offering_id
JOIN courses          c  ON c.id  = co.course_id
JOIN semesters        s  ON s.id  = co.semester_id;

-- =============================================================================
--  VIEW: student_financial_summary
-- =============================================================================

CREATE VIEW student_financial_summary AS
SELECT
  u.id            AS student_id,
  u.student_code,
  u.first_name || ' ' || u.last_name AS student_name,
  fa.balance,
  fa.currency,
  COUNT(i.id) FILTER (WHERE i.status = 'pending')        AS pending_invoices,
  COUNT(i.id) FILTER (WHERE i.status = 'overdue')        AS overdue_invoices,
  COALESCE(SUM(i.amount_due) FILTER (WHERE i.status IN ('pending','overdue','partially_paid')), 0) AS total_outstanding
FROM users u
JOIN financial_accounts fa ON fa.student_id = u.id
LEFT JOIN invoices i ON i.account_id = fa.id
WHERE u.role = 'student'
GROUP BY u.id, u.student_code, u.first_name, u.last_name, fa.balance, fa.currency;
