import 'server-only';
import { formatEnvError, runtimeEnvSchema, type RuntimeEnv } from './env-schema';

let cached: RuntimeEnv | undefined;

// Validates on first call, then returns the memoized result. Never call at module scope.
export function getEnv(): RuntimeEnv {
  if (cached) return cached;
  const result = runtimeEnvSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(formatEnvError(result.error));
  }
  cached = result.data;
  return cached;
}
