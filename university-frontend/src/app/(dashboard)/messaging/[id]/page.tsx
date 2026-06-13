'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { Send, Paperclip, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card } from '@/components/ui/card';
import { Message, Conversation } from '@/types';
import { useAuthStore } from '@/lib/auth-store';
import { useChatSocket } from '@/hooks/use-chat-socket';
import { clsx } from 'clsx';

export default function ConversationPage() {
  const params = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const { socket, connected } = useChatSocket();

  const [input, setInput] = useState('');
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: conversation } = useQuery({
    queryKey: ['conversations', params.id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Conversation>>(
        `/messaging/conversations/${params.id}/members`,
      );
      return data.data;
    },
  });

  const { data: history } = useQuery({
    queryKey: ['conversations', params.id, 'messages'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Message[]>>(
        `/messaging/conversations/${params.id}/messages`,
      );
      return data.data;
    },
  });

  // Join room + listen for events
  useEffect(() => {
    if (!socket || !connected) return;

    socket.emit('join_conversation', { conversationId: params.id });

    const onNewMessage = (msg: Message) => {
      if (msg.conversationId === params.id) {
        setLiveMessages((prev) => [...prev, msg]);
      }
    };

    const onTyping = (data: { conversationId: string; userId: string; userName?: string }) => {
      if (data.conversationId === params.id && data.userId !== user?.id) {
        setTypingUser(data.userName ?? 'Someone');
        setTimeout(() => setTypingUser(null), 2000);
      }
    };

    socket.on('new_message', onNewMessage);
    socket.on('user_typing', onTyping);

    return () => {
      socket.off('new_message', onNewMessage);
      socket.off('user_typing', onTyping);
    };
  }, [socket, connected, params.id, user?.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history, liveMessages]);

  function handleSend() {
    if (!input.trim() || !socket) return;
    socket.emit('send_message', { conversationId: params.id, content: input.trim() });
    setInput('');
  }

  function handleTyping() {
    socket?.emit('typing', { conversationId: params.id });
  }

  const allMessages = [...(history ?? []), ...liveMessages];
  const title = conversation?.title
    ?? conversation?.members?.filter((m) => m.id !== user?.id).map((m) => `${m.firstName} ${m.lastName}`).join(', ')
    ?? 'Conversation';

  return (
    <Card className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
        <Link href="/messaging" className="md:hidden text-slate-500 hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-sm font-semibold text-gold">
          {title.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-slate-400">{connected ? 'Connected' : 'Connecting…'}</p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {allMessages.map((msg) => {
          const isMine = msg.senderId === user?.id;
          return (
            <div key={msg.id} className={clsx('flex', isMine ? 'justify-end' : 'justify-start')}>
              <div className={clsx(
                'max-w-[75%] rounded-lg px-3.5 py-2 text-sm',
                isMine ? 'bg-ink text-paper rounded-br-sm' : 'bg-navy-50 text-ink rounded-bl-sm',
              )}>
                {!isMine && msg.sender && (
                  <p className="text-xs font-semibold text-gold mb-0.5">
                    {msg.sender.firstName} {msg.sender.lastName}
                  </p>
                )}
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <p className={clsx('text-[10px] mt-1', isMine ? 'text-navy-100' : 'text-slate-400')}>
                  {new Date(msg.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}

        {typingUser && (
          <p className="text-xs text-slate-400 italic">{typingUser} is typing…</p>
        )}

        {allMessages.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-12">No messages yet. Say hello!</p>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-slate-100 px-4 py-3 flex items-center gap-2">
        <button className="text-slate-400 hover:text-ink shrink-0">
          <Paperclip className="h-4.5 w-4.5" />
        </button>
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping();
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message…"
          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/40 focus:border-gold"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-paper disabled:opacity-40 shrink-0"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
