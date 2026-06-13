'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { FileText, Plus, ChevronRight } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Seal, Skeleton, EmptyState, requestStatusColor } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StudentRequest } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole } from '@/types';

const REQUEST_TYPE_LABELS: Record<string, string> = {
  enrollment_cert: 'Enrollment Certificate',
  transcript: 'Official Transcript',
  graduation_cert: 'Graduation Certificate',
  excuse_letter: 'Excuse Letter',
  deferral: 'Semester Deferral',
  withdrawal: 'Course Withdrawal',
  id_replacement: 'ID Card Replacement',
  other: 'Other Request',
};

export default function StudentAffairsPage() {
  const user = useAuthStore((s) => s.user);
  const isStaff = user && hasMinRole(user.role, 'student_affairs') && user.role !== 'student';

  const { data: requests, isLoading } = useQuery({
    queryKey: ['student-affairs', 'requests', isStaff ? 'all' : 'my'],
    queryFn: async () => {
      const endpoint = isStaff ? '/student-affairs/requests' : '/student-affairs/requests/my';
      const { data } = await apiClient.get<ApiResponse<StudentRequest[]>>(endpoint);
      return data.data;
    },
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Student Affairs</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isStaff ? 'Review and respond to student requests' : 'Submit and track your requests'}
          </p>
        </div>
        {!isStaff && (
          <Link href="/student-affairs/new">
            <Button size="sm"><Plus className="h-4 w-4" /> New Request</Button>
          </Link>
        )}
      </div>

      <Card>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : requests?.length ? (
            <div className="divide-y divide-slate-100">
              {requests.map((r) => (
                <Link
                  key={r.id}
                  href={`/student-affairs/${r.id}`}
                  className="ledger-row flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Seal color="slate" className="text-[10px] py-0.5 px-1.5">
                        {REQUEST_TYPE_LABELS[r.type] ?? r.type}
                      </Seal>
                    </div>
                    <p className="text-sm font-medium text-ink truncate">{r.subject}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Seal color={requestStatusColor(r.status)} className="text-[10px]">{r.status.replace('_', ' ')}</Seal>
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="h-8 w-8" />}
              title={isStaff ? 'No requests to review' : 'No requests yet'}
              description={isStaff ? 'New student requests will appear here.' : 'Submit a request for transcripts, certificates, and more.'}
              action={!isStaff && (
                <Link href="/student-affairs/new">
                  <Button size="sm"><Plus className="h-4 w-4" /> New Request</Button>
                </Link>
              )}
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
