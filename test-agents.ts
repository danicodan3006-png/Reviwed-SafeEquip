import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🔍 Test connexion et agents...');

    const agentCount = await prisma.agent.count();
    console.log(`📊 Total agents en DB: ${agentCount}`);

    const companies = await prisma.company.findMany({ include: { _count: { select: { agents: true } } } });
    console.log('📦 Companies:');
    companies.forEach(c => console.log(`   - ${c.name}: ${c._count.agents} agents`));

    const teams = await prisma.team.findMany({ include: { _count: { select: { agents: true } } } });
    console.log('👥 Teams:');
    teams.forEach(t => console.log(`   - ${t.name}: ${t._count.agents} agents`));

    // Test getAgents function
    const agents = await prisma.agent.findMany({
        include: { company: true, team: true },
        take: 5
    });
    console.log('🧑 Premiers 5 agents:');
    agents.forEach(a => console.log(`   - ${a.lastName} ${a.firstName} (${a.matricule}) - ${a.company?.name}`));
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
        pool.end();
    });
