import { z } from 'zod';

export const generateSheetSchema = z.object({
  date: z.string(),
  routeId: z.string().uuid().optional(),
});

export const updateDeliverySchema = z.object({
  status: z.enum(['PENDING', 'DELIVERED', 'MISSED', 'CANCELLED']),
  notes: z.string().optional(),
  issueReport: z.string().optional(),
});

export const assignWorkerSchema = z.object({ workerId: z.string().uuid() });
export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  date: z.string().optional(),
  status: z.enum(['PENDING', 'DELIVERED', 'MISSED', 'CANCELLED']).optional(),
  workerId: z.string().uuid().optional(),
});
