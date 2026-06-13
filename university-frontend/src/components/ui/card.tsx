import { HTMLAttributes } from 'react';
import { clsx } from 'clsx';

// ── Card ───────────────────────────────────────────────────────────────
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx(
        'bg-white rounded-lg border border-slate-200 shadow-card',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('px-5 py-4 border-b border-slate-100', className)} {...props} />;
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('px-5 py-4', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={clsx('font-display text-lg font-semibold text-ink', className)}
      {...props}
    />
  );
}

// ── Seal — signature "stamped" badge for statuses/grades/codes ──────────
type SealColor = 'ink' | 'gold' | 'forest' | 'rose' | 'slate';

const sealColors: Record<SealColor, string> = {
  ink:    'text-ink',
  gold:   'text-gold',
  forest: 'text-forest',
  rose:   'text-rose',
  slate:  'text-slate-500',
};

export function Seal({
  children,
  color = 'ink',
  className,
}: {
  children: React.ReactNode;
  color?: SealColor;
  className?: string;
}) {
  return <span className={clsx('seal', sealColors[color], className)}>{children}</span>;
}

// ── Status -> Seal color mapping helpers ─────────────────────────────────
export function enrollmentStatusColor(status: string): SealColor {
  switch (status) {
    case 'completed': return 'forest';
    case 'active':    return 'gold';
    case 'failed':    return 'rose';
    case 'dropped':   return 'slate';
    default:          return 'ink';
  }
}

export function invoiceStatusColor(status: string): SealColor {
  switch (status) {
    case 'paid':            return 'forest';
    case 'pending':         return 'gold';
    case 'partially_paid':  return 'gold';
    case 'overdue':         return 'rose';
    case 'cancelled':
    case 'refunded':        return 'slate';
    default:                return 'ink';
  }
}

export function requestStatusColor(status: string): SealColor {
  switch (status) {
    case 'approved':
    case 'completed': return 'forest';
    case 'pending':
    case 'in_review': return 'gold';
    case 'rejected':  return 'rose';
    default:          return 'ink';
  }
}

// ── Skeleton ───────────────────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-md bg-slate-200/70', className)} />;
}

// ── Empty state ────────────────────────────────────────────────────────
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {icon && <div className="mb-4 text-slate-300">{icon}</div>}
      <h3 className="font-display text-lg font-semibold text-ink mb-1">{title}</h3>
      {description && <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}
