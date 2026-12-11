import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEMO_USERS = [
  { name: 'Rahul Sharma', email: 'rahul@example.com', role: 'Admin' },
  { name: 'Priya Patel', email: 'priya@example.com', role: 'Manager' },
  { name: 'Amit Verma', email: 'amit@example.com', role: 'User' },
  { name: 'Neha Joshi', email: 'neha@example.com', role: 'User' },
  { name: 'Karan Mehta', email: 'karan@example.com', role: 'Manager' },
] as const;

async function main() {
  // Seed POC demo login account (plain-text demo password is intentional for POC only)
  await prisma.demoAccount.upsert({
    where: { username: 'admin' },
    update: {
      password: 'admin123',
      displayName: 'Demo Admin',
      role: 'Admin',
    },
    create: {
      username: 'admin',
      password: 'admin123',
      displayName: 'Demo Admin',
      role: 'Admin',
    },
  });

  // Seed dummy users for User Management CRUD
  for (const user of DEMO_USERS) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
      },
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  }

  console.log('Seeded demo account (admin) and 5 dummy users successfully.');
}

main()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
