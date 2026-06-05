import { z } from 'zod';

export const loginSchema = z.object({
  mobile: z.string().min(10).max(15),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  mobile: z.string().min(10).max(15),
  email: z.string().email().optional(),
  password: z.string().min(8).regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain number'),
  role: z.enum(['ADMIN', 'OWNER', 'WORKER', 'CUSTOMER']).optional(),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export const forgotPasswordSchema = z.object({
  mobile: z.string().min(10).max(15),
});

export const resetPasswordSchema = z.object({
  mobile: z.string().min(10).max(15),
  otp: z.string().length(6),
  newPassword: z.string().min(8),
});

export const verifyOtpSchema = z.object({
  mobile: z.string().min(10).max(15),
  otp: z.string().length(6),
  purpose: z.string(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
