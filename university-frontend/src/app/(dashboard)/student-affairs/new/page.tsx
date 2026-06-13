'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { StudentRequest } from '@/types';

const REQUEST_TYPES = [
  { value: 'enrollment_cert', label: 'Enrollment Certificate', desc: 'Proof of current enrollment status' },
  { value: 'transcript', label: 'Official Transcript', desc: 'Sealed copy of your academic record' },
  { value: 'graduation_cert', label: 'Graduation Certificate', desc: 'Official degree certificate' },
  { value: 'excuse_letter', label: 'Excuse Letter', desc: 'Medical or personal absence excuse' },
  { value: 'deferral', label: 'Semester Deferral', desc: 'Postpone enrollment to a future semester' },
  { value: 'withdrawal', label: 'Course Withdrawal', desc: 'Withdraw from a registered course' },
  { value: 'id_replacement', label: 'ID Card Replacement', desc: 'Replace a lost or damaged student ID' },
  { value: 'other', label: 'Other', desc: 'Any other request for Student Affairs' },
] as const;

const schema = z.object({
  type: z.string().min(1, 'Select a request type'),
  subject: z.string().min(5, 'Enter a brief subject'),
  body: z.string().min(10, 'Please provide more detail (at least 10 characters)'),
});

type FormData = z.infer<typeof schema>;

export default function NewRequestPage() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const selectedType = watch('type');

  const mutation = useMutation({
    mutationFn: async (values: FormData) => {
      const { data } = await apiClient.post<ApiResponse<StudentRequest>>('/student-affairs/requests', values);
      return data.data;
    },
    onSuccess: (request) => {
      router.push(`/student-affairs/${request.id}`);
    },
  });

  return (
    <div className="space-y-6 animate-fade-up max-w-xl">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">New Request</h1>
        <p className="text-sm text-slate-500 mt-0.5">Submit a request to the Student Affairs office</p>
      </div>

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
            <div>
              <Label htmlFor="type">Request Type</Label>
              <Select id="type" error={errors.type?.message} {...register('type')}>
                <option value="">Select a request type…</option>
                {REQUEST_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
              {selectedType && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {REQUEST_TYPES.find((t) => t.value === selectedType)?.desc}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="Brief summary of your request"
                error={errors.subject?.message}
                {...register('subject')}
              />
            </div>

            <div>
              <Label htmlFor="body">Details</Label>
              <Textarea
                id="body"
                rows={5}
                placeholder="Provide any additional details that will help us process your request…"
                error={errors.body?.message}
                {...register('body')}
              />
            </div>

            {mutation.isError && (
              <p className="text-sm text-rose">Could not submit your request. Please try again.</p>
            )}

            <div className="flex gap-3">
              <Button type="submit" loading={mutation.isPending}>Submit Request</Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
