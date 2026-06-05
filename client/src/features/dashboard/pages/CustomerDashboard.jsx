import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Droplets, FileText, IndianRupee, CreditCard } from 'lucide-react';
import { fetchCustomerDashboard } from '@/services/dashboard.service';
import { useRazorpayPay } from '@/components/payments/RazorpayCheckout';
import { StatCard } from '@/components/shared/StatCard';
import { MockBanner } from '@/components/shared/MockBanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export default function CustomerDashboard() {
  const queryClient = useQueryClient();
  const { payBill } = useRazorpayPay();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'customer'],
    queryFn: fetchCustomerDashboard,
  });

  const dashboard = data?.data;
  const stats = dashboard?.stats;
  const sub = dashboard?.subscription;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const canPay = dashboard?.currentBillId && stats?.billStatus !== 'PAID';

  return (
    <div className="space-y-6">
      <MockBanner show={data?.fromMock} />

      {canPay && (
        <Button
          className="w-full min-h-[52px] text-lg"
          onClick={() =>
            payBill(dashboard.currentBillId, () => {
              queryClient.invalidateQueries({ queryKey: ['dashboard'] });
              queryClient.invalidateQueries({ queryKey: ['bills'] });
            })
          }
        >
          <CreditCard className="h-5 w-5" />
          Pay {formatCurrency(stats?.currentBill)} now
        </Button>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Next delivery" value={stats?.nextDelivery ?? '—'} icon={Calendar} />
        <StatCard
          label="Current bill"
          value={formatCurrency(stats?.currentBill)}
          icon={IndianRupee}
          trend={stats?.billStatus}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-primary" />
            Your subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Product</span>
            <span className="font-medium">{sub?.product ?? '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Daily quantity</span>
            <span className="font-medium">{sub?.quantity ?? 0} packets</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Schedule</span>
            <span className="font-medium">
              {[sub?.morningDelivery && 'Morning', sub?.eveningDelivery && 'Evening']
                .filter(Boolean)
                .join(' & ') || '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Monthly usage</span>
            <span className="font-medium">{stats?.monthlyConsumption ?? 0} units</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent bills
          </CardTitle>
          <Link to="/billing">
            <Button variant="ghost" size="sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-2">
          {(dashboard?.recentBills ?? []).map((bill) => (
            <div
              key={bill.id}
              className="flex items-center justify-between rounded-lg border border-border p-3 dark:border-slate-700"
            >
              <div>
                <p className="font-medium text-sm">{bill.invoiceNumber}</p>
                <p className="text-xs text-muted-foreground">
                  {bill.month}/{bill.year}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatCurrency(bill.total)}</p>
                <Badge variant={statusToBadgeVariant(bill.status)}>{bill.status}</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
