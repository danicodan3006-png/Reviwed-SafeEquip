/**
 * Standalone Seed Script for Capacity Planner
 * Run with: npx ts-node --project tsconfig.json scripts/seed-capacity.ts
 * Or: npx tsx scripts/seed-capacity.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// ═══════════════════════════════════════════════════════════════════════
// TRAINING MODULES
// ═══════════════════════════════════════════════════════════════════════

const TRAINING_MODULES = [
    // General/Onboarding (Universal - Required for ALL)
    { code: "GEN-001", title: "Plant Overview", category: "ONBOARDING", durationHours: 4, validityMonths: 0 },
    { code: "GEN-002", title: "Safety Induction", category: "HSE", durationHours: 8, validityMonths: 12 },
    { code: "GEN-003", title: "Emergency Procedures", category: "HSE", durationHours: 4, validityMonths: 12 },
    { code: "GEN-004", title: "PPE Requirements", category: "HSE", durationHours: 2, validityMonths: 12 },

    // Equipment Operations
    { code: "EQP-001", title: "Pan Filter Operation", category: "EQUIPMENT", durationHours: 16, validityMonths: 24 },
    { code: "EQP-002", title: "Copper Removal Operation", category: "EQUIPMENT", durationHours: 12, validityMonths: 24 },
    { code: "EQP-003", title: "Cobalt Recovery Operation", category: "EQUIPMENT", durationHours: 16, validityMonths: 24 },
    { code: "EQP-004", title: "Cobalt Filter Operation", category: "EQUIPMENT", durationHours: 12, validityMonths: 24 },
    { code: "EQP-005", title: "Packing & Weighing Operation", category: "EQUIPMENT", durationHours: 8, validityMonths: 24 },
    { code: "EQP-006", title: "Control Room Operation", category: "EQUIPMENT", durationHours: 24, validityMonths: 24 },
    { code: "EQP-007", title: "Reagent Handling", category: "EQUIPMENT", durationHours: 8, validityMonths: 12 },
    { code: "EQP-008", title: "CRW/Sifter Operation", category: "EQUIPMENT", durationHours: 8, validityMonths: 24 },

    // HSE Specific
    { code: "HSE-001", title: "Confined Space Entry", category: "HIGH_RISK", durationHours: 8, validityMonths: 12 },
    { code: "HSE-002", title: "Work at Height", category: "HIGH_RISK", durationHours: 8, validityMonths: 12 },
    { code: "HSE-003", title: "Hot Work Permit", category: "HIGH_RISK", durationHours: 4, validityMonths: 12 },
    { code: "HSE-004", title: "LOTO (Lockout/Tagout)", category: "ELECTRICAL", durationHours: 4, validityMonths: 12 },
    { code: "HSE-005", title: "Chemical Handling", category: "HSE", durationHours: 6, validityMonths: 12 },
    { code: "HSE-006", title: "First Aid & CPR", category: "HSE", durationHours: 8, validityMonths: 24 },

    // Supervision/Leadership
    { code: "MGT-001", title: "Shift Supervision", category: "MANAGEMENT", durationHours: 16, validityMonths: 0 },
    { code: "MGT-002", title: "Team Leadership", category: "MANAGEMENT", durationHours: 8, validityMonths: 0 },
];

// ═══════════════════════════════════════════════════════════════════════
// JOB ROLES
// ═══════════════════════════════════════════════════════════════════════

const JOB_ROLES = [
    { code: "COORD", name: "Coordinator", department: "COBALT PROCESS PLANT" },
    { code: "SUPV", name: "Supervisor", department: "COBALT PROCESS PLANT" },
    { code: "PAN_FILTER_OP", name: "Pan Filter Operator", department: "COBALT PROCESS PLANT" },
    { code: "COPPER_REM_OP", name: "Copper Removal Operator", department: "COBALT PROCESS PLANT" },
    { code: "COBALT_REC_OP", name: "Cobalt Recover Operator", department: "COBALT PROCESS PLANT" },
    { code: "COBALT_FILT_OP", name: "Cobalt Filter Operator", department: "COBALT PROCESS PLANT" },
    { code: "PACK_WEIGH_OP", name: "Packing & Weighing Operator", department: "COBALT PROCESS PLANT" },
    { code: "CTRL_ROOM_OP", name: "Cobalt Controlroom Operator", department: "COBALT PROCESS PLANT" },
    { code: "REAGENT_OP", name: "Cobalt Reagent Operator", department: "COBALT PROCESS PLANT" },
    { code: "CRW_SIFTER", name: "Cobalt CRW Sifter", department: "COBALT PROCESS PLANT" },
    { code: "MAINT_TECH", name: "Maintenance Technician", department: "MAINTENANCE" },
    { code: "ELEC_TECH", name: "Electrical Technician", department: "MAINTENANCE" },
];

// Role to modules mapping
const ROLE_REQUIREMENTS: Record<string, { modules: string[]; mandatory: string[] }> = {
    "COORD": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "MGT-002", "HSE-001", "HSE-002", "HSE-004", "HSE-005", "HSE-006"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "MGT-002"],
    },
    "SUPV": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "HSE-001", "HSE-002", "HSE-004", "HSE-005", "HSE-006"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001"],
    },
    "PAN_FILTER_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-001", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-001"],
    },
    "COPPER_REM_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-002", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-002"],
    },
    "COBALT_REC_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-003", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-003"],
    },
    "COBALT_FILT_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-004", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-004"],
    },
    "PACK_WEIGH_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-005", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-005"],
    },
    "CTRL_ROOM_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-006", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-006"],
    },
    "REAGENT_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-007", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-007", "HSE-005"],
    },
    "CRW_SIFTER": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-008"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-008"],
    },
    "MAINT_TECH": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "HSE-001", "HSE-002", "HSE-003", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "HSE-004"],
    },
    "ELEC_TECH": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "HSE-004"],
    },
};

// Name generators
const FIRST_NAMES = ["Jean", "Pierre", "Marie", "David", "Patrick", "François", "Michel", "Emmanuel", "Joseph", "Laurent", "Paul", "Claude", "Blaise", "Christian", "Thierry"];
const LAST_NAMES = ["Kabongo", "Mutombo", "Lukusa", "Kasongo", "Mbuyi", "Kalala", "Mukendi", "Nkongolo", "Tshibangu", "Ilunga", "Kabeya", "Mulumba"];

async function main() {
    console.log("🌱 Starting Capacity Planner Seed...\n");

    // 1. Get or create a demo company
    console.log("📦 Getting/creating demo company...");
    let company = await prisma.company.findFirst({ where: { name: "Epsylon Mining" } });
    if (!company) {
        company = await prisma.company.create({
            data: {
                name: "Epsylon Mining",
                type: "INTERNAL",
                domain: "epsylon.com",
            },
        });
        console.log("   ✅ Created demo company");
    } else {
        console.log("   ✅ Using existing company:", company.id);
    }

    // 2. Create Training Modules
    console.log("\n📚 Creating Training Modules...");
    const moduleMap = new Map<string, string>();
    for (const mod of TRAINING_MODULES) {
        const existing = await prisma.trainingModule.findUnique({ where: { code: mod.code } });
        if (existing) {
            moduleMap.set(mod.code, existing.id);
        } else {
            const created = await prisma.trainingModule.create({ data: mod });
            moduleMap.set(mod.code, created.id);
        }
    }
    console.log(`   ✅ ${moduleMap.size} training modules ready`);

    // 3. Create Capacity Config
    console.log("\n⚙️ Creating Capacity Config...");
    await prisma.tenantCapacityConfig.upsert({
        where: { companyId: company.id },
        update: {},
        create: {
            companyId: company.id,
            internalTrainers: 2,
            hoursPerDay: 8,
            daysPerMonth: 22,
            monthsPerYear: 10,
            externalHourlyRate: 12.5,
        },
    });
    console.log("   ✅ Capacity config ready (2 trainers × 8h × 22d × 10m = 3520h)");

    // 4. Create Job Roles
    console.log("\n👷 Creating Job Roles...");
    const roleMap = new Map<string, string>();
    for (const role of JOB_ROLES) {
        const existing = await prisma.jobRole.findFirst({ where: { code: role.code, companyId: company.id } });
        if (existing) {
            roleMap.set(role.code, existing.id);
        } else {
            const created = await prisma.jobRole.create({ data: { ...role, companyId: company.id } });
            roleMap.set(role.code, created.id);
        }
    }
    console.log(`   ✅ ${roleMap.size} job roles created`);

    // 5. Create Role-Skill Requirements
    console.log("\n🔗 Creating Role-Skill Requirements...");
    let reqCount = 0;
    for (const [roleCode, requirements] of Object.entries(ROLE_REQUIREMENTS)) {
        const roleId = roleMap.get(roleCode);
        if (!roleId) continue;

        for (const modCode of requirements.modules) {
            const moduleId = moduleMap.get(modCode);
            if (!moduleId) continue;

            const existing = await prisma.roleSkillRequirement.findFirst({ where: { jobRoleId: roleId, moduleId } });
            if (!existing) {
                await prisma.roleSkillRequirement.create({
                    data: {
                        jobRoleId: roleId,
                        moduleId,
                        isMandatory: requirements.mandatory.includes(modCode),
                        isUniversal: ["GEN-001", "GEN-002", "GEN-003", "GEN-004"].includes(modCode),
                    },
                });
                reqCount++;
            }
        }
    }
    console.log(`   ✅ ${reqCount} role requirements created`);

    // 6. Create Sample Agents
    console.log("\n👥 Creating Sample Agents...");
    const agentRoles = [
        { code: "COORD", name: "Coordinator", dept: "COBALT PROCESS PLANT", count: 2 },
        { code: "SUPV", name: "Supervisor", dept: "COBALT PROCESS PLANT", count: 4 },
        { code: "PAN_FILTER_OP", name: "Pan Filter Operator", dept: "COBALT PROCESS PLANT", count: 6 },
        { code: "COPPER_REM_OP", name: "Copper Removal Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { code: "COBALT_REC_OP", name: "Cobalt Recover Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { code: "COBALT_FILT_OP", name: "Cobalt Filter Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { code: "PACK_WEIGH_OP", name: "Packing & Weighing Operator", dept: "COBALT PROCESS PLANT", count: 3 },
        { code: "CTRL_ROOM_OP", name: "Cobalt Controlroom Operator", dept: "COBALT PROCESS PLANT", count: 3 },
        { code: "REAGENT_OP", name: "Cobalt Reagent Operator", dept: "COBALT PROCESS PLANT", count: 3 },
        { code: "CRW_SIFTER", name: "Cobalt CRW Sifter", dept: "COBALT PROCESS PLANT", count: 2 },
        { code: "MAINT_TECH", name: "Maintenance Technician", dept: "MAINTENANCE", count: 4 },
        { code: "ELEC_TECH", name: "Electrical Technician", dept: "MAINTENANCE", count: 3 },
    ];

    let agentCount = 0;
    for (const role of agentRoles) {
        for (let i = 0; i < role.count; i++) {
            const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
            const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
            const matricule = `${role.dept.slice(0, 3)}-${role.code.slice(0, 3)}-${String(agentCount + 1).padStart(3, "0")}`;

            const existing = await prisma.agent.findUnique({ where: { matricule } });
            if (!existing) {
                await prisma.agent.create({
                    data: {
                        matricule,
                        firstName,
                        lastName,
                        function: role.name,
                        department: role.dept,
                        gender: Math.random() > 0.85 ? "F" : "M",
                        status: "ACTIVE",
                        hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), 1),
                        companyId: company.id,
                    },
                });
                agentCount++;
            }
        }
    }
    console.log(`   ✅ ${agentCount} agents created`);

    // 7. Create Training Plans for 2026
    console.log("\n📋 Creating Training Plans for 2026...");
    const agents = await prisma.agent.findMany({ where: { companyId: company.id } });
    let planItemCount = 0;

    for (const agent of agents) {
        const role = agentRoles.find(r => r.name === agent.function);
        if (!role) continue;

        const requirements = ROLE_REQUIREMENTS[role.code];
        if (!requirements) continue;

        // Create plan
        const plan = await prisma.trainingPlan.upsert({
            where: { agentId_year: { agentId: agent.id, year: 2026 } },
            update: {},
            create: { agentId: agent.id, year: 2026, status: "DRAFT" },
        });

        // Create plan items
        for (const modCode of requirements.modules) {
            const moduleId = moduleMap.get(modCode);
            if (!moduleId) continue;

            const rand = Math.random();
            let status: string;
            let completedDate: Date | null = null;
            let result: string | null = null;

            if (rand < 0.35) {
                status = "COMPLETED";
                completedDate = new Date(2025, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
                result = "COMPETENT";
            } else if (rand < 0.65) {
                status = "PLANNED";
            } else if (rand < 0.85) {
                status = "GAP";
            } else {
                continue; // Skip - not in plan
            }

            await prisma.trainingPlanItem.upsert({
                where: { planId_moduleId: { planId: plan.id, moduleId } },
                update: { status, completedDate, result },
                create: { planId: plan.id, moduleId, status, completedDate, result },
            });
            planItemCount++;
        }
    }
    console.log(`   ✅ ${planItemCount} training plan items created`);

    console.log("\n✨ Seed complete!");
    console.log(`   Company ID: ${company.id}`);
    console.log("   Update the DEMO_COMPANY_ID in page.tsx to use this company");

    await prisma.$disconnect();
}

main().catch(console.error);
