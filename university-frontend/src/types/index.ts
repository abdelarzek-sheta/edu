// ─────────────────────────────────────────────────────────────────────────────
//  Core domain types — mirrors the backend schema (27 tables)
// ─────────────────────────────────────────────────────────────────────────────

export type UserRole =
  | 'super_admin'
  | 'faculty_dean'
  | 'dept_head'
  | 'professor'
  | 'assistant_prof'
  | 'lecturer'
  | 'teaching_asst'
  | 'student_affairs'
  | 'accountant'
  | 'it_support'
  | 'student';

export const ROLE_LABELS: Record<UserRole, { en: string; ar: string }> = {
  super_admin:     { en: 'Super Admin',      ar: 'رئيس الجامعة' },
  faculty_dean:    { en: 'Faculty Dean',     ar: 'عميد الكلية' },
  dept_head:       { en: 'Department Head',  ar: 'رئيس القسم' },
  professor:       { en: 'Professor',        ar: 'أستاذ' },
  assistant_prof:  { en: 'Assistant Prof.',  ar: 'أستاذ مساعد' },
  lecturer:        { en: 'Lecturer',         ar: 'محاضر' },
  teaching_asst:   { en: 'Teaching Asst.',   ar: 'معيد' },
  student_affairs: { en: 'Student Affairs',  ar: 'شئون الطلاب' },
  accountant:      { en: 'Accountant',       ar: 'محاسب' },
  it_support:      { en: 'IT Support',       ar: 'دعم تقني' },
  student:         { en: 'Student',          ar: 'طالب' },
};

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  firstNameAr?: string;
  lastNameAr?: string;
  phone?: string;
  avatarUrl?: string;
  departmentId?: string;
  studentCode?: string;
  staffCode?: string;
  academicTitle?: string;
  isActive: boolean;
  isEmailVerified: boolean;
}

export interface Faculty {
  id: string;
  name: string;
  nameAr?: string;
  code: string;
  description?: string;
  logoUrl?: string;
}

export interface Department {
  id: string;
  facultyId: string;
  name: string;
  nameAr?: string;
  code: string;
}

export type EnrollmentStatus = 'active' | 'dropped' | 'completed' | 'failed' | 'incomplete';
export type GradeLetter = 'A+'|'A'|'A-'|'B+'|'B'|'B-'|'C+'|'C'|'C-'|'D+'|'D'|'D-'|'F'|'W'|'I';
export type OfferingStatus = 'draft' | 'open' | 'closed' | 'completed' | 'cancelled';

export interface Course {
  id: string;
  departmentId: string;
  code: string;
  title: string;
  titleAr?: string;
  description?: string;
  creditHours: number;
  level?: number;
  prerequisiteId?: string;
  isElective: boolean;
}

export interface CourseOffering {
  id: string;
  courseId: string;
  course?: Course;
  semesterId: string;
  instructorId: string;
  instructor?: User;
  section: string;
  maxStudents: number;
  enrolledCount: number;
  room?: string;
  scheduleInfo?: { days: string[]; time: string };
  status: OfferingStatus;
  syllabusUrl?: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  offeringId: string;
  offering?: CourseOffering;
  status: EnrollmentStatus;
  gradeLetter?: GradeLetter;
  gradePoints?: number;
  gradeNumeric?: number;
  midtermGrade?: number;
  finalGrade?: number;
  enrolledAt: string;
}

export type AssignmentType = 'homework' | 'quiz' | 'project' | 'lab' | 'midterm' | 'final';
export type SubmissionStatus = 'submitted' | 'late' | 'graded' | 'returned';

export interface Assignment {
  id: string;
  offeringId: string;
  title: string;
  description?: string;
  type: AssignmentType;
  maxPoints: number;
  weightPercent?: number;
  dueDate: string;
  allowLate: boolean;
  attachmentUrl?: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  fileUrl?: string;
  notes?: string;
  status: SubmissionStatus;
  pointsAwarded?: number;
  feedback?: string;
  submittedAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Lecture {
  id: string;
  offeringId: string;
  title: string;
  description?: string;
  lectureDate: string;
  durationMins?: number;
  room?: string;
  isOnline: boolean;
  recordingUrl?: string;
}

export type MeetingPlatform = 'zoom' | 'jitsi' | 'teams';
export type MeetingStatus = 'scheduled' | 'live' | 'ended' | 'cancelled';

export interface Meeting {
  id: string;
  offeringId?: string;
  title: string;
  description?: string;
  platform: MeetingPlatform;
  joinUrl?: string;
  startTime: string;
  durationMins?: number;
  status: MeetingStatus;
}

export type ConversationType = 'direct' | 'group' | 'course';

export interface Conversation {
  id: string;
  type: ConversationType;
  title?: string;
  offeringId?: string;
  lastMessageAt?: string;
  unreadCount?: number;
  members?: User[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: User;
  content?: string;
  attachmentUrl?: string;
  attachmentType?: string;
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
}

export type InvoiceStatus = 'pending' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled' | 'refunded';

export interface Invoice {
  id: string;
  accountId: string;
  semesterId?: string;
  title: string;
  description?: string;
  amount: number;
  discount: number;
  amountDue: number;
  amountPaid: number;
  status: InvoiceStatus;
  dueDate: string;
}

export type StudentRequestType =
  | 'enrollment_cert' | 'transcript' | 'graduation_cert' | 'excuse_letter'
  | 'deferral' | 'withdrawal' | 'id_replacement' | 'other';

export type RequestStatus = 'pending' | 'in_review' | 'approved' | 'rejected' | 'completed';

export interface StudentRequest {
  id: string;
  studentId: string;
  type: StudentRequestType;
  subject: string;
  body?: string;
  status: RequestStatus;
  responseNote?: string;
  createdAt: string;
}

export type NotificationType =
  | 'grade_posted' | 'assignment_due' | 'assignment_graded'
  | 'enrollment_confirmed' | 'payment_due' | 'payment_confirmed'
  | 'meeting_scheduled' | 'message_received' | 'request_update'
  | 'announcement' | 'system';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body?: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ScheduleSlot {
  offeringId: string;
  course: Course;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room?: string;
  instructorName?: string;
}

// ── Role hierarchy helpers ──────────────────────────────────────────────
export const ROLE_HIERARCHY: UserRole[] = [
  'student',
  'teaching_asst',
  'lecturer',
  'assistant_prof',
  'professor',
  'student_affairs',
  'accountant',
  'it_support',
  'dept_head',
  'faculty_dean',
  'super_admin',
];

export function hasMinRole(userRole: UserRole, minRole: UserRole): boolean {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(minRole);
}

export function isStaff(role: UserRole): boolean {
  return role !== 'student';
}
