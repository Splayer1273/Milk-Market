import { z } from 'zod';

export const createPurchaseSchema = z.object({
  vendorId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().positive(),
  rate: z.number().positive(),
  billUrl: z.string().url().optional(),
  notes: z.string().optional(),
});

export const createReturnSchema = z.object({
  vendorId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().positive(),
  rate: z.number().positive(),
  notes: z.string().optional(),
});

export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({ page: z.string().optional(), limit: z.string().optional() });
