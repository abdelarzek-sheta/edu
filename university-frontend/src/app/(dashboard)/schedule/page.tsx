'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Skeleton, EmptyState } from '@/components/ui/card';
import { ScheduleSlot } from '@/types';
import { Calendar } from 'lucide-react';

const DAYS = [
  { idx: 0, label: 'Sun' },
  { idx: 1, label: 'Mon' },
  { idx: 2, label: 'Tue' },
  { idx: 3, label: 'Wed' },
  { idx: 4, label: 'Thu' },
  { idx: 5, label: 'Fri' },
  { idx: 6, label: 'Sat' },
];

// 8 AM to 6 PM grid
const HOURS = Array.from({ length: 11 }, (_, i) => 8 + i);

const COLOR_PALETTE = [
  { bg: 'bg-navy-50', border: 'border-navy-400', text: 'text-navy-600' },
  { bg: 'bg-gold/10', border: 'border-gold', text: 'text-gold' },
  { bg: 'bg-forest/10', border: 'border-forest', text: 'text-forest' },
  { bg: 'bg-rose/10', border: 'border-rose', text: 'text-rose' },
];

export default function SchedulePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['schedule', 'week'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<ScheduleSlot[]>>('/schedules/my/week');
      return data.data;
    },
  });

  // Assign a stable color per course code
  const courseColors = new Map<string, typeof COLOR_PALETTE[number]>();
  data?.forEach((slot) => {
    const code = slot.course?.code ?? 'unknown';
    if (!courseColors.has(code)) {
      courseColors.set(code, COLOR_PALETTE[courseColors.size % COLOR_PALETTE.length]);
    }
  });

  function timeToRow(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return (h - 8) * 2 + (m >= 30 ? 1 : 0) + 1; // grid rows start at 1, 30-min increments
  }

  function durationRows(start: string, end: string): number {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    return Math.max(1, Math.round((endMins - startMins) / 30));
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Weekly Schedule</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your classes for the current semester</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-96" />
      ) : data?.length ? (
        <Card className="overflow-hidden">
          <CardBody className="p-0 overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header row */}
              <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-slate-200">
                <div className="p-2" />
                {DAYS.map((d) => (
                  <div key={d.idx} className="p-3 text-center text-xs font-semibold text-ink border-l border-slate-100">
                    {d.label}
                  </div>
                ))}
              </div>

              {/* Grid */}
              <div className="grid grid-cols-[64px_repeat(7,1fr)] relative">
                {/* Hour labels */}
                <div className="contents">
                  {HOURS.map((h) => (
                    <div key={h} className="row-span-2 border-r border-slate-100 px-2 py-1 text-right text-xs text-slate-400">
                      {h > 12 ? h - 12 : h}{h >= 12 ? 'pm' : 'am'}
                    </div>
                  ))}
                </div>

                {/* Day columns with grid lines */}
                {DAYS.map((d) => (
                  <div
                    key={d.idx}
                    className="relative border-l border-slate-100"
                    style={{ display: 'grid', gridTemplateRows: `repeat(${HOURS.length * 2}, 24px)` }}
                  >
                    {HOURS.map((_, i) => (
                      <div key={i} className={`border-b border-slate-50 ${i % 2 === 1 ? 'border-slate-100' : ''}`} />
                    ))}

                    {data
                      .filter((slot) => slot.dayOfWeek === d.idx)
                      .map((slot, idx) => {
                        const color = courseColors.get(slot.course?.code ?? 'unknown')!;
                        return (
                          <div
                            key={idx}
                            className={`absolute left-0.5 right-0.5 rounded-md border px-2 py-1 ${color.bg} ${color.border} ${color.text} overflow-hidden`}
                            style={{
                              top: `${(timeToRow(slot.startTime) - 1) * 24}px`,
                              height: `${durationRows(slot.startTime, slot.endTime) * 24 - 2}px`,
                            }}
                          >
                            <p className="text-[11px] font-semibold leading-tight truncate">{slot.course?.code}</p>
                            <p className="text-[10px] leading-tight truncate opacity-80">{slot.room}</p>
                          </div>
                        );
                      })}
                  </div>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      ) : (
        <EmptyState
          icon={<Calendar className="h-8 w-8" />}
          title="No schedule available"
          description="Your weekly class schedule will appear here once you're enrolled in courses."
        />
      )}

      {/* Legend */}
      {!!data?.length && (
        <div className="flex flex-wrap gap-3">
          {Array.from(courseColors.entries()).map(([code, color]) => (
            <span key={code} className={`inline-flex items-center gap-1.5 text-xs font-medium ${color.text}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${color.bg} border ${color.border}`} />
              {code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
