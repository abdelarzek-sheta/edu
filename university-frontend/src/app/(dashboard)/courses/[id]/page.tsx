'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Users, Calendar, MapPin, ChevronRight } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, EmptyState } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Course, CourseOffering } from '@/types';

export default function CourseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['courses', params.id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Course>>(`/courses/${params.id}`);
      return data.data;
    },
  });

  const { data: offerings, isLoading: offeringsLoading } = useQuery({
    queryKey: ['courses', params.id, 'offerings'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<CourseOffering[]>>(`/courses/${params.id}/offerings`);
      return data.data;
    },
  });

  if (courseLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="space-y-6 animate-fade-up">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to catalog
      </button>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <Seal color={course.isElective ? 'gold' : 'ink'} className="text-sm">{course.code}</Seal>
          <span className="text-xs font-mono text-slate-400">{course.creditHours} credit hours</span>
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink mb-2">{course.title}</h1>
        {course.titleAr && <p className="text-slate-500 font-arabic mb-3">{course.titleAr}</p>}
        <p className="text-sm text-slate-600 leading-relaxed">
          {course.description || 'No description provided for this course.'}
        </p>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
          {course.level && <span>Level {course.level}</span>}
          {course.isElective && <span className="text-gold font-medium">Elective course</span>}
          {course.prerequisiteId && <span>Has prerequisite</span>}
        </div>
      </Card>

      {/* Offerings / sections */}
      <Card>
        <CardHeader>
          <CardTitle>Sections This Semester</CardTitle>
        </CardHeader>
        <CardBody className="p-0">
          {offeringsLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : offerings?.length ? (
            <div className="divide-y divide-slate-100">
              {offerings.map((o) => (
                <Link
                  key={o.id}
                  href={`/courses/${course.id}/offerings/${o.id}`}
                  className="ledger-row flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-ink">Section {o.section}</p>
                      <Seal color={o.status === 'open' ? 'forest' : 'slate'} className="text-[10px] py-0.5 px-1.5">
                        {o.status}
                      </Seal>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {o.enrolledCount}/{o.maxStudents} enrolled
                      </span>
                      {o.scheduleInfo && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {o.scheduleInfo.days?.join(', ')} · {o.scheduleInfo.time}
                        </span>
                      )}
                      {o.room && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {o.room}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No sections offered"
              description="This course is not currently offered this semester."
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
