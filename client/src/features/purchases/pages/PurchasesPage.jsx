import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { fetchPurchases, createPurchase } from '@/services/purchases.service';
import { fetchVendors } from '@/services/vendors.service';
import { fetchProducts } from '@/services/products.service';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Input } from '@/components/ui/Input';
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
import { useToast } from '@/hooks/useToast';

export default function PurchasesPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ vendorId: '', productId: '', quantity: '', rate: '' });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['purchases'],
    queryFn: () => fetchPurchases({ limit: 50 }),
  });

  const { data: vendorsData } = useQuery({ queryKey: ['vendors'], queryFn: () => fetchVendors() });
  const { data: productsData } = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() });

  const createMutation = useMutation({
    mutationFn: () =>
      createPurchase({
        vendorId: form.vendorId,
        productId: form.productId,
        quantity: Number(form.quantity),
        rate: Number(form.rate),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases', 'products'] });
      setOpen(false);
      toast('Purchase recorded');
    },
    onError: (e) => toast(e?.response?.data?.message || 'Failed', 'error'),
  });

  const purchases = data?.data ?? [];
  const vendors = vendorsData?.data ?? [];
  const products = productsData?.data ?? [];

  return (
    <div className="space-y-4">
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        New purchase
      </Button>

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead>Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases.length === 0 ? (
              <TableEmpty colSpan={5} />
            ) : (
              purchases.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{formatDate(p.purchaseDate)}</TableCell>
                  <TableCell>{p.vendor?.name}</TableCell>
                  <TableCell>{p.product?.name}</TableCell>
                  <TableCell>{p.quantity}</TableCell>
                  <TableCell>{formatCurrency(p.total)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}

      <Sheet open={open} onOpenChange={setOpen} title="Purchase entry" side="bottom">
        <div className="space-y-3">
          <select
            value={form.vendorId}
            onChange={(e) => setForm((f) => ({ ...f, vendorId: e.target.value }))}
            className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800"
          >
            <option value="">Select vendor</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <select
            value={form.productId}
            onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
            className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800"
          >
            <option value="">Select product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.name}
              </option>
            ))}
          </select>
          <Input
            type="number"
            placeholder="Quantity"
            value={form.quantity}
            onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
          />
          <Input
            type="number"
            placeholder="Rate per unit"
            value={form.rate}
            onChange={(e) => setForm((f) => ({ ...f, rate: e.target.value }))}
          />
          <Button className="w-full" onClick={() => createMutation.mutate()}>
            Save purchase
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
