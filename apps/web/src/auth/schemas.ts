import { z } from 'zod';

// Messages are i18n keys, translated where the field error renders (fieldError).
import type { LoginRequest, RegisterRequest } from '@rag-ats/shared';

const credentials = z.object({
  email: z.string().trim().pipe(z.email('validation.email')),
  password: z.string().min(8, 'validation.passwordMin'),
}) satisfies z.ZodType<LoginRequest & RegisterRequest>;

export const loginSchema = credentials;

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = credentials
  .extend({ confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'validation.passwordsMismatch',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
