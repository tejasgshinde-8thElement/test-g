import 'server-only';
import { createSafeActionClient } from 'next-safe-action';
import { toUserMessage } from './errors';
import { logger } from './logger';

export const actionClient = createSafeActionClient({
  handleServerError(error) {
    logger.error('Server action failed', error);
    return toUserMessage(error);
  },
});
