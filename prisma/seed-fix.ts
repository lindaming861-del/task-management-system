import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "user@local.test";
  const password = "123456";
  const name = "Demo";

  // 如果存在，強制用 bcrypt 重寫密碼
  const existing = await prisma.user.findUnique({ where: { email } });
  const hashed = bcrypt.hashSync(password, 10);

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { password: hashed, name },
    });
    console.log("重置密碼為 bcrypt hash:", email);
  } else {
    await prisma.user.create({
      data: { email, name, password: hashed },
    });
    console.log("建立種子使用者:", email);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(() => prisma.$disconnect());