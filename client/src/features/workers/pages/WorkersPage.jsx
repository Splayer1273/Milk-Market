import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Wallet } from 'lucide-react';
import { fetchWorkers, recordAttendance, recordSalary } from '@/services/workers.service';
import { fetchRoutes } from '@/services/routes.service';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Input } from '@/components/ui/Input';
import { MockBanner } from '@/components/shared/MockBanner';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function WorkersPage() {
  const [selected, setSelected] = useState(null);
  const [attendanceForm, setAttendanceForm] = useState({ date: new Date().toISOString().split('T')[0], status: 'PRESENT' });
  const [salaryForm, setSalaryForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    deductions: 0,
    bonus: 0,
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['workers'],
    queryFn: () => fetchWorkers({ limit: 50 }),
  });

  const { data: routes = [] } = useQuery({ queryKey: ['routes'], queryFn: fetchRoutes });

  const attendanceMutation = useMutation({
    mutationFn: () => recordAttendance(selected.id, attendanceForm),
    onSuccess: () => {
      toast('Attendance recorded');
      queryClient.invalidateQueries({ queryKey: ['workers'] });
    },
    onError: () => toast('Attendance failed', 'error'),
  });

  const salaryMutation = useMutation({
    mutationFn: () =>
      recordSalary(selected.id, {
        month: Number(salaryForm.month),
        year: Number(salaryForm.year),
        deductions: Number(salaryForm.deductions) || 0,
        bonus: Number(salaryForm.bonus) || 0,
      }),
    onSuccess: () => {
      toast('Salary recorded');
      setSelected(null);
    },
    onError: () => toast('Salary failed', 'error'),
  });

  const workers = data?.data ?? [];

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      {isLoading ? (
        <SkeletonTable rows={4} cols={3} />
      ) : (
        <div className="space-y-3">
          {workers.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelected(w)}
              className="w-full text-left rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
            >
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">{w.user?.name}</p>
                  <p className="text-sm text-muted-foreground">{w.user?.mobile}</p>
                </div>
                <p className="text-sm font-medium text-primary">{w.route?.name ?? 'No route'}</p>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Salary {formatCurrency(w.salary)} · Joined {formatDate(w.joiningDate)}
              </p>
            </button>
          ))}
        </div>
      )}

      <Sheet
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected?.user?.name}
        description="Attendance & salary"
        side="bottom"
      >
        {selected && (
          <div className="space-y-6">
            <div>
              <h3 className="font-medium flex items-center gap-2 mb-3">
                <Calendar className="h-4 w-4" />
                Attendance
              </h3>
              <div className="space-y-2">
                <Input
                  type="date"
                  value={attendanceForm.date}
                  onChange={(e) => setAttendanceForm((f) => ({ ...f, date: e.target.value }))}
                />
                <select
                  value={attendanceForm.status}
                  onChange={(e) => setAttendanceForm((f) => ({ ...f, status: e.target.value }))}
                  className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
                >
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="HALF_DAY">Half day</option>
                  <option value="LEAVE">Leave</option>
                </select>
                <Button className="w-full" onClick={() => attendanceMutation.mutate()}>
                  Record attendance
                </Button>
              </div>
            </div>
            <div>
              <h3 className="font-medium flex items-center gap-2 mb-3">
                <Wallet className="h-4 w-4" />
                Monthly salary
              </h3>
              <div className="space-y-2">
                <Input
                  type="number"
                  placeholder="Deductions"
                  value={salaryForm.deductions}
                  onChange={(e) => setSalaryForm((f) => ({ ...f, deductions: e.target.value }))}
                />
                <Input
                  type="number"
                  placeholder="Bonus"
                  value={salaryForm.bonus}
                  onChange={(e) => setSalaryForm((f) => ({ ...f, bonus: e.target.value }))}
                />
                <Button className="w-full" onClick={() => salaryMutation.mutate()}>
                  Generate salary (attendance-based)
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Routes: {routes.map((r) => r.name).join(', ') || 'None configured'}
            </p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
