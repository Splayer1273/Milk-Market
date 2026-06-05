import { z } from 'zod';

export const generateBillSchema = z.object({
  customerId: z.string().uuid().optional(),
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
});

export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  month: z.string().optional(),
  year: z.string().optional(),
  status: z.enum(['DRAFT', 'GENERATED', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED']).optional(),
});
