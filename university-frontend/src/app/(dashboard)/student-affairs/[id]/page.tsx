'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, FileText, MessageSquare } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, requestStatusColor } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, Textarea, Label } from '@/components/ui/input';
import { StudentRequest } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole } from '@/types';

const STATUS_OPTIONS = ['pending', 'in_review', 'approved', 'rejected', 'completed'];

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

// Tracking steps shown as a vertical timeline
const TRACK_STEPS = [
  { key: 'pending', label: 'Submitted' },
  { key: 'in_review', label: 'Under Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'completed', label: 'Completed' },
];

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isStaff = user && hasMinRole(user.role, 'student_affairs') && user.role !== 'student';

  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');

  const { data: request, isLoading } = useQuery({
    queryKey: ['student-affairs', 'requests', params.id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<StudentRequest>>(`/student-affairs/requests/${params.id}/track`);
      return data.data;
    },
  });

  const respondMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.patch<ApiResponse<StudentRequest>>(
        `/student-affairs/requests/${params.id}/respond`,
        { status, responseNote: note },
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-affairs', 'requests', params.id] });
      setNote('');
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!request) return null;

  const currentStepIdx = request.status === 'rejected'
    ? TRACK_STEPS.length // special-case
    : TRACK_STEPS.findIndex((s) => s.key === request.status);

  return (
    <div className="space-y-6 animate-fade-up max-w-2xl">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <Card className="p-6">
        <div className="flex items-start justify-between mb-3">
          <Seal color="slate">{REQUEST_TYPE_LABELS[request.type] ?? request.type}</Seal>
          <Seal color={requestStatusColor(request.status)}>{request.status.replace('_', ' ')}</Seal>
        </div>
        <h1 className="font-display text-xl font-semibold text-ink mb-2">{request.subject}</h1>
        {request.body && <p className="text-sm text-slate-600 leading-relaxed mb-4">{request.body}</p>}
        <p className="text-xs text-slate-400">
          Submitted {new Date(request.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </Card>

      {/* Tracking timeline */}
      {request.status !== 'rejected' ? (
        <Card>
          <CardHeader><CardTitle>Status</CardTitle></CardHeader>
          <CardBody>
            <div className="space-y-0">
              {TRACK_STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                const isLast = idx === TRACK_STEPS.length - 1;
                return (
                  <div key={step.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`h-3 w-3 rounded-full border-2 ${done ? 'bg-forest border-forest' : 'border-slate-300'}`} />
                      {!isLast && <div className={`w-0.5 flex-1 ${done ? 'bg-forest' : 'bg-slate-200'}`} style={{ minHeight: '28px' }} />}
                    </div>
                    <p className={`text-sm pb-7 ${done ? 'text-ink font-medium' : 'text-slate-400'}`}>{step.label}</p>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody>
            <p className="text-sm text-rose font-medium">This request was rejected.</p>
          </CardBody>
        </Card>
      )}

      {/* Response note */}
      {request.responseNote && (
        <Card>
          <CardHeader><CardTitle>Response from Staff</CardTitle></CardHeader>
          <CardBody>
            <div className="flex items-start gap-2 text-sm text-slate-600">
              <MessageSquare className="h-4 w-4 mt-0.5 shrink-0 text-slate-400" />
              <p>{request.responseNote}</p>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Staff response form */}
      {isStaff && (
        <Card>
          <CardHeader><CardTitle>Respond to Request</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <div>
              <Label htmlFor="status">Update Status</Label>
              <Select id="status" value={status || request.status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="note">Note to Student</Label>
              <Textarea
                id="note"
                rows={3}
                placeholder="Add a note explaining the update…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <Button
              onClick={() => respondMutation.mutate()}
              loading={respondMutation.isPending}
              disabled={!status && !note}
            >
              <FileText className="h-4 w-4" /> Save Response
            </Button>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
