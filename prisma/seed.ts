import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { formatEnvError, seedEnvSchema } from '../src/lib/env-schema';

async function main(): Promise<void> {
  const parsed = seedEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error(formatEnvError(parsed.error));
    process.exit(1);
  }
  const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: password } = parsed.data;

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.$queryRaw<Array<{ id: string; email: string }>>`
      SELECT id, email FROM "User" WHERE LOWER(email) = LOWER(${email}) LIMIT 1`;
    if (existing[0]) {
      console.log(`Admin ${existing[0].email} already existed – left unchanged`);
      return;
    }
    await prisma.user.create({
      data: { email, passwordHash: await bcrypt.hash(password, 12), role: 'ADMIN' },
    });
    console.log(`Admin ${email} created`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
