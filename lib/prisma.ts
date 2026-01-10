// Prisma Client with PostgreSQL Adapter for Neon
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

// Create Postgres connection pool
const pool = new Pool({ connectionString: DATABASE_URL });

// Create Prisma adapter
const adapter = new PrismaPg(pool);

// Singleton pattern for Next.js
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;
