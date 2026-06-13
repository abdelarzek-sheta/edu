'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  GraduationCap, BookOpen, ClipboardList, Wallet,
  ArrowUpRight, Calendar, TrendingUp,
} from 'lucide-react';
import { useAuthStore } from '@/lib/auth-store';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton } from '@/components/ui/card';
import { ROLE_LABELS, Enrollment, Assignment } from '@/types';
import { AnnouncementsFeed } from '@/components/dashboard/announcements-feed';
import { UpcomingSchedule } from '@/components/dashboard/upcoming-schedule';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  const isStudent = user.role === 'student';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-gold mb-1">
            {ROLE_LABELS[user.role]?.en}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            Welcome back, {user.firstName}
          </h1>
        </div>
        <p className="text-sm text-slate-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {isStudent ? <StudentDashboard /> : <StaffDashboard />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────
function StudentDashboard() {
  const { data: gpaData, isLoading: gpaLoading } = useQuery({
    queryKey: ['enrollments', 'gpa'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<{ gpa: number; creditsCompleted: number }>>(
        '/enrollments/my/gpa',
      );
      return data.data;
    },
  });

  const { data: enrollments, isLoading: enrollLoading } = useQuery({
    queryKey: ['enrollments', 'my'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Enrollment[]>>('/enrollments/my');
      return data.data;
    },
  });

  const { data: pending, isLoading: pendingLoading } = useQuery({
    queryKey: ['assignments', 'pending'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Assignment[]>>('/assignments/my/pending');
      return data.data;
    },
  });

  const { data: financial } = useQuery({
    queryKey: ['payments', 'account'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<{ balance: number; currency: string }>>(
        '/payments/my/account',
      );
      return data.data;
    },
  });

  const activeCourses = enrollments?.filter((e) => e.status === 'active').length ?? 0;

  return (
    <>
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={GraduationCap}
          label="Current GPA"
          value={gpaLoading ? null : (gpaData?.gpa?.toFixed(2) ?? '—')}
          sub={gpaLoading ? undefined : `${gpaData?.creditsCompleted ?? 0} credits completed`}
          color="gold"
        />
        <StatCard
          icon={BookOpen}
          label="Active Courses"
          value={enrollLoading ? null : String(activeCourses)}
          sub="This semester"
          color="ink"
          href="/enrollments/my"
        />
        <StatCard
          icon={ClipboardList}
          label="Pending Assignments"
          value={pendingLoading ? null : String(pending?.length ?? 0)}
          sub="Due soon"
          color="rose"
          href="/assignments"
        />
        <StatCard
          icon={Wallet}
          label="Account Balance"
          value={financial ? `${financial.currency} ${Math.abs(financial.balance).toLocaleString()}` : null}
          sub={financial && financial.balance < 0 ? 'Outstanding' : 'Up to date'}
          color={financial && financial.balance < 0 ? 'rose' : 'forest'}
          href="/payments/my"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Current enrollments */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>My Courses This Semester</CardTitle>
              <Link href="/enrollments/my" className="text-xs font-medium text-slate-500 hover:text-ink flex items-center gap-1">
                View transcript <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardBody className="p-0">
              {enrollLoading ? (
                <div className="p-5 space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {enrollments?.filter((e) => e.status === 'active').map((e) => (
                    <div key={e.id} className="ledger-row flex items-center justify-between gap-4 px-5 py-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">
                          {e.offering?.course?.title ?? 'Course'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {e.offering?.course?.creditHours} credit hours · Section {e.offering?.section}
                        </p>
                      </div>
                      <Seal color="gold">{e.offering?.course?.code}</Seal>
                    </div>
                  ))}
                  {enrollments?.filter((e) => e.status === 'active').length === 0 && (
                    <p className="px-5 py-8 text-center text-sm text-slate-500">
                      You&apos;re not enrolled in any courses this semester.
                    </p>
                  )}
                </div>
              )}
            </CardBody>
          </Card>

          <AnnouncementsFeed />
        </div>

        <div className="space-y-6">
          <UpcomingSchedule />

          {/* Pending assignments */}
          <Card>
            <CardHeader>
              <CardTitle>Due Soon</CardTitle>
            </CardHeader>
            <CardBody className="p-0">
              {pendingLoading ? (
                <div className="p-5 space-y-3">
                  {[1, 2].map((i) => <Skeleton key={i} className="h-12" />)}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pending?.slice(0, 4).map((a) => (
                    <Link
                      key={a.id}
                      href={`/assignments/${a.id}`}
                      className="ledger-row flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{a.title}</p>
                        <p className="text-xs text-slate-500">
                          Due {new Date(a.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 shrink-0" />
                    </Link>
                  ))}
                  {pending?.length === 0 && (
                    <p className="px-5 py-8 text-center text-sm text-slate-500">
                      Nothing pending. You&apos;re all caught up!
                    </p>
                  )}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────
function StaffDashboard() {
  const { data: offerings, isLoading } = useQuery({
    queryKey: ['offerings', 'my'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<any[]>>('/courses/offerings/my');
      return data.data;
    },
  });

  const totalStudents = offerings?.reduce((sum, o) => sum + (o.enrolledCount ?? 0), 0) ?? 0;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="My Offerings"
          value={isLoading ? null : String(offerings?.length ?? 0)}
          sub="This semester"
          color="ink"
          href="/courses"
        />
        <StatCard
          icon={GraduationCap}
          label="Total Students"
          value={isLoading ? null : String(totalStudents)}
          sub="Across all sections"
          color="gold"
        />
        <StatCard
          icon={ClipboardList}
          label="Ungraded Submissions"
          value={null}
          sub="Check assignments"
          color="rose"
          href="/assignments"
        />
        <StatCard
          icon={TrendingUp}
          label="Avg. Attendance"
          value={null}
          sub="This week"
          color="forest"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>My Offerings</CardTitle>
              <Link href="/courses" className="text-xs font-medium text-slate-500 hover:text-ink flex items-center gap-1">
                Manage all <ArrowUpRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardBody className="p-0">
              {isLoading ? (
                <div className="p-5 space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {offerings?.map((o) => (
                    <Link
                      key={o.id}
                      href={`/courses/${o.courseId}/offerings/${o.id}`}
                      className="ledger-row flex items-center justify-between gap-4 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{o.course?.title}</p>
                        <p className="text-xs text-slate-500">
                          Section {o.section} · {o.enrolledCount}/{o.maxStudents} students
                        </p>
                      </div>
                      <Seal color="gold">{o.course?.code}</Seal>
                    </Link>
                  ))}
                  {offerings?.length === 0 && (
                    <p className="px-5 py-8 text-center text-sm text-slate-500">
                      No course offerings assigned to you yet.
                    </p>
                  )}
                </div>
              )}
            </CardBody>
          </Card>

          <AnnouncementsFeed />
        </div>

        <div className="space-y-6">
          <UpcomingSchedule />
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | null;
  sub?: string;
  color: 'ink' | 'gold' | 'rose' | 'forest';
  href?: string;
}) {
  const colorMap = {
    ink:    'bg-ink text-paper',
    gold:   'bg-gold/15 text-gold',
    rose:   'bg-rose/10 text-rose',
    forest: 'bg-forest/10 text-forest',
  };

  const content = (
    <Card className="p-5 hover:shadow-lift transition-shadow h-full">
      <div className="flex items-start justify-between mb-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-md ${colorMap[color]}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        {href && <ArrowUpRight className="h-4 w-4 text-slate-300" />}
      </div>
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      {value === null ? (
        <Skeleton className="h-7 w-16" />
      ) : (
        <p className="font-display text-2xl font-semibold text-ink">{value}</p>
      )}
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </Card>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
