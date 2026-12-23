import { z } from 'zod';

export const signInEmailSchema = z.string().trim().pipe(z.email());
export const normalizedEmailSchema = z.string().trim().toLowerCase().pipe(z.email());
