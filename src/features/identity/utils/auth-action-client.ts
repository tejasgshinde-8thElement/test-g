import 'server-only';
import { UserFacingError } from '@/lib/errors';
import { actionClient } from '@/lib/safe-action';
import { getSession } from './session';

// Server action order, followed by every action built on this client:
//   1. check access      -> the middleware below (needs a signed-in session)
//   2. validate input    -> .inputSchema(zodSchema)
//   3. call a service    -> services write to the database; they never read
//                           the session or refresh pages
//   4. refresh the page  -> revalidatePath(...) in the action, after the service
export const authActionClient = actionClient.use(async ({ next }) => {
  const session = await getSession();
  if (!session) throw new UserFacingError('Please sign in to continue.');
  return next({ ctx: { session } });
});
