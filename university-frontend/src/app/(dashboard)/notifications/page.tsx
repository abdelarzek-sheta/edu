'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Bell, CheckCheck, GraduationCap, ClipboardList, Wallet,
  Video, MessageSquare, FileText, Megaphone, Info,
} from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, Skeleton, EmptyState } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AppNotification, NotificationType } from '@/types';
import { clsx } from 'clsx';

const TYPE_ICONS: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  grade_posted: GraduationCap,
  assignment_due: ClipboardList,
  assignment_graded: ClipboardList,
  enrollment_confirmed: GraduationCap,
  payment_due: Wallet,
  payment_confirmed: Wallet,
  meeting_scheduled: Video,
  message_received: MessageSquare,
  request_update: FileText,
  announcement: Megaphone,
  system: Info,
};

interface NotificationsResponse {
  items: AppNotification[];
  total: number;
  page: number;
  pages: number;
}

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<NotificationsResponse>>('/notifications', {
        params: { limit: 50 },
      });
      return data.data;
    },
  });

  const markAllRead = useMutation({
    mutationFn: () => apiClient.patch('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return (
    <div className="space-y-6 animate-fade-up max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Notifications</h1>
          <p className="text-sm text-slate-500 mt-0.5">Stay up to date with your courses and account</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()} loading={markAllRead.isPending}>
          <CheckCheck className="h-4 w-4" /> Mark all read
        </Button>
      </div>

      <Card>
        <CardBody className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : data?.items.length ? (
            <div className="divide-y divide-slate-100">
              {data.items.map((n) => {
                const Icon = TYPE_ICONS[n.type] ?? Info;
                const content = (
                  <div className={clsx('flex items-start gap-3 px-5 py-4', !n.isRead && 'bg-navy-50/50')}>
                    <div className={clsx(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                      n.isRead ? 'bg-slate-100 text-slate-400' : 'bg-gold/15 text-gold',
                    )}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={clsx('text-sm', n.isRead ? 'text-ink' : 'font-semibold text-ink')}>{n.title}</p>
                      {n.body && <p className="text-sm text-slate-500 mt-0.5">{n.body}</p>}
                      <p className="text-xs text-slate-400 mt-1.5">
                        {new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </p>
                    </div>
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-gold shrink-0 mt-1.5" />}
                  </div>
                );

                return n.actionUrl ? (
                  <Link
                    key={n.id}
                    href={n.actionUrl}
                    onClick={() => !n.isRead && markRead.mutate(n.id)}
                    className="block ledger-row"
                  >
                    {content}
                  </Link>
                ) : (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && markRead.mutate(n.id)}
                    className="cursor-pointer ledger-row"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Bell className="h-8 w-8" />}
              title="No notifications"
              description="You're all caught up. New notifications will appear here."
            />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
