import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Download } from 'lucide-react';
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  suspendCustomer,
  exportCustomers,
} from '@/services/customers.service';
import { fetchRoutes } from '@/services/routes.service';
import { fetchProducts } from '@/services/products.service';
import { Button } from '@/components/ui/Button';
import { Badge, statusToBadgeVariant } from '@/components/ui/Badge';
import { MockBanner } from '@/components/shared/MockBanner';
import { Sheet } from '@/components/ui/Sheet';
import { CustomerForm } from '../components/CustomerForm';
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
import { CUSTOMER_STATUSES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['customers', { search, status, page }],
    queryFn: () => fetchCustomers({ search, status: status || undefined, page, limit: 20 }),
  });

  const { data: routes = [] } = useQuery({ queryKey: ['routes'], queryFn: fetchRoutes });
  const { data: productsData } = useQuery({ queryKey: ['products'], queryFn: () => fetchProducts() });
  const products = productsData?.data ?? [];

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? updateCustomer(editing.id, payload) : createCustomer(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setSheetOpen(false);
      setEditing(null);
      toast(editing ? 'Customer updated' : 'Customer created');
    },
    onError: (e) => toast(e?.response?.data?.message || 'Save failed', 'error'),
  });

  const suspendMutation = useMutation({
    mutationFn: suspendCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast('Customer suspended');
    },
  });

  const customers = data?.data ?? [];
  const pagination = data?.pagination;

  const openCreate = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setSheetOpen(true);
  };

  const handleExport = async () => {
    try {
      const rows = await exportCustomers();
      const csv = [
        ['Name', 'Mobile', 'Area', 'Status'].join(','),
        ...rows.map((r) =>
          [r.name, r.mobile, r.area || '', r.status].map((v) => `"${v}"`).join(',')
        ),
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'customers.csv';
      a.click();
      toast('Export downloaded');
    } catch {
      toast('Export failed', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <MockBanner show={data?.fromMock} />

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search name, mobile, area..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className={cn(
              'flex h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
              'dark:bg-slate-800 dark:border-slate-600'
            )}
          />
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setStatus('');
            setPage(1);
          }}
          className={cn(
            'shrink-0 rounded-full px-3 py-1 text-xs font-medium border',
            !status ? 'bg-primary text-white border-primary' : 'border-border dark:border-slate-600'
          )}
        >
          All
        </button>
        {CUSTOMER_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={cn(
              'shrink-0 rounded-full px-3 py-1 text-xs font-medium border',
              status === s ? 'bg-primary text-white border-primary' : 'border-border dark:border-slate-600'
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.length === 0 ? (
                  <TableEmpty colSpan={6} />
                ) : (
                  customers.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">{c.name}</TableCell>
                      <TableCell>{c.mobile}</TableCell>
                      <TableCell>{c.area ?? '—'}</TableCell>
                      <TableCell>{c.product?.name ?? '—'}</TableCell>
                      <TableCell>
                        <Badge variant={statusToBadgeVariant(c.status)}>{c.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(c)}>
                          Edit
                        </Button>
                        {c.status === 'ACTIVE' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => suspendMutation.mutate(c.id)}
                          >
                            Suspend
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="md:hidden space-y-3">
            {customers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openEdit(c)}
                className="w-full text-left rounded-lg border border-border p-4 dark:border-slate-700 bg-card dark:bg-slate-800"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{c.mobile}</p>
                  </div>
                  <Badge variant={statusToBadgeVariant(c.status)}>{c.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground truncate">{c.address}</p>
              </button>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title={editing ? 'Edit customer' : 'Add customer'}
        side="bottom"
      >
        <CustomerForm
          routes={routes}
          products={products}
          defaultValues={editing}
          loading={saveMutation.isPending}
          onSubmit={(values) => saveMutation.mutate(values)}
        />
      </Sheet>
    </div>
  );
}
