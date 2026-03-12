/**
 * SafeEquip - Database Cleanup Script
 * ------------------------------------
 * Deletes ALL seeded demo/operational data while preserving:
 *   ✅ Permission records (RBAC system)
 *   ✅ Users where isSuperAdmin = true
 *   ✅ QuotationConfig (business config)
 *
 * Run with: npx tsx scripts/clean-db.ts
 */

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function cleanDatabase() {
    console.log('\n🧹 SafeEquip Database Cleanup — Starting...\n');

    // ── 1. Deepest leaf records first ─────────────────────────────────────────
    console.log('→ Checklist data...');
    await prisma.checklistResponse.deleteMany({});
    await prisma.checklistSubmission.deleteMany({});
    await prisma.checklistItem.deleteMany({});
    await prisma.checklistTemplate.deleteMany({});

    console.log('→ VME Equipment & Inspections...');
    await prisma.vMEInspection.deleteMany({});
    await prisma.vMEEquipment.deleteMany({});

    console.log('→ Training Plans...');
    await prisma.trainingPlanItem.deleteMany({});
    await prisma.trainingPlan.deleteMany({});

    console.log('→ Training Sessions & Modules...');
    await prisma.trainerQualification.deleteMany({});
    await prisma.trainingSession.deleteMany({});
    await prisma.roleSkillRequirement.deleteMany({});
    await prisma.trainingModule.deleteMany({});
    await prisma.trainer.deleteMany({});

    console.log('→ Attendance records...');
    await prisma.attendanceEntry.deleteMany({});
    await prisma.attendance.deleteMany({});

    console.log('→ Handovers...');
    await prisma.handoverDispute.deleteMany({});
    await prisma.handoverEntry.deleteMany({});
    await prisma.handover.deleteMany({});

    console.log('→ Incidents & Escalations...');
    await prisma.incident.deleteMany({});
    await prisma.escalationTicket.deleteMany({});

    console.log('→ Activity logs & KPIs...');
    await prisma.activityLog.deleteMany({});
    await prisma.teamKPI.deleteMany({});

    console.log('→ Capacity config & Job roles...');
    await prisma.tenantCapacityConfig.deleteMany({});
    await prisma.jobRole.deleteMany({});

    // ── 2. Teams > Sections > Departments ────────────────────────────────────
    console.log('→ Agents & Teams...');
    await prisma.agent.deleteMany({});
    await prisma.team.deleteMany({});
    await prisma.section.deleteMany({});
    await prisma.department.deleteMany({});

    // ── 3. Users — preserve SuperAdmins ──────────────────────────────────────
    console.log('→ Users (non-superadmin)...');
    const superAdmins = await prisma.user.findMany({
        where: { isSuperAdmin: true },
        select: { email: true, id: true }
    });
    console.log(`   Keeping ${superAdmins.length} superadmin(s): ${superAdmins.map(u => u.email).join(', ')}`);

    const superAdminIds = superAdmins.map(u => u.id);

    await prisma.userRole.deleteMany({
        where: { userId: { notIn: superAdminIds } }
    });
    await prisma.user.deleteMany({
        where: { isSuperAdmin: false }
    });

    // ── 4. Companies (all — SuperAdmin users are platform-level, not company-tied) ─
    console.log('→ Companies, Roles & Permissions mapping...');
    await prisma.rolePermission.deleteMany({});
    await prisma.customRole.deleteMany({});
    await prisma.company.deleteMany({});

    // ── 5. Prospects & Email Templates ───────────────────────────────────────
    console.log('→ Prospects & email templates...');
    await prisma.prospect.deleteMany({});
    await prisma.emailTemplate.deleteMany({});
    await prisma.passwordResetToken.deleteMany({});

    // ── Summary ───────────────────────────────────────────────────────────────
    const usersLeft = await prisma.user.findMany({ select: { email: true } });
    const permCount = await prisma.permission.count();

    console.log('\n✅ Cleanup complete!\n');
    console.log('📊 Remaining:');
    console.log(`   Users     : ${usersLeft.map(u => u.email).join(', ')}`);
    console.log(`   Permissions: ${permCount} (preserved)`);
    console.log('\n🚀 Database is now clean and ready for production.\n');
}

cleanDatabase()
    .catch(e => { console.error('\n❌ Cleanup failed:', e); process.exit(1); })
    .finally(() => prisma.$disconnect());
