import { z } from 'zod';

export const createOrderSchema = z.object({ billId: z.string().uuid() });
export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});
export const querySchema = z.object({ page: z.string().optional(), limit: z.string().optional(), status: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional() });
