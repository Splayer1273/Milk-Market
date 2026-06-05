import { z } from 'zod';

export const createExpenseSchema = z.object({
  category: z.enum(['VENDOR_PAYMENT', 'SALARY', 'FUEL', 'VEHICLE_MAINTENANCE', 'MISC']),
  amount: z.number().positive(),
  description: z.string().min(3),
  expenseDate: z.string().optional(),
  receiptUrl: z.string().url().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();
export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  category: z.enum(['VENDOR_PAYMENT', 'SALARY', 'FUEL', 'VEHICLE_MAINTENANCE', 'MISC']).optional(),
});
