import { loadEnvConfig } from '@next/env';
import { formatEnvError, runtimeEnvSchema } from '../src/lib/env-schema';

loadEnvConfig(process.cwd());

const result = runtimeEnvSchema.safeParse(process.env);
if (!result.success) {
  console.error(formatEnvError(result.error));
  process.exit(1);
}
