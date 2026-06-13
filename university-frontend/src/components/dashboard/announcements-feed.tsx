'use client';

import { useQuery } from '@tanstack/react-query';
import { Megaphone, Pin } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Skeleton, EmptyState } from '@/components/ui/card';

interface Announcement {
  id: string;
  title: string;
  body: string;
  isPinned: boolean;
  createdAt: string;
  author?: { firstName: string; lastName: string };
}

export function AnnouncementsFeed() {
  const { data, isLoading } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Announcement[]>>('/announcements');
      return data.data;
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Announcements</CardTitle>
      </CardHeader>
      <CardBody className="p-0">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}
          </div>
        ) : data?.length ? (
          <div className="divide-y divide-slate-100">
            {data.map((a) => (
              <div key={a.id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy-500">
                    {a.isPinned ? <Pin className="h-4 w-4" /> : <Megaphone className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{a.title}</p>
                    <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{a.body}</p>
                    <p className="text-xs text-slate-400 mt-1.5">
                      {a.author ? `${a.author.firstName} ${a.author.lastName} · ` : ''}
                      {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Megaphone className="h-8 w-8" />}
            title="No announcements"
            description="Check back later for updates from your department."
          />
        )}
      </CardBody>
    </Card>
  );
}
