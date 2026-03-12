import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    const tableNames = [
        'permission', 'rolePermission', 'customRole', 'checklistTemplate', 
        'trainingModule', 'emailTemplate', 'quotationConfig', 'policyRule'
    ];

    const counts: Record<string, number> = {};
    for (const name of tableNames) {
        try {
            counts[name] = await (prisma as any)[name].count();
        } catch (e) {
            counts[name] = -1;
        }
    }
    console.log('Internal Counts:', JSON.stringify(counts, null, 2));
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
