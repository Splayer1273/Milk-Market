import { useQuery } from '@tanstack/react-query';
import { MapPin, CheckCircle, Clock, XCircle } from 'lucide-react';
import { fetchWorkerDashboard } from '@/services/dashboard.service';
import { StatCard } from '@/components/shared/StatCard';
import { MockBanner } from '@/components/shared/MockBanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Link } from 'react-router-dom';

export default function WorkerDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'worker'],
    queryFn: fetchWorkerDashboard,
  });

  const dashboard = data?.data;
  const stats = dashboard?.stats;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MockBanner show={data?.fromMock} />

      <Card className="bg-gradient-to-r from-primary to-primary-700 text-white border-0">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="h-5 w-5" />
            <span className="text-sm opacity-90">Today&apos;s route</span>
          </div>
          <p className="text-2xl font-bold">{stats?.routeName ?? 'Unassigned'}</p>
          <p className="text-sm opacity-80 mt-1">{stats?.todayTotal ?? 0} stops scheduled</p>
        </CardContent>
      </Card>

      <div className="grid gap-4 grid-cols-3">
        <StatCard label="Delivered" value={stats?.delivered ?? 0} icon={CheckCircle} variant="success" />
        <StatCard label="Pending" value={stats?.pending ?? 0} icon={Clock} variant="warning" />
        <StatCard label="Missed" value={stats?.missed ?? 0} icon={XCircle} variant="danger" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Today&apos;s list</CardTitle>
          <Link to="/deliveries">
            <Button variant="outline" size="sm">
              View all
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-2">
          {(dashboard?.deliveries ?? []).map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between rounded-lg border border-border p-3 dark:border-slate-700"
            >
              <div>
                <p className="font-medium">{d.customer?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {d.slot} · {d.quantity} units
                </p>
              </div>
              <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
