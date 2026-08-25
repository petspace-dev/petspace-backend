import { PrismaClient } from '@prisma/client';

const TABLES = [
  'Notification',
  'DeviceToken',
  'ContentReport',
  'Sighting',
  'FoundReport',
  'LostReport',
  'Pet',
  'User',
];

if (!process.argv.includes('--yes')) {
  console.error(
    'Esto borra TODOS los datos de la base (usuarios, mascotas, reportes, todo).\n' +
      'Vuelve a correr el comando agregando --yes para confirmar:\n' +
      '  node scripts/reset-db.mjs --yes',
  );
  process.exit(1);
}

const prisma = new PrismaClient();
await prisma.$executeRawUnsafe(
  `TRUNCATE TABLE ${TABLES.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE;`,
);
console.log('Listo — la base de datos quedó en 0.');
await prisma.$disconnect();
