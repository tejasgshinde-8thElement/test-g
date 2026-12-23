import 'server-only';
import { prisma } from '@/lib/prisma';

export function findUserByEmail(
  email: string,
): Promise<{ id: string; email: string; passwordHash: string; role: 'USER' | 'ADMIN' } | null> {
  return prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, passwordHash: true, role: true },
  });
}
