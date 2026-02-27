import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword('Password123!');

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@example.com',
      passwordHash
    }
  });

  await prisma.todo.createMany({
    data: [
      {
        userId: user.id,
        title: 'Set up your dashboard',
        description: 'Review the dashboard layout and stats widgets.',
        completed: true,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2)
      },
      {
        userId: user.id,
        title: 'Create your first todo',
        description: 'Add a new task to stay organized.',
        completed: false,
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5)
      },
      {
        userId: user.id,
        title: 'Update profile details',
        description: 'Make sure your name is up to date.',
        completed: false
      }
    ]
  });
}

main()
  .catch(error => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
