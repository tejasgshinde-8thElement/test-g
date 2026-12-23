import { z } from 'zod';
import { signInEmailSchema } from '@/lib/email';

export const signInSchema = z.object({
  email: signInEmailSchema,
  password: z.string().min(1),
});

export type SignInInput = z.infer<typeof signInSchema>;
