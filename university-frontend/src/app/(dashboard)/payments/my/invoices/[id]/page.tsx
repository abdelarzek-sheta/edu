'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CreditCard, CheckCircle2, Download } from 'lucide-react';
import apiClient, { ApiResponse } from '@/lib/api-client';
import { Card, CardBody, CardHeader, CardTitle, Seal, Skeleton, invoiceStatusColor } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Invoice } from '@/types';

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoices', params.id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<Invoice>>(`/payments/my/invoices/${params.id}`);
      return data.data;
    },
  });

  const payMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<ApiResponse<{ checkoutUrl: string }>>(
        `/payments/my/invoices/${params.id}/pay`,
      );
      return data.data;
    },
    onSuccess: (data) => {
      // Redirect to Stripe Checkout
      window.location.href = data.checkoutUrl;
    },
    onError: () => setError('Could not start payment. Please try again.'),
  });

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-2xl">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!invoice) return null;

  const remaining = invoice.amountDue - invoice.amountPaid;
  const isPaid = invoice.status === 'paid';

  return (
    <div className="space-y-6 animate-fade-up max-w-2xl">
      <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to account
      </button>

      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-mono text-xs text-slate-400 mb-1">INVOICE</p>
            <h1 className="font-display text-xl font-semibold text-ink">{invoice.title}</h1>
          </div>
          <Seal color={invoiceStatusColor(invoice.status)}>{invoice.status.replace('_', ' ')}</Seal>
        </div>

        {invoice.description && (
          <p className="text-sm text-slate-600 mb-4">{invoice.description}</p>
        )}

        {/* Amount breakdown */}
        <div className="rounded-md border border-slate-200 divide-y divide-slate-100">
          <Row label="Amount" value={invoice.amount} />
          {invoice.discount > 0 && <Row label="Discount" value={-invoice.discount} />}
          <Row label="Amount Due" value={invoice.amountDue} bold />
          <Row label="Amount Paid" value={invoice.amountPaid} />
          <Row label="Remaining Balance" value={remaining} bold highlight={remaining > 0} />
        </div>

        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>Due date</span>
          <span className="font-medium text-ink">
            {new Date(invoice.dueDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {error && <p className="mt-3 text-sm text-rose">{error}</p>}

        <div className="mt-6 flex flex-wrap gap-3">
          {isPaid ? (
            <div className="flex items-center gap-2 text-forest text-sm font-medium">
              <CheckCircle2 className="h-5 w-5" /> Payment received — thank you!
            </div>
          ) : (
            <Button onClick={() => payMutation.mutate()} loading={payMutation.isPending}>
              <CreditCard className="h-4 w-4" /> Pay {remaining.toLocaleString()} now
            </Button>
          )}

          {isPaid && (
            <a href={`/api/v1/payments/my/receipts/${invoice.id}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline">
                <Download className="h-4 w-4" /> Download Receipt
              </Button>
            </a>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>Payment Methods</CardTitle></CardHeader>
        <CardBody>
          <p className="text-sm text-slate-500">
            Payments are processed securely via Stripe. You can pay using a credit/debit card.
            Bank transfer and cash payments can be recorded by the accounting office.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}

function Row({ label, value, bold, highlight }: { label: string; value: number; bold?: boolean; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5">
      <span className={`text-sm ${bold ? 'font-medium text-ink' : 'text-slate-500'}`}>{label}</span>
      <span className={`text-sm font-mono ${bold ? 'font-semibold text-ink' : 'text-slate-600'} ${highlight ? 'text-rose' : ''}`}>
        {value < 0 ? '-' : ''}{Math.abs(value).toLocaleString()}
      </span>
    </div>
  );
}
