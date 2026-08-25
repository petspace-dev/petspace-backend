import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const users = await prisma.user.findMany({
  select: { email: true, fullName: true, role: true, createdAt: true },
  orderBy: { createdAt: 'desc' },
});

if (users.length === 0) {
  console.log('No hay usuarios registrados.');
} else {
  console.table(users);
}

await prisma.$disconnect();
