import { z } from 'zod';
import { normalizedEmailSchema } from './email';

export const runtimeEnvSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    error: 'must be a PostgreSQL address (postgres:// or postgresql://)',
  }),
  NEXTAUTH_URL: z.url({ protocol: /^https?$/, error: 'must be an http:// or https:// address' }),
  NEXTAUTH_SECRET: z.string().min(32),
});

export type RuntimeEnv = z.infer<typeof runtimeEnvSchema>;

export const seedEnvSchema = z.object({
  DATABASE_URL: z.url(),
  SEED_ADMIN_EMAIL: normalizedEmailSchema,
  SEED_ADMIN_PASSWORD: z.string().min(8),
});

export type SeedEnv = z.infer<typeof seedEnvSchema>;

export function formatEnvError(error: z.ZodError): string {
  const lines = error.issues.map((issue) => {
    const name = issue.path.length > 0 ? issue.path.join('.') : '(environment)';
    const reason = issue.code === 'invalid_type' && issue.input === undefined ? 'is missing' : issue.message;
    return `- ${name}: ${reason}`;
  });
  return `Invalid environment variables:\n${lines.join('\n')}`;
}
