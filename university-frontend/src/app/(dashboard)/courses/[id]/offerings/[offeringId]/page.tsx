'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Users, FileText, Video, ClipboardList,
  CalendarCheck, Download, Play, ExternalLink, Plus,
} from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Seal, Skeleton, EmptyState, enrollmentStatusColor } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole, CourseOffering, Lecture, Assignment, Enrollment } from '@/types';

export default function OfferingDetailPage() {
  const params = useParams<{ id: string; offeringId: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isStaff = user && hasMinRole(user.role, 'lecturer');

  const { data: offering, isLoading } = useQuery({
    queryKey: ['offerings', params.offeringId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<CourseOffering>>(
        `/courses/${params.id}/offerings/${params.offeringId}`,
      );
      return data.data;
    },
  });

  const { data: lectures, isLoading: lecturesLoading } = useQuery({
    queryKey: ['lectures', params.offeringId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Lecture[]>>(`/lectures/offering/${params.offeringId}`);
      return data.data;
    },
  });

  const { data: assignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ['assignments', 'offering', params.offeringId],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Assignment[]>>(`/assignments/offering/${params.offeringId}`);
      return data.data;
    },
  });

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['offerings', params.offeringId, 'students'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Enrollment[]>>(
        `/courses/offerings/${params.offeringId}/students`,
      );
      return data.data;
    },
    enabled: !!isStaff,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!offering) return null;

  return (
    <div className="space-y-6 animate-fade-up">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to course
      </button>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <Seal color="ink" className="text-sm">{offering.course?.code} · Section {offering.section}</Seal>
          <Seal color={offering.status === 'open' ? 'forest' : 'slate'} className="text-[10px]">
            {offering.status}
          </Seal>
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink mb-3">{offering.course?.title}</h1>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" /> {offering.enrolledCount}/{offering.maxStudents} students
          </span>
          {offering.instructor && (
            <span>
              Instructor: {offering.instructor.firstName} {offering.instructor.lastName}
            </span>
          )}
          {offering.scheduleInfo && (
            <span>{offering.scheduleInfo.days?.join(', ')} · {offering.scheduleInfo.time}</span>
          )}
          {offering.room && <span>Room {offering.room}</span>}
        </div>

        {offering.syllabusUrl && (
          <a
            href={offering.syllabusUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline"
          >
            <FileText className="h-4 w-4" /> View Syllabus
          </a>
        )}
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="lectures">
        <TabsList>
          <TabsTrigger value="lectures">Lectures & Materials</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          {isStaff && <TabsTrigger value="students">Students</TabsTrigger>}
          {isStaff && <TabsTrigger value="attendance">Attendance</TabsTrigger>}
        </TabsList>

        {/* Lectures */}
        <TabsContent value="lectures" className="pt-4">
          <Card>
            <CardBody className="p-0">
              {lecturesLoading ? (
                <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
              ) : lectures?.length ? (
                <div className="divide-y divide-slate-100">
                  {lectures.map((lecture) => (
                    <div key={lecture.id} className="px-5 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">{lecture.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(lecture.lectureDate).toLocaleDateString('en-US', {
                              weekday: 'short', month: 'short', day: 'numeric',
                            })}
                            {lecture.room && ` · Room ${lecture.room}`}
                            {lecture.isOnline && ' · Online'}
                          </p>
                          {lecture.description && (
                            <p className="text-sm text-slate-500 mt-1.5">{lecture.description}</p>
                          )}
                        </div>
                        {lecture.recordingUrl && (
                          <a
                            href={lecture.recordingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 flex items-center gap-1 text-xs font-medium text-ink border border-slate-200 rounded-md px-2.5 py-1.5 hover:bg-navy-50"
                          >
                            <Play className="h-3 w-3" /> Recording
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Video className="h-8 w-8" />}
                  title="No lectures yet"
                  description="Lecture sessions and materials will appear here once added."
                />
              )}
            </CardBody>
          </Card>
        </TabsContent>

        {/* Assignments */}
        <TabsContent value="assignments" className="pt-4">
          <Card>
            <CardBody className="p-0">
              {assignmentsLoading ? (
                <div className="p-5 space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
              ) : assignments?.length ? (
                <div className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <Link
                      key={a.id}
                      href={`/assignments/${a.id}`}
                      className="ledger-row flex items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-ink">{a.title}</p>
                          <Seal color="slate" className="text-[10px] py-0.5 px-1.5">{a.type}</Seal>
                        </div>
                        <p className="text-xs text-slate-500">
                          Due {new Date(a.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          {' · '}{a.maxPoints} points
                          {a.weightPercent && ` · ${a.weightPercent}% of grade`}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-slate-300 shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<ClipboardList className="h-8 w-8" />}
                  title="No assignments yet"
                  description="Homework, quizzes, and projects will appear here."
                />
              )}
            </CardBody>
          </Card>
        </TabsContent>

        {/* Students (staff only) */}
        {isStaff && (
          <TabsContent value="students" className="pt-4">
            <Card>
              <CardBody className="p-0">
                {studentsLoading ? (
                  <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
                ) : students?.length ? (
                  <div className="divide-y divide-slate-100">
                    {students.map((e: any) => (
                      <div key={e.id} className="ledger-row flex items-center justify-between gap-4 px-5 py-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink">
                            {e.student?.firstName} {e.student?.lastName}
                          </p>
                          <p className="text-xs font-mono text-slate-400">{e.student?.studentCode}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {e.gradeLetter && <Seal color={enrollmentStatusColor(e.status)}>{e.gradeLetter}</Seal>}
                          <Seal color={enrollmentStatusColor(e.status)} className="text-[10px]">{e.status}</Seal>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<Users className="h-8 w-8" />}
                    title="No students enrolled"
                  />
                )}
              </CardBody>
            </Card>

            <div className="mt-4">
              <Link href={`/courses/${params.id}/offerings/${params.offeringId}/grades`}>
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4" /> Open Grade Sheet
                </Button>
              </Link>
            </div>
          </TabsContent>
        )}

        {/* Attendance (staff only) */}
        {isStaff && (
          <TabsContent value="attendance" className="pt-4">
            <Card>
              <CardBody>
                <EmptyState
                  icon={<CalendarCheck className="h-8 w-8" />}
                  title="Attendance records"
                  description="Select a lecture session from the 'Lectures & Materials' tab to take or view attendance."
                />
              </CardBody>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {isStaff && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline"><Plus className="h-4 w-4" /> New Lecture</Button>
          <Button size="sm" variant="outline"><Plus className="h-4 w-4" /> New Assignment</Button>
          <Button size="sm" variant="outline"><Video className="h-4 w-4" /> Schedule Meeting</Button>
        </div>
      )}
    </div>
  );
}
