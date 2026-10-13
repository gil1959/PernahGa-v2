const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'ragilkurniawan174@gmail.com';
  const password = 'AdminSecurePega2026!';
  
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  
  const existingAdmin = await prisma.user.findUnique({ where: { email } });
  
  if (existingAdmin) {
    await prisma.user.update({
      where: { email },
      data: {
        passwordHash: passwordHash,
        role: 'ADMIN',
        emailVerified: true
      }
    });
    console.log('Admin account UPDATED successfully!');
  } else {
    const admin = await prisma.user.create({
      data: {
        name: 'Ragil Kurniawan (Admin)',
        email: email,
        phone: '081234567890',
        passwordHash: passwordHash,
        role: 'ADMIN',
        emailVerified: true
      }
    });
    
    await prisma.business.create({
      data: {
        name: 'PernahGa HQ',
        userId: admin.id
      }
    });
    console.log('Admin account CREATED successfully!');
  }
  
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
