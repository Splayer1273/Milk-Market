import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(2),
  brand: z.string().min(1),
  packetSize: z.string().min(1),
  purchasePrice: z.number().positive(),
  sellingPrice: z.number().positive(),
  stock: z.number().nonnegative().default(0),
  lowStockThreshold: z.number().nonnegative().default(10),
});

export const updateProductSchema = createProductSchema.partial();
export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({ page: z.string().optional(), limit: z.string().optional(), search: z.string().optional(), lowStock: z.string().optional() });
