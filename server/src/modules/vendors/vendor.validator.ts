import { z } from 'zod';

export const createVendorSchema = z.object({
  name: z.string().min(2),
  contactNumber: z.string().min(10),
  address: z.string().optional(),
  milkBrands: z.array(z.string()).default([]),
  paymentTerms: z.string().optional(),
});

export const updateVendorSchema = createVendorSchema.partial();
export const vendorPaymentSchema = z.object({
  amount: z.number().positive(),
  notes: z.string().optional(),
});
export const idParamSchema = z.object({ id: z.string().uuid() });
export const querySchema = z.object({ page: z.string().optional(), limit: z.string().optional(), search: z.string().optional() });
