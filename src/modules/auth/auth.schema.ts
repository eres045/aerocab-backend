import { z } from 'zod';

export const sendOtpSchema = z.object({
  phone: z.string().min(8).max(16),
  role: z.enum(['rider', 'driver']).optional().default('rider'),
});

export const verifyOtpSchema = z.object({
  phone: z.string().min(8).max(16),
  code: z.string().length(6),
  role: z.enum(['rider', 'driver']).optional().default('rider'),
  name: z.string().min(1).max(80).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});
