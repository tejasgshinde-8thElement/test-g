import 'server-only';
import { getServerSession, type Session } from 'next-auth';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { findUserById } from '../queries/find-user-by-id';
import { authOptions } from './auth-options';

// Returns the user's current account from the database. Null when the cookie is
// missing or the account no longer exists. A database error rejects (never null),
// so an outage shows the friendly error instead of signing the user out.
export const getSession = cache(async (): Promise<Session | null> => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const row = await findUserById(session.user.id);
  if (!row) return null;
  return { ...session, user: { id: row.id, email: row.email, role: row.role } };
});

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect('/sign-in');
  return session;
}
