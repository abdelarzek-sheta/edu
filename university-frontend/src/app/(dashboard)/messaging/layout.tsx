'use client';

import { useQuery } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { clsx } from 'clsx';
import { MessageSquare, Search } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, Skeleton, EmptyState } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Conversation } from '@/types';

export default function MessagingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Conversation[]>>('/messaging/conversations');
      return data.data;
    },
  });

  return (
    <div className="animate-fade-up h-[calc(100vh-7rem)]">
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-4 h-full">
        {/* Conversation list */}
        <Card className={clsx('flex flex-col overflow-hidden', pathname !== '/messaging' && 'hidden md:flex')}>
          <div className="p-4 border-b border-slate-100">
            <h1 className="font-display text-lg font-semibold text-ink mb-3">Messages</h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search conversations…" className="pl-9" />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 space-y-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : conversations?.length ? (
              <div className="divide-y divide-slate-100">
                {conversations.map((c) => {
                  const active = pathname === `/messaging/${c.id}`;
                  const title = c.title ?? c.members?.map((m) => m.firstName).join(', ') ?? 'Conversation';
                  const initials = title.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

                  return (
                    <Link
                      key={c.id}
                      href={`/messaging/${c.id}`}
                      className={clsx(
                        'flex items-center gap-3 px-4 py-3 transition-colors',
                        active ? 'bg-navy-50' : 'hover:bg-navy-50/50',
                      )}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-gold">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-ink truncate">{title}</p>
                          {!!c.unreadCount && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-ink">
                              {c.unreadCount}
                            </span>
                          )}
                        </div>
                        {c.lastMessageAt && (
                          <p className="text-xs text-slate-400">
                            {new Date(c.lastMessageAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<MessageSquare className="h-8 w-8" />}
                title="No conversations"
                description="Start a conversation with a classmate or instructor."
              />
            )}
          </div>
        </Card>

        {/* Conversation view (or empty state on /messaging) */}
        <div className={clsx(pathname === '/messaging' && 'hidden md:block')}>
          {children}
        </div>
      </div>
    </div>
  );
}
