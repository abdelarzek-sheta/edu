'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Clock, FileText, Upload, CheckCircle2,
  Download, MessageSquare, Users,
} from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, EmptyState } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea, Label } from '@/components/ui/input';
import { Assignment, AssignmentSubmission } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole } from '@/types';

export default function AssignmentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isStaff = user && hasMinRole(user.role, 'lecturer');

  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const { data: assignment, isLoading } = useQuery({
    queryKey: ['assignments', params.id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Assignment>>(`/assignments/${params.id}`);
      return data.data;
    },
  });

  // Student's own submission (if any)
  const { data: mySubmission } = useQuery({
    queryKey: ['assignments', params.id, 'my-submission'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<AssignmentSubmission | null>>(
        `/assignments/${params.id}/submissions/me`,
      );
      return data.data;
    },
    enabled: !isStaff,
  });

  // All submissions (staff)
  const { data: submissions, isLoading: submissionsLoading } = useQuery({
    queryKey: ['assignments', params.id, 'submissions'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<AssignmentSubmission[]>>(
        `/assignments/${params.id}/submissions`,
      );
      return data.data;
    },
    enabled: !!isStaff,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const form = new FormData();
      if (file) form.append('file', file);
      if (notes) form.append('notes', notes);
      const { data } = await apiClient.post(`/assignments/${params.id}/submit`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments', params.id, 'my-submission'] });
      queryClient.invalidateQueries({ queryKey: ['assignments', 'pending'] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!assignment) return null;

  const due = new Date(assignment.dueDate);
  const isPastDue = due.getTime() < Date.now();

  return (
    <div className="space-y-6 animate-fade-up max-w-3xl">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <Seal color="slate">{assignment.type}</Seal>
          <Seal color={isPastDue ? 'rose' : 'gold'}>
            {assignment.maxPoints} pts{assignment.weightPercent ? ` · ${assignment.weightPercent}%` : ''}
          </Seal>
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink mb-3">{assignment.title}</h1>

        <div className="flex items-center gap-1.5 text-sm text-slate-500 mb-4">
          <Clock className="h-4 w-4" />
          Due {due.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
          {isPastDue && <span className="text-rose font-medium ml-1">· Past due</span>}
        </div>

        {assignment.description && (
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {assignment.description}
          </p>
        )}

        {assignment.attachmentUrl && (
          <a
            href={assignment.attachmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline"
          >
            <FileText className="h-4 w-4" /> Download instructions
          </a>
        )}

        {assignment.allowLate && (
          <p className="mt-3 text-xs text-slate-400">Late submissions are accepted with a penalty.</p>
        )}
      </Card>

      {/* Student: submission area */}
      {!isStaff && (
        <Card>
          <CardHeader><CardTitle>Your Submission</CardTitle></CardHeader>
          <CardBody>
            {mySubmission ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-forest">
                  <CheckCircle2 className="h-5 w-5" />
                  <p className="text-sm font-medium">
                    Submitted {new Date(mySubmission.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>

                {mySubmission.fileUrl && (
                  <a
                    href={mySubmission.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-ink underline"
                  >
                    <Download className="h-4 w-4" /> View your file
                  </a>
                )}

                {mySubmission.status === 'graded' && (
                  <div className="rounded-md border border-slate-200 bg-navy-50 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-ink">Grade</p>
                      <Seal color={
                        (mySubmission.pointsAwarded ?? 0) / assignment.maxPoints >= 0.85 ? 'forest'
                        : (mySubmission.pointsAwarded ?? 0) / assignment.maxPoints >= 0.6 ? 'gold'
                        : 'rose'
                      }>
                        {mySubmission.pointsAwarded} / {assignment.maxPoints}
                      </Seal>
                    </div>
                    {mySubmission.feedback && (
                      <div className="flex items-start gap-2 text-sm text-slate-600">
                        <MessageSquare className="h-4 w-4 mt-0.5 shrink-0 text-slate-400" />
                        <p>{mySubmission.feedback}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="file">Upload file</Label>
                  <input
                    id="file"
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-sm text-slate-500 rounded-md border border-slate-200 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-ink file:text-paper file:text-sm file:font-medium file:cursor-pointer cursor-pointer"
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    rows={3}
                    placeholder="Add any notes for your instructor…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => submitMutation.mutate()}
                  loading={submitMutation.isPending}
                  disabled={!file}
                >
                  <Upload className="h-4 w-4" /> Submit Assignment
                </Button>
                {submitMutation.isError && (
                  <p className="text-sm text-rose">Could not submit. Please try again.</p>
                )}
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Staff: all submissions */}
      {isStaff && (
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Submissions</CardTitle>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {submissions?.length ?? 0} submitted
            </span>
          </CardHeader>
          <CardBody className="p-0">
            {submissionsLoading ? (
              <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : submissions?.length ? (
              <div className="divide-y divide-slate-100">
                {submissions.map((s: any) => (
                  <div key={s.id} className="ledger-row flex items-center justify-between gap-4 px-5 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">
                        {s.student?.firstName} {s.student?.lastName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(s.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {s.pointsAwarded != null ? (
                        <Seal color="forest">{s.pointsAwarded}/{assignment.maxPoints}</Seal>
                      ) : (
                        <Seal color="gold" className="text-[10px]">{s.status}</Seal>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<FileText className="h-8 w-8" />}
                title="No submissions yet"
                description="Submissions from students will appear here."
              />
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
