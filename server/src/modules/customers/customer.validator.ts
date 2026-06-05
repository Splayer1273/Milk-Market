import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z.string().min(2),
  mobile: z.string().min(10).max(15),
  address: z.string().min(5),
  area: z.string().optional(),
  routeId: z.string().uuid().optional(),
  productId: z.string().uuid().optional(),
  quantity: z.number().positive().default(1),
  morningDelivery: z.boolean().default(true),
  eveningDelivery: z.boolean().default(false),
  notes: z.string().optional(),
  createLogin: z.boolean().default(false),
  password: z.string().min(8).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const customerQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'PAUSED']).optional(),
  routeId: z.string().uuid().optional(),
  area: z.string().optional(),
});

export const idParamSchema = z.object({ id: z.string().uuid() });

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
