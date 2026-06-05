import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, CalendarPlus } from 'lucide-react';
import {
  fetchDeliveries,
  fetchMyDeliveries,
  generateDeliverySheet,
  updateDeliveryStatus,
} from '@/services/deliveries.service';
import { useAuth } from '@/contexts/AuthContext';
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
import { DELIVERY_STATUSES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function DeliveriesPage() {
  const [status, setStatus] = useState('');
  const { isWorker, isOwner } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const today = new Date().toISOString().split('T')[0];

  const { data, isLoading } = useQuery({
    queryKey: ['deliveries', { status, worker: isWorker }],
    queryFn: () =>
      isWorker
        ? fetchMyDeliveries({ date: today })
        : fetchDeliveries({ status: status || undefined, date: today, limit: 50 }),
  });

  const generateMutation = useMutation({
    mutationFn: () => generateDeliverySheet({ date: today }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      toast('Daily sheet generated');
    },
    onError: (e) => toast(e?.response?.data?.message || 'Failed', 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, newStatus }) => updateDeliveryStatus(id, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast('Delivery updated');
    },
  });

  const deliveries = data?.data ?? [];

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      <div className="flex flex-wrap gap-2 items-center justify-between">
        {!isWorker && (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
          >
            <option value="">All statuses</option>
            {DELIVERY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
        {isOwner && (
          <Button size="sm" onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}>
            <CalendarPlus className="h-4 w-4" />
            Generate today&apos;s sheet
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
                  <TableHead>Customer</TableHead>
                  {!isWorker && <TableHead>Worker</TableHead>}
                  <TableHead>Slot</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Status</TableHead>
                  {isWorker && <TableHead />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {deliveries.length === 0 ? (
                  <TableEmpty colSpan={6} />
                ) : (
                  deliveries.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.customer?.name}</TableCell>
                      {!isWorker && <TableCell>{d.worker?.user?.name ?? '—'}</TableCell>}
                      <TableCell>{d.slot}</TableCell>
                      <TableCell>{d.quantity}</TableCell>
                      <TableCell>
                        <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
                      </TableCell>
                      {isWorker && d.status === 'PENDING' && (
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => statusMutation.mutate({ id: d.id, newStatus: 'DELIVERED' })}
                          >
                            <CheckCircle className="h-4 w-4" />
                            Done
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="md:hidden space-y-3">
            {deliveries.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
              >
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold">{d.customer?.name}</p>
                    <p className="text-sm text-muted-foreground">{d.customer?.address}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {d.slot} · {d.quantity} units · {formatDate(d.deliveryDate)}
                    </p>
                  </div>
                  <Badge variant={statusToBadgeVariant(d.status)}>{d.status}</Badge>
                </div>
                {isWorker && d.status === 'PENDING' && (
                  <Button
                    className="w-full mt-3 min-h-[44px]"
                    onClick={() => statusMutation.mutate({ id: d.id, newStatus: 'DELIVERED' })}
                  >
                    <CheckCircle className="h-5 w-5" />
                    Mark delivered
                  </Button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
