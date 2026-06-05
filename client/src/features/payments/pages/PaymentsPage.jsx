import { useQuery } from '@tanstack/react-query';
import { fetchPayments, fetchMyPayments } from '@/services/payments.service';
import { useAuth } from '@/contexts/AuthContext';
import { MockBanner } from '@/components/shared/MockBanner';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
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
import { formatCurrency, formatDate } from '@/lib/utils';

export default function PaymentsPage() {
  const { isCustomer } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['payments', { my: isCustomer }],
    queryFn: () => (isCustomer ? fetchMyPayments({ limit: 50 }) : fetchPayments({ limit: 50 })),
  });

  const payments = data?.data ?? [];

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  {!isCustomer && <TableHead>Customer</TableHead>}
                  <TableHead>Invoice</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableEmpty colSpan={5} />
                ) : (
                  payments.map((p) => (
                    <TableRow key={p.id}>
                      {!isCustomer && <TableCell>{p.customer?.name}</TableCell>}
                      <TableCell>{p.bill?.invoiceNumber ?? '—'}</TableCell>
                      <TableCell>{formatCurrency(p.amount)}</TableCell>
                      <TableCell>{formatDate(p.paidAt || p.createdAt)}</TableCell>
                      <TableCell>
                        <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="md:hidden space-y-3">
            {payments.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
              >
                <div className="flex justify-between">
                  <div>
                    {!isCustomer && <p className="font-semibold">{p.customer?.name}</p>}
                    <p className="text-sm text-muted-foreground">{p.bill?.invoiceNumber}</p>
                  </div>
                  <Badge variant={statusToBadgeVariant(p.status)}>{p.status}</Badge>
                </div>
                <p className="text-lg font-bold mt-2">{formatCurrency(p.amount)}</p>
                <p className="text-xs text-muted-foreground">{formatDate(p.paidAt || p.createdAt)}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
