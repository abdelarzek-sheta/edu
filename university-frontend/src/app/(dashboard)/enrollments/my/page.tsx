'use client';

import { useQuery } from '@tanstack/react-query';
import { GraduationCap, Download, TrendingUp } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, EmptyState, enrollmentStatusColor } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Enrollment } from '@/types';

interface GpaBySemester {
  semesterId: string;
  semesterLabel: string;
  gpa: number;
  creditHours: number;
}

export default function MyEnrollmentsPage() {
  const { data: enrollments, isLoading } = useQuery({
    queryKey: ['enrollments', 'my'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Enrollment[]>>('/enrollments/my');
      return data.data;
    },
  });

  const { data: gpaHistory, isLoading: gpaLoading } = useQuery({
    queryKey: ['enrollments', 'gpa', 'history'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<GpaBySemester[]>>('/enrollments/my/gpa');
      return data.data;
    },
  });

  // Group enrollments by semester (best-effort using offering data if present)
  const completed = enrollments?.filter((e) => e.status === 'completed') ?? [];
  const active = enrollments?.filter((e) => e.status === 'active') ?? [];

  const cumulativeGpa = gpaHistory?.length
    ? gpaHistory[gpaHistory.length - 1]?.gpa
    : null;

  const totalCredits = completed.reduce((sum, e) => sum + (e.offering?.course?.creditHours ?? 0), 0);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">My Academic Record</h1>
          <p className="text-sm text-slate-500 mt-0.5">Grades, GPA, and full transcript</p>
        </div>
        <a href="/api/v1/enrollments/my/transcript" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Download Transcript
          </Button>
        </a>
      </div>

      {/* GPA summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gold/15 text-gold mb-3">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          <p className="text-xs font-medium text-slate-500 mb-1">Cumulative GPA</p>
          {gpaLoading ? <Skeleton className="h-7 w-16" /> : (
            <p className="font-display text-2xl font-semibold text-ink">
              {cumulativeGpa?.toFixed(2) ?? '0.00'} <span className="text-sm text-slate-400">/ 4.00</span>
            </p>
          )}
        </Card>
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-ink/5 text-ink mb-3">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
          <p className="text-xs font-medium text-slate-500 mb-1">Credits Completed</p>
          {isLoading ? <Skeleton className="h-7 w-16" /> : (
            <p className="font-display text-2xl font-semibold text-ink">{totalCredits}</p>
          )}
        </Card>
        <Card className="p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-forest/10 text-forest mb-3">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          <p className="text-xs font-medium text-slate-500 mb-1">Active Enrollments</p>
          {isLoading ? <Skeleton className="h-7 w-16" /> : (
            <p className="font-display text-2xl font-semibold text-ink">{active.length}</p>
          )}
        </Card>
      </div>

      {/* GPA by semester */}
      {!!gpaHistory?.length && (
        <Card>
          <CardHeader><CardTitle>GPA by Semester</CardTitle></CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-slate-100">
              {gpaHistory.map((g) => (
                <div key={g.semesterId} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{g.semesterLabel}</p>
                    <p className="text-xs text-slate-500">{g.creditHours} credit hours</p>
                  </div>
                  <Seal color={g.gpa >= 3.5 ? 'forest' : g.gpa >= 2 ? 'gold' : 'rose'}>
                    GPA {g.gpa.toFixed(2)}
                  </Seal>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Current semester */}
      <Card>
        <CardHeader><CardTitle>Current Semester</CardTitle></CardHeader>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : active.length ? (
            <EnrollmentTable enrollments={active} showGrade={false} />
          ) : (
            <EmptyState title="No active enrollments" description="You're not currently enrolled in any courses." />
          )}
        </CardBody>
      </Card>

      {/* Completed courses */}
      <Card>
        <CardHeader><CardTitle>Completed Courses</CardTitle></CardHeader>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : completed.length ? (
            <EnrollmentTable enrollments={completed} showGrade />
          ) : (
            <EmptyState
              icon={<GraduationCap className="h-8 w-8" />}
              title="No completed courses yet"
              description="Your grades will appear here once a semester is finished."
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}

function EnrollmentTable({ enrollments, showGrade }: { enrollments: Enrollment[]; showGrade: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
            <th className="px-5 py-2.5 font-medium">Course</th>
            <th className="px-5 py-2.5 font-medium">Credits</th>
            {showGrade && <th className="px-5 py-2.5 font-medium">Grade</th>}
            {showGrade && <th className="px-5 py-2.5 font-medium">Score</th>}
            <th className="px-5 py-2.5 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {enrollments.map((e) => (
            <tr key={e.id} className="ledger-row">
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <Seal color="ink" className="text-[10px] py-0.5 px-1.5">{e.offering?.course?.code}</Seal>
                  <span className="font-medium text-ink">{e.offering?.course?.title}</span>
                </div>
              </td>
              <td className="px-5 py-3 text-slate-500">{e.offering?.course?.creditHours}</td>
              {showGrade && (
                <td className="px-5 py-3">
                  {e.gradeLetter ? (
                    <Seal color={
                      ['A+','A','A-'].includes(e.gradeLetter) ? 'forest'
                      : ['F','W'].includes(e.gradeLetter) ? 'rose'
                      : 'gold'
                    }>
                      {e.gradeLetter}
                    </Seal>
                  ) : '—'}
                </td>
              )}
              {showGrade && <td className="px-5 py-3 text-slate-500">{e.gradeNumeric ?? '—'}</td>}
              <td className="px-5 py-3">
                <Seal color={enrollmentStatusColor(e.status)} className="text-[10px]">{e.status}</Seal>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
