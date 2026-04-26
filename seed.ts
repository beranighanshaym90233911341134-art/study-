import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient({ log: ['info'] });

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.user.upsert({
    where: { email: 'admin@studyhub.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@studyhub.com',
      password: hashedPassword,
      role: 'ADMIN',
      isPaid: true,
    },
  });

  console.log('Admin user seeded successfully. Email: admin@studyhub.com, Password: admin123');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
