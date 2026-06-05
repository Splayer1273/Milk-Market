import { z } from 'zod';

export const createWorkerSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().min(10).max(15),
  password: z.string().min(8),
  address: z.string().optional(),
  joiningDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  salary: z.number().nonnegative(),
  routeId: z.string().uuid().optional(),
});

export const updateWorkerSchema = createWorkerSchema.partial().omit({ password: true });
export const assignRouteSchema = z.object({ routeId: z.string().uuid() });
export const attendanceSchema = z.object({
  date: z.string(),
  status: z.enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE']),
  notes: z.string().optional(),
});
export const salarySchema = z.object({
  month: z.number().min(1).max(12),
  year: z.number().min(2020),
  deductions: z.number().nonnegative().default(0),
  bonus: z.number().nonnegative().default(0),
});
export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
});
