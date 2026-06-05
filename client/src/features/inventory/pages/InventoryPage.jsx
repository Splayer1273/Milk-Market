import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, AlertTriangle, Package } from 'lucide-react';
import { fetchProducts, createProduct } from '@/services/products.service';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Input } from '@/components/ui/Input';
import { MockBanner } from '@/components/shared/MockBanner';
import { Card, CardContent } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function InventoryPage() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    brand: '',
    packetSize: '500ml',
    purchasePrice: '',
    sellingPrice: '',
    stock: 0,
    lowStockThreshold: 50,
  });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => fetchProducts(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createProduct({
        ...form,
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setOpen(false);
      toast('Product added');
    },
    onError: () => toast('Failed to add product', 'error'),
  });

  const products = data?.data ?? [];

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      <div className="flex justify-between gap-2">
        <Link to="/purchases">
          <Button variant="outline" size="sm">
            <Package className="h-4 w-4" />
            Purchases
          </Button>
        </Link>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add product
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const low = p.stock <= p.lowStockThreshold;
            return (
              <Card key={p.id} className={low ? 'border-warning' : ''}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{p.brand}</p>
                      <p className="text-sm">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.packetSize}</p>
                    </div>
                    {low && <AlertTriangle className="h-5 w-5 text-warning" />}
                  </div>
                  <p className="text-2xl font-bold mt-2">{p.stock} units</p>
                  <p className="text-sm text-muted-foreground">
                    Sell {formatCurrency(p.sellingPrice)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen} title="Add product" side="bottom">
        <div className="space-y-3">
          {['name', 'brand', 'packetSize'].map((field) => (
            <div key={field}>
              <label className="text-sm font-medium capitalize">{field}</label>
              <Input
                value={form[field]}
                onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
              />
            </div>
          ))}
          {['purchasePrice', 'sellingPrice', 'stock', 'lowStockThreshold'].map((field) => (
            <div key={field}>
              <label className="text-sm font-medium">{field}</label>
              <Input
                type="number"
                value={form[field]}
                onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
              />
            </div>
          ))}
          <Button className="w-full" onClick={() => createMutation.mutate()}>
            Save product
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
