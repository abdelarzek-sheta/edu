'use client';

import { useQuery } from '@tanstack/react-query';
import { Clock, MapPin } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Skeleton, EmptyState } from '@/components/ui/card';
import { ScheduleSlot } from '@/types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function UpcomingSchedule() {
  const today = new Date().getDay();

  const { data, isLoading } = useQuery({
    queryKey: ['schedule', 'week'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<ScheduleSlot[]>>('/schedules/my/week');
      return data.data;
    },
  });

  const todaySlots = data
    ?.filter((s) => s.dayOfWeek === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Today — {DAY_NAMES[today]}</CardTitle>
      </CardHeader>
      <CardBody className="p-0">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}
          </div>
        ) : todaySlots?.length ? (
          <div className="divide-y divide-slate-100">
            {todaySlots.map((slot, idx) => (
              <div key={idx} className="px-5 py-3">
                <p className="text-sm font-medium text-ink">{slot.course?.title}</p>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {slot.startTime.slice(0, 5)}–{slot.endTime.slice(0, 5)}
                  </span>
                  {slot.room && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {slot.room}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Clock className="h-8 w-8" />}
            title="No classes today"
            description="Enjoy your free day or catch up on assignments."
          />
        )}
      </CardBody>
    </Card>
  );
}
