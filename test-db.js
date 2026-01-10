// Quick test for Prisma connection
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
    try {
        const count = await prisma.department.count();
        console.log('✅ Connection successful! Departments:', count);
    } catch (error) {
        console.log('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

test();
