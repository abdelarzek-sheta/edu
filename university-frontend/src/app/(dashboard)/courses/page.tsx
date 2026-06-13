'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, BookOpen, ArrowUpRight } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Seal, Skeleton, EmptyState } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Course } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole } from '@/types';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function CoursesPage() {
  const user = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['courses', search, level],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Course[]>>('/courses', {
        params: { search: search || undefined, level: level || undefined },
      });
      return data.data;
    },
  });

  const canCreate = user && hasMinRole(user.role, 'dept_head');

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Course Catalog</h1>
          <p className="text-sm text-slate-500 mt-0.5">Browse courses across all departments</p>
        </div>
        {canCreate && (
          <Button size="sm">
            <Plus className="h-4 w-4" /> New Course
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by course title or code…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={level} onChange={(e) => setLevel(e.target.value)} className="sm:w-48">
          <option value="">All levels</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((l) => (
            <option key={l} value={l}>Level {l}</option>
          ))}
        </Select>
      </div>

      {/* Course grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-36" />)}
        </div>
      ) : data?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((course) => (
            <Link key={course.id} href={`/courses/${course.id}`}>
              <Card className="p-5 h-full hover:shadow-lift transition-shadow flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <Seal color={course.isElective ? 'gold' : 'ink'}>{course.code}</Seal>
                  <ArrowUpRight className="h-4 w-4 text-slate-300" />
                </div>
                <h3 className="font-display text-base font-semibold text-ink mb-1 line-clamp-2">
                  {course.title}
                </h3>
                <p className="text-sm text-slate-500 line-clamp-2 mb-3 flex-1">
                  {course.description || 'No description available.'}
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-400 pt-3 border-t border-slate-100">
                  <span>{course.creditHours} credit hours</span>
                  {course.level && <span>· Level {course.level}</span>}
                  {course.isElective && <span className="text-gold">· Elective</span>}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="h-8 w-8" />}
          title="No courses found"
          description="Try adjusting your search or filters."
        />
      )}
    </div>
  );
}
