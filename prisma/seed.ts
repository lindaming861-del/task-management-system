import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'user@local.test';
  const password = '123456';
  const name = 'Demo';

  const hashed = bcrypt.hashSync(password, 10);

  const u = await prisma.user.upsert({
    where: { email },
    update: { password: hashed, name },
    create: { email, name, password: hashed },
  });

  console.log('種子使用者已建立：', u.email);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
