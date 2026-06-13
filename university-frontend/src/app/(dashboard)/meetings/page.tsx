'use client';

import { useQuery } from '@tanstack/react-query';
import { Video, ExternalLink, Calendar, Plus } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Seal, Skeleton, EmptyState } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Meeting } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole } from '@/types';

const PLATFORM_LABELS: Record<string, string> = {
  zoom: 'Zoom',
  jitsi: 'Jitsi Meet',
  teams: 'Microsoft Teams',
};

export default function MeetingsPage() {
  const user = useAuthStore((s) => s.user);
  const isStaff = user && hasMinRole(user.role, 'lecturer');

  const { data: meetings, isLoading } = useQuery({
    queryKey: ['meetings', 'upcoming'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Meeting[]>>('/meetings/my/upcoming');
      return data.data;
    },
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Meetings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Upcoming virtual classes and office hours</p>
        </div>
        {isStaff && (
          <Button size="sm"><Plus className="h-4 w-4" /> Schedule Meeting</Button>
        )}
      </div>

      <Card>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>
          ) : meetings?.length ? (
            <div className="divide-y divide-slate-100">
              {meetings.map((m) => {
                const start = new Date(m.startTime);
                const isLive = m.status === 'live';
                const isPast = start.getTime() < Date.now() && !isLive;

                return (
                  <div key={m.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${isLive ? 'bg-rose/10 text-rose' : 'bg-navy-50 text-navy-500'}`}>
                        <Video className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-medium text-ink truncate">{m.title}</p>
                          {isLive && <Seal color="rose" className="text-[10px]">Live</Seal>}
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {start.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                          {m.durationMins && ` · ${m.durationMins} min`}
                          {' · '}{PLATFORM_LABELS[m.platform] ?? m.platform}
                        </p>
                      </div>
                    </div>
                    {!isPast && m.joinUrl && (
                      <a
                        href={m.joinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0"
                      >
                        <Button size="sm" variant={isLive ? 'danger' : 'outline'}>
                          <ExternalLink className="h-3.5 w-3.5" /> {isLive ? 'Join Now' : 'Join'}
                        </Button>
                      </a>
                    )}
                    {isPast && m.recordingUrl && (
                      <a href={m.recordingUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
                        <Button size="sm" variant="outline">Recording</Button>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Video className="h-8 w-8" />}
              title="No upcoming meetings"
              description="Virtual classes and meetings will appear here when scheduled."
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
