import { PrismaClient } from '@prisma/client';

const email = process.argv[2];
if (!email) {
  console.error('Uso: node scripts/promote-admin.mjs <email>');
  process.exit(1);
}

const prisma = new PrismaClient();
const user = await prisma.user.update({
  where: { email },
  data: { role: 'ADMIN' },
});
console.log(`${user.email} ahora es ${user.role}`);
await prisma.$disconnect();
