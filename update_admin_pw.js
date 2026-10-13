const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'ragilkurniawan174@gmail.com';
  // Generate random password
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
  let password = '';
  for (let i = 0; i < 14; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  
  await prisma.user.update({
    where: { email },
    data: {
      passwordHash: passwordHash
    }
  });
  
  console.log(`NEW_PASSWORD=${password}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
