import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import {
  fetchExpenses,
  createExpense,
  deleteExpense,
  EXPENSE_CATEGORIES,
} from '@/services/expenses.service';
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

export default function ExpensesPage() {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('');
  const [form, setForm] = useState({ category: 'MISC', amount: '', description: '' });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['expenses', { category }],
    queryFn: () => fetchExpenses({ category: category || undefined, limit: 50 }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createExpense({
        ...form,
        amount: Number(form.amount),
        expenseDate: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      setOpen(false);
      setForm({ category: 'MISC', amount: '', description: '' });
      toast('Expense added');
    },
    onError: () => toast('Failed to add expense', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast('Expense removed');
    },
  });

  const expenses = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-2">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600"
        >
          <option value="">All categories</option>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </div>

      {isLoading ? (
        <SkeletonTable />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.length === 0 ? (
              <TableEmpty colSpan={5} />
            ) : (
              expenses.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{formatDate(e.expenseDate)}</TableCell>
                  <TableCell>{e.category}</TableCell>
                  <TableCell>{e.description}</TableCell>
                  <TableCell>{formatCurrency(e.amount)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(e.id)}>
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}

      <Sheet open={open} onOpenChange={setOpen} title="Add expense" side="bottom">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Category</label>
            <select
              value={form.category}
              onChange={(ev) => setForm((f) => ({ ...f, category: ev.target.value }))}
              className="flex h-10 w-full rounded-lg border border-border px-3 text-sm dark:bg-slate-800 dark:border-slate-600 mt-1"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Amount</label>
            <Input
              type="number"
              value={form.amount}
              onChange={(ev) => setForm((f) => ({ ...f, amount: ev.target.value }))}
            />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <Input
              value={form.description}
              onChange={(ev) => setForm((f) => ({ ...f, description: ev.target.value }))}
            />
          </div>
          <Button
            className="w-full"
            disabled={createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            Save expense
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
