/**
 * FLUSH FICTITIOUS DATA
 * 
 * This script clears all "seeded" operational data from the database
 * while preserving the system's core logic (Permissions, Super Admin User).
 */

import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🧹 Starting database flush (Fictitious Data)...');

    // 1. Transactional/Operational Data (Delete in reverse dependency order)
    
    console.log('   - Clearing Training & HR data...');
    try {
        await prisma.trainingPlanItem.deleteMany();
        await prisma.trainingPlan.deleteMany();
        await prisma.trainerQualification.deleteMany();
        await prisma.trainingSession.deleteMany();
        await prisma.trainer.deleteMany();
    } catch (e) { console.warn('     ! Some Training tables skipped'); }

    console.log('   - Clearing Checklists & Inspections...');
    try {
        await prisma.checklistResponse.deleteMany();
        await prisma.checklistSubmission.deleteMany();
        // VME tables (using any to avoid type check issues on specific naming)
        await (prisma as any).vMEInspection.deleteMany();
        await (prisma as any).vMEEquipment.deleteMany();
    } catch (e) { console.warn('     ! Some Inspection tables skipped'); }

    console.log('   - Clearing Incidents & Handovers...');
    try {
        await prisma.incident.deleteMany();
        await prisma.handoverDispute.deleteMany();
        await prisma.handoverEntry.deleteMany();
        await prisma.handover.deleteMany();
    } catch (e) { console.warn('     ! Some Handover tables skipped'); }

    console.log('   - Clearing Attendance...');
    try {
        await prisma.attendanceEntry.deleteMany();
        await prisma.attendance.deleteMany();
    } catch (e) { console.warn('     ! Some Attendance tables skipped'); }

    // 2. Organization Structure
    console.log('   - Clearing Structure (Teams, Departments, Agents)...');
    try {
        await prisma.activityLog.deleteMany();
        await prisma.escalationTicket.deleteMany();
        await prisma.teamKPI.deleteMany();
        await prisma.agent.deleteMany();
        await prisma.team.deleteMany();
        await prisma.section.deleteMany();
        await prisma.department.deleteMany();
    } catch (e) { console.warn('     ! Some Structure tables skipped'); }
    
    // 3. User & Company
    console.log('   - Cleaning Users & Companies (Preserving Zeus)...');
    const superAdminEmail = 'dank@opticampustech.com';
    try {
        await prisma.userRole.deleteMany({
            where: { user: { email: { not: superAdminEmail } } }
        });
        
        await prisma.user.deleteMany({
            where: { email: { not: superAdminEmail } }
        });

        await prisma.company.deleteMany();
        await prisma.prospect.deleteMany();
    } catch (e) { console.warn('     ! Some User/Company tables skipped'); }

    console.log('✅ Database successfully flushed!');
    console.log('   Preserved: Super Admin (Zeus), Permissions, Config.');
}

main()
    .catch((e) => {
        console.error('❌ Flush failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
