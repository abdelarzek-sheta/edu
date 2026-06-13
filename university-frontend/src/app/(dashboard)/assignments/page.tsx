'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Seal, Skeleton, EmptyState } from '@/components/ui/card';
import { Assignment } from '@/types';
import { useAuthStore } from '@/lib/auth-store';

export default function AssignmentsPage() {
  const user = useAuthStore((s) => s.user);
  const isStudent = user?.role === 'student';

  const { data: pending, isLoading: pendingLoading } = useQuery({
    queryKey: ['assignments', 'pending'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Assignment[]>>('/assignments/my/pending');
      return data.data;
    },
    enabled: isStudent,
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Assignments</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {isStudent ? 'Track and submit your coursework' : 'Manage assignments across your courses'}
        </p>
      </div>

      {isStudent && (
        <Card>
          <CardBody className="p-0">
            {pendingLoading ? (
              <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
            ) : pending?.length ? (
              <div className="divide-y divide-slate-100">
                {pending.map((a) => (
                  <AssignmentRow key={a.id} assignment={a} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<CheckCircle2 className="h-8 w-8" />}
                title="All caught up!"
                description="You have no pending assignments right now."
              />
            )}
          </CardBody>
        </Card>
      )}

      {!isStudent && (
        <EmptyState
          icon={<ClipboardList className="h-8 w-8" />}
          title="Browse a course offering"
          description="Open a course offering and go to the Assignments tab to create or grade assignments."
        />
      )}
    </div>
  );
}

function AssignmentRow({ assignment }: { assignment: Assignment }) {
  const due = new Date(assignment.dueDate);
  const now = new Date();
  const hoursLeft = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
  const urgent = hoursLeft <= 24;

  return (
    <Link href={`/assignments/${assignment.id}`} className="ledger-row flex items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-start gap-3 min-w-0">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${urgent ? 'bg-rose/10 text-rose' : 'bg-navy-50 text-navy-500'}`}>
          {urgent ? <AlertCircle className="h-4.5 w-4.5" /> : <Clock className="h-4.5 w-4.5" />}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink truncate">{assignment.title}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Due {due.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Seal color="slate" className="text-[10px] py-0.5 px-1.5">{assignment.type}</Seal>
        <Seal color={urgent ? 'rose' : 'gold'} className="text-[10px] py-0.5 px-1.5">
          {assignment.maxPoints} pts
        </Seal>
      </div>
    </Link>
  );
}
