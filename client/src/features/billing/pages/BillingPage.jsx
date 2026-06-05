import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileDown, Send, Sparkles } from 'lucide-react';
import { fetchBills, generateBills, downloadBillPdf, sendBillWhatsApp } from '@/services/billing.service';
import { useAuth } from '@/contexts/AuthContext';
import { useRazorpayPay } from '@/components/payments/RazorpayCheckout';
import { MockBanner } from '@/components/shared/MockBanner';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { BILL_STATUSES } from '@/lib/constants';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function BillingPage() {
  const [status, setStatus] = useState('');
  const { isOwner, isCustomer } = useAuth();
  const { payBill } = useRazorpayPay();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const now = new Date();

  const { data, isLoading } = useQuery({
    queryKey: ['bills', { status }],
    queryFn: () => fetchBills({ status: status || undefined, limit: 50 }),
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      generateBills({ month: now.getMonth() + 1, year: now.getFullYear() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      toast('Bills generated');
    },
    onError: (e) => toast(e?.response?.data?.message || 'Generation failed', 'error'),
  });

  const sendMutation = useMutation({
    mutationFn: sendBillWhatsApp,
    onSuccess: () => toast('Invoice sent via WhatsApp'),
    onError: () => toast('Send failed', 'error'),
  });

  const bills = data?.data ?? [];

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      <div className="flex flex-wrap gap-2 items-center justify-between">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
        >
          <option value="">All bill statuses</option>
          {BILL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {isOwner && (
          <Button
            size="sm"
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            <Sparkles className="h-4 w-4" />
            Generate this month
          </Button>
        )}
      </div>

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  {!isCustomer && <TableHead>Customer</TableHead>}
                  <TableHead>Period</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.length === 0 ? (
                  <TableEmpty colSpan={6} />
                ) : (
                  bills.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.invoiceNumber}</TableCell>
                      {!isCustomer && <TableCell>{b.customer?.name}</TableCell>}
                      <TableCell>
                        {b.month}/{b.year}
                      </TableCell>
                      <TableCell>{formatCurrency(b.total)}</TableCell>
                      <TableCell>
                        <Badge variant={statusToBadgeVariant(b.status)}>{b.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadBillPdf(b.id, `${b.invoiceNumber}.pdf`)}
                        >
                          <FileDown className="h-4 w-4" />
                        </Button>
                        {isOwner && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => sendMutation.mutate(b.id)}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        )}
                        {isCustomer && b.status !== 'PAID' && (
                          <Button size="sm" onClick={() => payBill(b.id, () => queryClient.invalidateQueries({ queryKey: ['bills'] }))}>
                            Pay
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="md:hidden space-y-3">
            {bills.map((b) => (
              <div
                key={b.id}
                className="rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{b.invoiceNumber}</p>
                    {!isCustomer && (
                      <p className="text-sm text-muted-foreground">{b.customer?.name}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{formatDate(b.dueDate)}</p>
                  </div>
                  <Badge variant={statusToBadgeVariant(b.status)}>{b.status}</Badge>
                </div>
                <p className="text-lg font-bold mt-2">{formatCurrency(b.total)}</p>
                <div className="flex gap-2 mt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => downloadBillPdf(b.id, `${b.invoiceNumber}.pdf`)}>
                    <FileDown className="h-4 w-4" />
                    PDF
                  </Button>
                  {isCustomer && b.status !== 'PAID' && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => payBill(b.id, () => queryClient.invalidateQueries({ queryKey: ['bills'] }))}
                    >
                      Pay now
                    </Button>
                  )}
                  {isOwner && (
                    <Button variant="outline" size="sm" onClick={() => sendMutation.mutate(b.id)}>
                      <Send className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
