import 'server-only';
import { prisma } from '@/lib/prisma';

export async function findUserByEmail(
  email: string,
): Promise<{ id: string; email: string; passwordHash: string; role: 'USER' | 'ADMIN' } | null> {
  const rows = await prisma.$queryRaw<
    Array<{ id: string; email: string; passwordHash: string; role: 'USER' | 'ADMIN' }>
  >`SELECT id, email, "passwordHash", role FROM "User" WHERE LOWER(email) = LOWER(${email}) ORDER BY (email = ${email}) DESC, "createdAt" ASC, id ASC LIMIT 1`;
  return rows[0] ?? null;
}
