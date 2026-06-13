'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Wallet, FileText, ChevronRight, AlertTriangle } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, EmptyState, invoiceStatusColor } from '@/components/ui/card';
import { Invoice } from '@/types';

interface FinancialAccount {
  balance: number;
  currency: string;
}

export default function MyPaymentsPage() {
  const { data: account, isLoading: accountLoading } = useQuery({
    queryKey: ['payments', 'account'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<FinancialAccount>>('/payments/my/account');
      return data.data;
    },
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['payments', 'invoices'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Invoice[]>>('/payments/my/invoices');
      return data.data;
    },
  });

  const outstanding = invoices?.filter((i) => ['pending', 'overdue', 'partially_paid'].includes(i.status)) ?? [];
  const hasOverdue = outstanding.some((i) => i.status === 'overdue');
  const totalOutstanding = outstanding.reduce((sum, i) => sum + (i.amountDue - i.amountPaid), 0);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">My Account</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tuition, fees, invoices and payment history</p>
      </div>

      {/* Balance card */}
      <Card className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1">Account Balance</p>
            {accountLoading ? <Skeleton className="h-9 w-32" /> : (
              <p className="font-display text-3xl font-semibold text-ink">
                {account?.currency} {Math.abs(account?.balance ?? 0).toLocaleString()}
              </p>
            )}
            <p className="text-sm text-slate-500 mt-1">
              {account && account.balance < 0 ? 'Outstanding balance' : 'No outstanding balance'}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-ink/5 text-ink">
            <Wallet className="h-6 w-6" />
          </div>
        </div>

        {hasOverdue && (
          <div className="mt-4 flex items-center gap-2 rounded-md border border-rose/30 bg-rose/5 px-3 py-2.5 text-sm text-rose">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            You have overdue invoices. Please settle them to avoid enrollment restrictions.
          </div>
        )}
      </Card>

      {/* Outstanding invoices */}
      <Card>
        <CardHeader><CardTitle>Outstanding Invoices</CardTitle></CardHeader>
        <CardBody className="p-0">
          {invoicesLoading ? (
            <div className="p-5 space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : outstanding.length ? (
            <div className="divide-y divide-slate-100">
              {outstanding.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/payments/my/invoices/${inv.id}`}
                  className="ledger-row flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{inv.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Due {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-ink">
                        {(inv.amountDue - inv.amountPaid).toLocaleString()}
                      </p>
                      <Seal color={invoiceStatusColor(inv.status)} className="text-[10px]">{inv.status.replace('_', ' ')}</Seal>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-300" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="h-8 w-8" />}
              title="You're all settled up"
              description="No outstanding invoices at this time."
            />
          )}
        </CardBody>
      </Card>

      {/* Payment history */}
      <Card>
        <CardHeader><CardTitle>All Invoices</CardTitle></CardHeader>
        <CardBody className="p-0">
          {invoicesLoading ? (
            <div className="p-5 space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
          ) : invoices?.length ? (
            <div className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <Link
                  key={inv.id}
                  href={`/payments/my/invoices/${inv.id}`}
                  className="ledger-row flex items-center justify-between gap-4 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{inv.title}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <Seal color={invoiceStatusColor(inv.status)} className="text-[10px]">{inv.status.replace('_', ' ')}</Seal>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No invoices" description="Your invoice history will appear here." />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
