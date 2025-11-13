const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testPrisma() {
  try {
    console.log('Testing Prisma connection...');
    
    // Test if we can access the user model
    const userCount = await prisma.user.count();
    console.log('✅ User model works! Count:', userCount);
    
    const employeeCount = await prisma.employee.count();
    console.log('✅ Employee model works! Count:', employeeCount);
    
  } catch (error) {
    console.error('❌ Prisma error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testPrisma();