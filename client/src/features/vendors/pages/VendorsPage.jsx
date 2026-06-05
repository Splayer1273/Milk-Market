import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { IndianRupee } from 'lucide-react';
import { fetchVendors, fetchVendor, recordVendorPayment } from '@/services/vendors.service';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Input } from '@/components/ui/Input';
import { MockBanner } from '@/components/shared/MockBanner';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function VendorsPage() {
  const [selectedId, setSelectedId] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => fetchVendors({ limit: 50 }),
  });

  const { data: vendorDetail } = useQuery({
    queryKey: ['vendors', selectedId],
    queryFn: () => fetchVendor(selectedId),
    enabled: !!selectedId,
  });

  const paymentMutation = useMutation({
    mutationFn: () =>
      recordVendorPayment(selectedId, { amount: Number(paymentAmount), notes: 'UI payment' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      setPaymentAmount('');
      toast('Payment recorded');
    },
    onError: () => toast('Payment failed', 'error'),
  });

  const vendors = data?.data ?? [];
  const ledger = vendorDetail?.ledgerEntries ?? [];
  const balance = ledger[0]?.balance ?? 0;

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      {isLoading ? (
        <SkeletonTable rows={4} cols={2} />
      ) : (
        <div className="space-y-3">
          {vendors.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedId(v.id)}
              className="w-full text-left rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
            >
              <p className="font-semibold">{v.name}</p>
              <p className="text-sm text-muted-foreground">{v.contactNumber}</p>
              <p className="text-xs text-muted-foreground mt-1">{v.paymentTerms}</p>
            </button>
          ))}
        </div>
      )}

      <Sheet
        open={!!selectedId}
        onOpenChange={(o) => !o && setSelectedId(null)}
        title={vendorDetail?.name ?? 'Vendor'}
        description={`Ledger balance: ${formatCurrency(balance)}`}
        side="bottom"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Payment amount"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
            />
            <Button onClick={() => paymentMutation.mutate()} disabled={!paymentAmount}>
              <IndianRupee className="h-4 w-4" />
              Pay
            </Button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            <p className="text-sm font-medium">Recent ledger</p>
            {ledger.map((e) => (
              <div key={e.id} className="text-xs flex justify-between border-b border-border pb-1 dark:border-slate-700">
                <span>{e.description}</span>
                <span>{formatCurrency(e.balance)}</span>
              </div>
            ))}
            {ledger.length === 0 && <p className="text-xs text-muted-foreground">No entries</p>}
          </div>
        </div>
      </Sheet>
    </div>
  );
}
