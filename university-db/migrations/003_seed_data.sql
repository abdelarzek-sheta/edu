-- =============================================================================
--  University Management System
--  Migration: 003_seed_data.sql
--  Demo data for development & testing
--  Passwords are all: "Password123!" (bcrypt hash below)
-- =============================================================================

-- bcrypt hash of "Password123!" with cost 12
-- $2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy

DO $$
DECLARE
  -- Faculty IDs
  fac_engineering   UUID := uuid_generate_v4();
  fac_science       UUID := uuid_generate_v4();
  fac_business      UUID := uuid_generate_v4();

  -- Department IDs
  dept_cs           UUID := uuid_generate_v4();
  dept_ee           UUID := uuid_generate_v4();
  dept_math         UUID := uuid_generate_v4();
  dept_mba          UUID := uuid_generate_v4();

  -- User IDs
  u_admin           UUID := uuid_generate_v4();
  u_dean_eng        UUID := uuid_generate_v4();
  u_head_cs         UUID := uuid_generate_v4();
  u_prof1           UUID := uuid_generate_v4();
  u_prof2           UUID := uuid_generate_v4();
  u_lect1           UUID := uuid_generate_v4();
  u_affairs         UUID := uuid_generate_v4();
  u_accountant      UUID := uuid_generate_v4();
  u_student1        UUID := uuid_generate_v4();
  u_student2        UUID := uuid_generate_v4();
  u_student3        UUID := uuid_generate_v4();
  u_student4        UUID := uuid_generate_v4();

  -- Semester IDs
  sem_fall24        UUID := uuid_generate_v4();
  sem_spring25      UUID := uuid_generate_v4();

  -- Course IDs
  c_prog1           UUID := uuid_generate_v4();
  c_prog2           UUID := uuid_generate_v4();
  c_ds              UUID := uuid_generate_v4();
  c_db              UUID := uuid_generate_v4();
  c_calc1           UUID := uuid_generate_v4();

  -- Offering IDs
  off_prog1_fall    UUID := uuid_generate_v4();
  off_ds_fall       UUID := uuid_generate_v4();
  off_db_spring     UUID := uuid_generate_v4();

  -- Financial account IDs
  acc1 UUID; acc2 UUID; acc3 UUID; acc4 UUID;
  inv1 UUID;

