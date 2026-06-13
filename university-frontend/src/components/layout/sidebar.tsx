'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { GraduationCap, X } from 'lucide-react';
import { NAV_ITEMS } from '@/lib/nav-config';
import { useAuthStore } from '@/lib/auth-store';
import { hasMinRole, ROLE_LABELS } from '@/types';

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const items = NAV_ITEMS.filter((item) => {
    if (!user) return false;
    if (item.exactRoles) return item.exactRoles.includes(user.role);
    if (item.minRole) return hasMinRole(user.role, item.minRole);
    return true;
  });

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 bg-ink text-paper flex flex-col',
          'transform transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-navy-500/40">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gold text-ink">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight">
              University
            </span>
          </Link>
          <button onClick={onClose} className="lg:hidden text-navy-100 hover:text-paper">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {items.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={clsx(
                  'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-navy-600 text-paper'
                    : 'text-navy-100 hover:bg-navy-700 hover:text-paper',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />}
              </Link>
            );
          })}
        </nav>

        {/* User card */}
        {user && (
          <div className="border-t border-navy-500/40 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-600 font-display text-sm font-semibold text-gold shrink-0">
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-paper truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-navy-100 truncate">{ROLE_LABELS[user.role]?.en}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
