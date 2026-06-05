import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  mobile: z.string().min(10, 'Valid mobile required'),
  address: z.string().min(5, 'Address required'),
  area: z.string().optional(),
  routeId: z.string().optional(),
  productId: z.string().optional(),
  quantity: z.coerce.number().positive().default(1),
  morningDelivery: z.boolean().default(true),
  eveningDelivery: z.boolean().default(false),
  notes: z.string().optional(),
});

export function CustomerForm({ defaultValues, routes = [], products = [], onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      quantity: 1,
      morningDelivery: true,
      eveningDelivery: false,
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input {...register('name')} />
        {errors.name && <p className="text-xs text-danger mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Mobile</label>
        <Input {...register('mobile')} />
        {errors.mobile && <p className="text-xs text-danger mt-1">{errors.mobile.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Address</label>
        <Input {...register('address')} />
        {errors.address && <p className="text-xs text-danger mt-1">{errors.address.message}</p>}
      </div>
      <div>
        <label className="text-sm font-medium">Area</label>
        <Input {...register('area')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium">Route</label>
          <select
            {...register('routeId')}
            className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
          >
            <option value="">None</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Product</label>
          <select
            {...register('productId')}
            className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
          >
            <option value="">None</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.name} ({p.packetSize})
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Daily quantity</label>
        <Input type="number" step="0.5" {...register('quantity')} />
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('morningDelivery')} className="rounded" />
          Morning
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('eveningDelivery')} className="rounded" />
          Evening
        </label>
      </div>
      <div>
        <label className="text-sm font-medium">Notes</label>
        <Input {...register('notes')} />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Saving...' : 'Save customer'}
      </Button>
    </form>
  );
}
