import { GraduationCap } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paper">
      {/* ── Left: form ─────────────────────────────────────────────── */}
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12">
        <div className="w-full max-w-sm mx-auto">
          <div className="flex items-center gap-2 mb-10">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-paper">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">
              University Portal
            </span>
          </div>
          {children}
        </div>
      </div>

      {/* ── Right: ledger hero (signature element) ────────────────── */}
      <div className="hidden lg:flex relative bg-ink overflow-hidden">
        <div className="absolute inset-0 bg-paper-texture" />
        <div className="relative z-10 flex flex-col justify-center px-16 py-12 w-full">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-gold mb-6">
            Academic Year 2024 / 2025
          </p>
          <h1 className="font-display text-5xl leading-[1.1] text-paper font-medium mb-8">
            Every grade,<br />
            every fee,<br />
            <span className="text-gold">one record.</span>
          </h1>
          <p className="text-navy-100 text-sm leading-relaxed max-w-md mb-12">
            Courses, attendance, assignments, payments, and messages —
            kept in a single ledger your whole campus can trust.
          </p>

          {/* Stamped ledger entries — signature element */}
          <div className="space-y-3 max-w-sm">
            <LedgerEntry code="CS301" label="Database Systems" status="OPEN" rotate="-2deg" />
            <LedgerEntry code="MATH101" label="Calculus I" status="A" rotate="1.5deg" highlight />
            <LedgerEntry code="INV-2031" label="Tuition — Spring 2025" status="PAID" rotate="-1deg" />
          </div>
        </div>
      </div>
    </div>
  );
}

function LedgerEntry({
  code,
  label,
  status,
  rotate,
  highlight,
}: {
  code: string;
  label: string;
  status: string;
  rotate: string;
  highlight?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 rounded-md border border-navy-500/60 bg-navy-700/40 px-4 py-3 backdrop-blur-sm animate-stamp"
      style={{ transform: `rotate(${rotate})` }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-mono text-xs text-gold shrink-0">{code}</span>
        <span className="text-sm text-navy-100 truncate">{label}</span>
      </div>
      <span
        className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
          highlight
            ? 'border-gold text-gold'
            : 'border-navy-400 text-navy-100'
        }`}
      >
        {status}
      </span>
    </div>
  );
}
