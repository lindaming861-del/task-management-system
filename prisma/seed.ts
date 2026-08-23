import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const u = await prisma.user.upsert({
    where: { email: 'user@local.test' },
    update: {},
    create: { email: 'user@local.test', name: 'Demo', password: '123456' },
  });
  console.log('seed user:', u.email);
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());