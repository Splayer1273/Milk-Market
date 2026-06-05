import { useQuery } from '@tanstack/react-query';
import { Users, Truck, FileText, IndianRupee, Package, TrendingUp } from 'lucide-react';
import { fetchOwnerDashboard } from '@/services/dashboard.service';
import { StatCard } from '@/components/shared/StatCard';
import { MockBanner } from '@/components/shared/MockBanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/utils';

export default function OwnerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'owner'],
    queryFn: fetchOwnerDashboard,
  });

  const dashboard = data?.data;
  const stats = dashboard?.stats;

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const today = stats?.todayDeliveries;

  return (
    <div className="space-y-6">
      <MockBanner show={data?.fromMock} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Customers" value={stats?.totalCustomers ?? 0} icon={Users} />
        <StatCard
          label="Today's deliveries"
          value={stats?.activeDeliveries ?? 0}
          icon={Truck}
          trend={today ? `${today.delivered} done · ${today.pending} pending` : undefined}
        />
        <StatCard label="Pending bills" value={stats?.pendingBills ?? 0} icon={FileText} variant="warning" />
        <StatCard
          label="Monthly revenue"
          value={formatCurrency(stats?.monthlyRevenue)}
          icon={IndianRupee}
          variant="success"
        />
        <StatCard
          label="Low stock items"
          value={stats?.lowStockItems ?? 0}
          icon={Package}
          variant="danger"
        />
        <StatCard
          label="Delivery rate"
          value={
            today
              ? `${Math.round((today.delivered / (today.delivered + today.pending + today.missed || 1)) * 100)}%`
              : '—'
          }
          icon={TrendingUp}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-40">
              {(dashboard?.revenueChart ?? []).map((item) => {
                const max = Math.max(...(dashboard.revenueChart?.map((r) => r.amount) ?? [1]));
                const height = `${(item.amount / max) * 100}%`;
                return (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t-md bg-primary/80 min-h-[4px] transition-all"
                      style={{ height }}
                    />
                    <span className="text-xs text-muted-foreground">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent deliveries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(dashboard?.recentDeliveries ?? []).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-lg border border-border p-3 dark:border-slate-700"
              >
                <div>
                  <p className="font-medium text-sm">{d.customer?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.slot} · Qty {d.quantity}
                  </p>
                </div>
                <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
