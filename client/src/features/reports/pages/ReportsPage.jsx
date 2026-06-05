import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  fetchProfitReport,
  fetchMonthlyRevenue,
  fetchMonthlyExpenses,
  fetchCustomerOutstanding,
  fetchVendorOutstanding,
  fetchDailyDelivery,
} from '@/services/reports.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/shared/StatCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { formatCurrency } from '@/lib/utils';
import { TrendingUp, TrendingDown, Users, Building2 } from 'lucide-react';

export default function ReportsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const today = now.toISOString().split('T')[0];

  const { data: profit, isLoading: profitLoading } = useQuery({
    queryKey: ['reports', 'profit', month, year],
    queryFn: () => fetchProfitReport(month, year),
  });

  const { data: revenue } = useQuery({
    queryKey: ['reports', 'revenue', month, year],
    queryFn: () => fetchMonthlyRevenue(month, year),
  });

  const { data: expenses } = useQuery({
    queryKey: ['reports', 'expenses', month, year],
    queryFn: () => fetchMonthlyExpenses(month, year),
  });

  const { data: customerOutstanding = [] } = useQuery({
    queryKey: ['reports', 'customer-outstanding'],
    queryFn: fetchCustomerOutstanding,
  });

  const { data: vendorOutstanding = [] } = useQuery({
    queryKey: ['reports', 'vendor-outstanding'],
    queryFn: fetchVendorOutstanding,
  });

  const { data: dailyDelivery } = useQuery({
    queryKey: ['reports', 'daily', today],
    queryFn: () => fetchDailyDelivery(today),
  });

  if (profitLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="h-9 rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              {new Date(2000, i).toLocaleString('default', { month: 'long' })}
            </option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="h-9 rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
        >
          {[year - 1, year, year + 1].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Revenue" value={formatCurrency(profit?.revenue ?? revenue?.total)} icon={TrendingUp} variant="success" />
        <StatCard label="Expenses" value={formatCurrency(profit?.expenses ?? expenses?.total)} icon={TrendingDown} variant="warning" />
        <StatCard label="Profit" value={formatCurrency(profit?.profit)} icon={TrendingUp} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s deliveries</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-4 gap-2 text-center text-sm">
          <div>
            <p className="font-bold text-lg">{dailyDelivery?.summary?.total ?? 0}</p>
            <p className="text-muted-foreground">Total</p>
          </div>
          <div>
            <p className="font-bold text-lg text-success">{dailyDelivery?.summary?.delivered ?? 0}</p>
            <p className="text-muted-foreground">Done</p>
          </div>
          <div>
            <p className="font-bold text-lg text-warning">{dailyDelivery?.summary?.pending ?? 0}</p>
            <p className="text-muted-foreground">Pending</p>
          </div>
          <div>
            <p className="font-bold text-lg text-danger">{dailyDelivery?.summary?.missed ?? 0}</p>
            <p className="text-muted-foreground">Missed</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Customer outstanding
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-64 overflow-y-auto">
            {customerOutstanding.slice(0, 10).map((b) => (
              <div key={b.id} className="flex justify-between text-sm border-b border-border pb-2 dark:border-slate-700">
                <span>{b.customer?.name}</span>
                <span className="font-semibold">{formatCurrency(b.total)}</span>
              </div>
            ))}
            {customerOutstanding.length === 0 && (
              <p className="text-sm text-muted-foreground">No outstanding bills</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Vendor outstanding
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-64 overflow-y-auto">
            {vendorOutstanding.map((v) => (
              <div key={v.id} className="flex justify-between text-sm border-b border-border pb-2 dark:border-slate-700">
                <span>{v.name}</span>
                <span className="font-semibold">{formatCurrency(v.outstanding)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {expenses?.byCategory && (
        <Card>
          <CardHeader>
            <CardTitle>Expenses by category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {Object.entries(expenses.byCategory).map(([cat, amt]) => (
              <div key={cat} className="flex justify-between text-sm">
                <span>{cat}</span>
                <span className="font-medium">{formatCurrency(amt)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