BEGIN

  -- ===========================
  --  FACULTIES (without dean yet)
  -- ===========================
  INSERT INTO faculties (id, name, name_ar, code) VALUES
    (fac_engineering, 'Faculty of Engineering', 'كلية الهندسة', 'ENG'),
    (fac_science,     'Faculty of Science',     'كلية العلوم',  'SCI'),
    (fac_business,    'Faculty of Business',    'كلية إدارة الأعمال', 'BUS');

  -- ===========================
  --  DEPARTMENTS (without head yet)
  -- ===========================
  INSERT INTO departments (id, faculty_id, name, name_ar, code) VALUES
    (dept_cs,   fac_engineering, 'Computer Science',       'علوم الحاسب',           'CS'),
    (dept_ee,   fac_engineering, 'Electrical Engineering', 'هندسة كهربائية',       'EE'),
    (dept_math, fac_science,     'Mathematics',            'الرياضيات',             'MATH'),
    (dept_mba,  fac_business,    'Business Administration','إدارة الأعمال',         'MBA');

  -- ===========================
  --  USERS
  -- ===========================
  INSERT INTO users (id, email, password_hash, role, first_name, last_name,
                     first_name_ar, last_name_ar, phone, gender, department_id,
                     staff_code, hire_date, academic_title, is_email_verified)
  VALUES
    -- Super Admin
    (u_admin, 'admin@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'super_admin', 'System', 'Admin', 'النظام', 'المدير',
     '+201000000001', 'male', NULL, 'SA-001', '2020-01-01', NULL, TRUE),

    -- Faculty Dean
    (u_dean_eng, 'dean.eng@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'faculty_dean', 'Ahmed', 'Hassan', 'أحمد', 'حسن',
     '+201000000002', 'male', dept_cs, 'ST-001', '2015-09-01', 'Prof. Dr.', TRUE),

    -- Dept Head
    (u_head_cs, 'cs.head@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'dept_head', 'Mona', 'Ibrahim', 'منى', 'إبراهيم',
     '+201000000003', 'female', dept_cs, 'ST-002', '2018-09-01', 'Assoc. Prof.', TRUE),

    -- Professors
    (u_prof1, 'prof.ali@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'professor', 'Khaled', 'Ali', 'خالد', 'علي',
     '+201000000004', 'male', dept_cs, 'ST-003', '2019-01-15', 'Prof.', TRUE),

    (u_prof2, 'prof.sara@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'professor', 'Sara', 'Mahmoud', 'سارة', 'محمود',
     '+201000000005', 'female', dept_cs, 'ST-004', '2020-02-01', 'Dr.', TRUE),

    -- Lecturer
    (u_lect1, 'lect.omar@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'lecturer', 'Omar', 'Youssef', 'عمر', 'يوسف',
     '+201000000006', 'male', dept_cs, 'ST-005', '2022-09-01', 'Eng.', TRUE),

    -- Student Affairs
    (u_affairs, 'affairs@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'student_affairs', 'Hana', 'Nabil', 'هناء', 'نبيل',
     '+201000000007', 'female', NULL, 'SA-002', '2021-03-01', NULL, TRUE),

    -- Accountant
    (u_accountant, 'accountant@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'accountant', 'Tarek', 'Gaber', 'طارق', 'جابر',
     '+201000000008', 'male', NULL, 'SA-003', '2021-06-01', NULL, TRUE);

  -- Students
  INSERT INTO users (id, email, password_hash, role, first_name, last_name,
                     first_name_ar, last_name_ar, phone, gender, department_id,
                     student_code, admission_year, is_email_verified)
  VALUES
    (u_student1, 'student.ahmed@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'student', 'Ahmed', 'Samir', 'أحمد', 'سمير',
     '+201100000001', 'male', dept_cs, '20240001', 2024, TRUE),

    (u_student2, 'student.nour@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'student', 'Nour', 'Khalil', 'نور', 'خليل',
     '+201100000002', 'female', dept_cs, '20240002', 2024, TRUE),

    (u_student3, 'student.yasser@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'student', 'Yasser', 'Fouad', 'ياسر', 'فؤاد',
     '+201100000003', 'male', dept_cs, '20230001', 2023, TRUE),

    (u_student4, 'student.layla@university.edu',
     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGzvzEi/BHvFKLkl3x5m.gRvdUy',
     'student', 'Layla', 'Mostafa', 'ليلى', 'مصطفى',
     '+201100000004', 'female', dept_cs, '20230002', 2023, TRUE);

  -- ===========================
  --  Assign dean and head
  -- ===========================
  UPDATE faculties   SET dean_id  = u_dean_eng WHERE id = fac_engineering;
  UPDATE departments SET head_id  = u_head_cs  WHERE id = dept_cs;

  -- ===========================
  --  SEMESTERS
  -- ===========================
  INSERT INTO semesters (id, name, academic_year, start_date, end_date,
                          reg_start, reg_end, drop_deadline, is_active)
  VALUES
    (sem_fall24,   'fall',   '2024-2025', '2024-09-15', '2025-01-15',
     '2024-08-01', '2024-09-10', '2024-10-15', FALSE),
    (sem_spring25, 'spring', '2024-2025', '2025-02-15', '2025-06-15',
     '2025-01-15', '2025-02-10', '2025-03-15', TRUE);

  -- ===========================
  --  COURSES
  -- ===========================
  INSERT INTO courses (id, department_id, code, title, title_ar, credit_hours, level) VALUES
    (c_prog1,  dept_cs, 'CS101', 'Introduction to Programming',  'مقدمة في البرمجة',       3, 1),
    (c_prog2,  dept_cs, 'CS102', 'Object-Oriented Programming',  'البرمجة كائنية التوجه', 3, 1),
    (c_ds,     dept_cs, 'CS201', 'Data Structures',              'هياكل البيانات',          3, 2),
    (c_db,     dept_cs, 'CS301', 'Database Systems',             'أنظمة قواعد البيانات',   3, 3),
    (c_calc1,  dept_math, 'MATH101', 'Calculus I',               'حساب التفاضل والتكامل', 3, 1);

  -- Prerequisites
  UPDATE courses SET prerequisite_id = c_prog1 WHERE id = c_prog2;
  UPDATE courses SET prerequisite_id = c_prog2 WHERE id = c_ds;
  UPDATE courses SET prerequisite_id = c_ds    WHERE id = c_db;

  -- ===========================
  --  COURSE OFFERINGS
  -- ===========================
  INSERT INTO course_offerings (id, course_id, semester_id, instructor_id, section,
                                  max_students, status)
  VALUES
    (off_prog1_fall, c_prog1, sem_fall24,   u_lect1, 'A', 40, 'completed'),
    (off_ds_fall,    c_ds,    sem_fall24,   u_prof1, 'A', 35, 'completed'),
    (off_db_spring,  c_db,    sem_spring25, u_prof2, 'A', 30, 'open');

  -- ===========================
  --  ENROLLMENTS
  -- ===========================
  INSERT INTO enrollments (student_id, offering_id, status,
                             grade_letter, grade_points, grade_numeric)
  VALUES
    (u_student1, off_prog1_fall, 'completed', 'A',  4.0,  95),
    (u_student2, off_prog1_fall, 'completed', 'B+', 3.3,  87),
    (u_student3, off_prog1_fall, 'completed', 'A-', 3.7,  91),
    (u_student4, off_prog1_fall, 'completed', 'B',  3.0,  82),

    (u_student3, off_ds_fall,    'completed', 'A',  4.0,  96),
    (u_student4, off_ds_fall,    'completed', 'B+', 3.3,  88),

    (u_student1, off_db_spring,  'active', NULL, NULL, NULL),
    (u_student2, off_db_spring,  'active', NULL, NULL, NULL),
    (u_student3, off_db_spring,  'active', NULL, NULL, NULL),
    (u_student4, off_db_spring,  'active', NULL, NULL, NULL);

  -- ===========================
  --  FINANCIAL ACCOUNTS + INVOICES
  -- ===========================
  INSERT INTO financial_accounts (id, student_id) VALUES
    (uuid_generate_v4(), u_student1),
    (uuid_generate_v4(), u_student2),
    (uuid_generate_v4(), u_student3),
    (uuid_generate_v4(), u_student4);

  SELECT id INTO acc1 FROM financial_accounts WHERE student_id = u_student1;
  SELECT id INTO acc2 FROM financial_accounts WHERE student_id = u_student2;

  INSERT INTO invoices (id, account_id, semester_id, title, amount, due_date,
                         issued_by, status)
  VALUES
    (uuid_generate_v4(), acc1, sem_spring25, 'Tuition Fee — Spring 2025',
     15000, '2025-03-01', u_accountant, 'paid'),
    (uuid_generate_v4(), acc2, sem_spring25, 'Tuition Fee — Spring 2025',
     15000, '2025-03-01', u_accountant, 'pending');

  -- ===========================
  --  NOTIFICATIONS (sample)
  -- ===========================
  INSERT INTO notifications (user_id, type, title, body, action_url) VALUES
    (u_student1, 'grade_posted',
     'Grade Posted',
     'Your grade for CS101 has been posted: A',
     '/enrollments/my'),

    (u_student1, 'payment_confirmed',
     'Payment Confirmed',
     'Your tuition fee payment of EGP 15,000 has been confirmed.',
     '/payments/my/invoices'),

    (u_student2, 'assignment_due',
     'Assignment Due Soon',
     'Database Systems — Assignment 1 is due in 48 hours.',
     '/assignments/my/pending'),

    (u_student2, 'payment_due',
     'Invoice Pending',
     'Tuition fee of EGP 15,000 is due on March 1st.',
     '/payments/my/invoices');

  -- ===========================
  --  SAMPLE ANNOUNCEMENT
  -- ===========================
  INSERT INTO announcements (author_id, title, body, is_pinned)
  VALUES (u_admin,
          'Welcome to Spring 2025 Semester!',
          'We welcome all students and staff to the Spring 2025 semester. Registration is open until February 10th.',
          TRUE);

END $$;
