// Prisma Client - Prisma v7 with Neon Serverless Driver
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

// Connection string from environment or fallback
const connectionString = process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrismaClient() {
    const adapter = new PrismaNeon({ connectionString });

    return new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;
