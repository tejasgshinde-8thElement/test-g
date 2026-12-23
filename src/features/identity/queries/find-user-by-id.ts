import 'server-only';
import { prisma } from '@/lib/prisma';

export async function findUserById(
  id: string,
): Promise<{ id: string; email: string; role: 'USER' | 'ADMIN' } | null> {
  const rows = await prisma.$queryRaw<
    Array<{ id: string; email: string; role: 'USER' | 'ADMIN' }>
  >`SELECT id, email, role FROM "User" WHERE id = ${id} LIMIT 1`;
  return rows[0] ?? null;
}
