import {
  LayoutDashboard, BookOpen, GraduationCap, ClipboardList,
  Calendar, MessageSquare, Wallet, FileText, Bell, Users,
  Building2, Video, BarChart3,
} from 'lucide-react';
import { UserRole } from '@/types';

export interface NavItem {
  label: string;
  labelAr: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Minimum role from ROLE_HIERARCHY required to see this item. Omit for "any". */
  minRole?: UserRole;
  /** Only show for these exact roles (overrides minRole) */
  exactRoles?: UserRole[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard', labelAr: 'الرئيسية',
    href: '/dashboard', icon: LayoutDashboard,
  },
  {
    label: 'Courses', labelAr: 'المقررات',
    href: '/courses', icon: BookOpen,
  },
  {
    label: 'My Grades', labelAr: 'درجاتي',
    href: '/enrollments/my', icon: GraduationCap,
    exactRoles: ['student'],
  },
  {
    label: 'Assignments', labelAr: 'الواجبات',
    href: '/assignments', icon: ClipboardList,
  },
  {
    label: 'Schedule', labelAr: 'الجدول',
    href: '/schedule', icon: Calendar,
  },
  {
    label: 'Meetings', labelAr: 'الاجتماعات',
    href: '/meetings', icon: Video,
  },
  {
    label: 'Messages', labelAr: 'الرسائل',
    href: '/messaging', icon: MessageSquare,
  },
  {
    label: 'Payments', labelAr: 'المالية',
    href: '/payments/my', icon: Wallet,
    exactRoles: ['student'],
  },
  {
    label: 'Student Affairs', labelAr: 'شئون الطلاب',
    href: '/student-affairs', icon: FileText,
  },
  {
    label: 'Users', labelAr: 'المستخدمون',
    href: '/users', icon: Users,
    minRole: 'dept_head',
  },
  {
    label: 'Departments', labelAr: 'الأقسام',
    href: '/departments', icon: Building2,
    minRole: 'dept_head',
  },
  {
    label: 'Reports', labelAr: 'التقارير',
    href: '/reports', icon: BarChart3,
    minRole: 'accountant',
  },
  {
    label: 'Notifications', labelAr: 'الإشعارات',
    href: '/notifications', icon: Bell,
  },
];
