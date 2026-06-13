'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu, Bell, ChevronDown, LogOut, User as UserIcon, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/auth-store';
import apiClient, { ApiResponse } from '@/lib/api-client';

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { data: unread } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<{ count: number }>>(
        '/notifications/unread-count',
      );
      return data.data.count;
    },
    refetchInterval: 60_000,
  });

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-sm flex items-center gap-4 px-4 sm:px-6 sticky top-0 z-30">
      <button onClick={onMenuClick} className="lg:hidden text-slate-500 hover:text-ink">
        <Menu className="h-5 w-5" />
      </button>

      {/* Search */}
      <div className="hidden sm:flex items-center flex-1 max-w-md">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search courses, people, requests…"
            className="w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold/40 focus:border-gold focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 sm:flex-none" />

      {/* Notification bell */}
      <Link
        href="/notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-navy-50 hover:text-ink transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {!!unread && unread > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>

      {/* User menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-navy-50 transition-colors"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-xs font-semibold text-gold">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <span className="hidden sm:block text-sm font-medium text-ink">
            {user?.firstName}
          </span>
          <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-slate-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-48 rounded-md border border-slate-200 bg-white shadow-lift py-1 animate-fade-up">
            <Link
              href="/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink hover:bg-navy-50"
            >
              <UserIcon className="h-4 w-4" />
              My Profile
            </Link>
            <div className="my-1 border-t border-slate-100" />
            <button
              onClick={() => logout()}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose hover:bg-rose/5"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
