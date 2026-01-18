/**
 * Seed Data for Capacity Planner & Skills Matrix
 * Based on: Cobalt Process Plant Excel Template
 */

import prisma from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════
// TRAINING MODULES (Functional Competencies from Excel columns)
// ═══════════════════════════════════════════════════════════════════════

export const TRAINING_MODULES = [
    // General/Onboarding (Universal - Required for ALL)
    { code: "GEN-001", title: "Plant Overview", category: "ONBOARDING", durationHours: 4, validityMonths: 0, isUniversal: true },
    { code: "GEN-002", title: "Safety Induction", category: "HSE", durationHours: 8, validityMonths: 12, isUniversal: true },
    { code: "GEN-003", title: "Emergency Procedures", category: "HSE", durationHours: 4, validityMonths: 12, isUniversal: true },
    { code: "GEN-004", title: "PPE Requirements", category: "HSE", durationHours: 2, validityMonths: 12, isUniversal: true },

    // Equipment Operations
    { code: "EQP-001", title: "Pan Filter Operation", category: "EQUIPMENT", durationHours: 16, validityMonths: 24 },
    { code: "EQP-002", title: "Copper Removal Operation", category: "EQUIPMENT", durationHours: 12, validityMonths: 24 },
    { code: "EQP-003", title: "Cobalt Recovery Operation", category: "EQUIPMENT", durationHours: 16, validityMonths: 24 },
    { code: "EQP-004", title: "Cobalt Filter Operation", category: "EQUIPMENT", durationHours: 12, validityMonths: 24 },
    { code: "EQP-005", title: "Packing & Weighing Operation", category: "EQUIPMENT", durationHours: 8, validityMonths: 24 },
    { code: "EQP-006", title: "Control Room Operation", category: "EQUIPMENT", durationHours: 24, validityMonths: 24 },
    { code: "EQP-007", title: "Reagent Handling", category: "EQUIPMENT", durationHours: 8, validityMonths: 12 },
    { code: "EQP-008", title: "CRW/Sifter Operation", category: "EQUIPMENT", durationHours: 8, validityMonths: 24 },

    // Specialized Skills
    { code: "SPE-001", title: "Water Treatment", category: "SPECIALIZED", durationHours: 12, validityMonths: 24 },
    { code: "SPE-002", title: "Electrical Systems Basics", category: "ELECTRICAL", durationHours: 16, validityMonths: 24 },
    { code: "SPE-003", title: "Mechanical Maintenance", category: "MECHANICAL", durationHours: 16, validityMonths: 24 },
    { code: "SPE-004", title: "Instrumentation", category: "SPECIALIZED", durationHours: 12, validityMonths: 24 },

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
    { code: "MGT-003", title: "SOP Development", category: "MANAGEMENT", durationHours: 8, validityMonths: 0 },
];

// ═══════════════════════════════════════════════════════════════════════
// JOB ROLES (From Excel rows - Senior Personnel section)
// ═══════════════════════════════════════════════════════════════════════

export const JOB_ROLES = [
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

    // RGA Process Plant Roles
    { code: "RGA_COORD", name: "Coordinator", department: "RGA PROCESS PLANT" },
    { code: "RGA_SUPV", name: "Supervisor", department: "RGA PROCESS PLANT" },
    { code: "RGA_OP", name: "Process Operator", department: "RGA PROCESS PLANT" },

    // Maintenance Roles
    { code: "MAINT_TECH", name: "Maintenance Technician", department: "MAINTENANCE" },
    { code: "ELEC_TECH", name: "Electrical Technician", department: "MAINTENANCE" },
    { code: "MAINT_SUPV", name: "Maintenance Supervisor", department: "MAINTENANCE" },
];

// ═══════════════════════════════════════════════════════════════════════
// ROLE-SKILL REQUIREMENTS (Mapping from Excel X marks)
// ═══════════════════════════════════════════════════════════════════════

export const ROLE_REQUIREMENTS: Record<string, { modules: string[]; mandatory: string[] }> = {
    // Coordinator - needs supervision + overview of all
    "COORD": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "MGT-002", "MGT-003", "HSE-001", "HSE-002", "HSE-003", "HSE-004", "HSE-005", "HSE-006"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "MGT-002"],
    },

    // Supervisor - needs supervision + specific area expertise
    "SUPV": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001", "MGT-002", "HSE-001", "HSE-002", "HSE-003", "HSE-004", "HSE-005", "HSE-006"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "MGT-001"],
    },

    // Pan Filter Operator
    "PAN_FILTER_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-001", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-001"],
    },

    // Copper Removal Operator
    "COPPER_REM_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-002", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-002"],
    },

    // Cobalt Recover Operator
    "COBALT_REC_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-003", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-003"],
    },

    // Cobalt Filter Operator
    "COBALT_FILT_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-004", "HSE-004", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-004"],
    },

    // Packing & Weighing Operator
    "PACK_WEIGH_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-005", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-005"],
    },

    // Control Room Operator
    "CTRL_ROOM_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-006", "SPE-004", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-006"],
    },

    // Reagent Operator
    "REAGENT_OP": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-007", "HSE-005"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-007", "HSE-005"],
    },

    // CRW Sifter
    "CRW_SIFTER": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-008"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "EQP-008"],
    },

    // Maintenance Technician
    "MAINT_TECH": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "SPE-003", "HSE-001", "HSE-002", "HSE-003", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "SPE-003", "HSE-004"],
    },

    // Electrical Technician
    "ELEC_TECH": {
        modules: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "SPE-002", "HSE-004"],
        mandatory: ["GEN-001", "GEN-002", "GEN-003", "GEN-004", "SPE-002", "HSE-004"],
    },
};

// ═══════════════════════════════════════════════════════════════════════
// SAMPLE AGENTS (10 agents per role for realistic data)
// ═══════════════════════════════════════════════════════════════════════

const FIRST_NAMES = [
    "Jean", "Pierre", "Marie", "Sophie", "David", "Patrick", "François", "Michel",
    "Emmanuel", "Joseph", "Laurent", "André", "Paul", "Claude", "Olivier",
    "Blaise", "Christian", "Thierry", "Jacques", "Serge", "Daniel", "Victor",
    "Robert", "Albert", "Benjamin", "Charles", "Denis", "Eric", "Fabrice", "Georges"
];

const LAST_NAMES = [
    "Kabongo", "Mutombo", "Lukusa", "Tshilombo", "Kasongo", "Mbuyi", "Kalala",
    "Mukendi", "Nkongolo", "Tshibangu", "Ilunga", "Kabeya", "Mulumba", "Kabamba",
    "Mwamba", "Ngoy", "Tshisekedi", "Kalonji", "Mbaya", "Kazadi", "Mwape",
    "Kapinga", "Kitenge", "Ngoyi", "Lubamba", "Kalumba", "Mukuna", "Katumba"
];

function generateAgents(roleCode: string, roleName: string, department: string, count: number) {
    const agents = [];
    for (let i = 0; i < count; i++) {
        const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
        const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
        const matricule = `${department.slice(0, 3).toUpperCase()}-${roleCode.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`;

        agents.push({
            matricule,
            firstName,
            lastName,
            function: roleName,
            department,
            gender: Math.random() > 0.85 ? "F" : "M", // ~15% female
            status: "ACTIVE",
            hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), 1),
        });
    }
    return agents;
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN SEED FUNCTION
// ═══════════════════════════════════════════════════════════════════════

export async function seedCapacityPlannerData(companyId: string) {
    console.log("🌱 Seeding Capacity Planner data...");

    // 1. Create Training Modules
    console.log("  📚 Creating Training Modules...");
    const moduleMap = new Map<string, string>();

    for (const mod of TRAINING_MODULES) {
        const existing = await prisma.trainingModule.findUnique({ where: { code: mod.code } });
        if (existing) {
            moduleMap.set(mod.code, existing.id);
        } else {
            const created = await prisma.trainingModule.create({
                data: {
                    code: mod.code,
                    title: mod.title,
                    category: mod.category,
                    durationHours: mod.durationHours,
                    validityMonths: mod.validityMonths,
                },
            });
            moduleMap.set(mod.code, created.id);
        }
    }
    console.log(`    ✅ ${moduleMap.size} modules ready`);

    // 2. Create Capacity Config
    console.log("  ⚙️ Creating Capacity Config...");
    await prisma.tenantCapacityConfig.upsert({
        where: { companyId },
        update: {},
        create: {
            companyId,
            internalTrainers: 2,
            hoursPerDay: 8,
            daysPerMonth: 22,
            monthsPerYear: 10,
            externalHourlyRate: 12.5,
        },
    });
    console.log("    ✅ Capacity config created");

    // 3. Create Job Roles
    console.log("  👷 Creating Job Roles...");
    const roleMap = new Map<string, string>();

    for (const role of JOB_ROLES) {
        const existing = await prisma.jobRole.findFirst({
            where: { code: role.code, companyId },
        });
        if (existing) {
            roleMap.set(role.code, existing.id);
        } else {
            const created = await prisma.jobRole.create({
                data: {
                    code: role.code,
                    name: role.name,
                    department: role.department,
                    companyId,
                },
            });
            roleMap.set(role.code, created.id);
        }
    }
    console.log(`    ✅ ${roleMap.size} job roles created`);

    // 4. Create Role-Skill Requirements
    console.log("  🔗 Creating Role-Skill Requirements...");
    let reqCount = 0;

    for (const [roleCode, requirements] of Object.entries(ROLE_REQUIREMENTS)) {
        const roleId = roleMap.get(roleCode);
        if (!roleId) continue;

        for (const modCode of requirements.modules) {
            const moduleId = moduleMap.get(modCode);
            if (!moduleId) continue;

            const isMandatory = requirements.mandatory.includes(modCode);
            const isUniversal = TRAINING_MODULES.find(m => m.code === modCode)?.isUniversal || false;

            const existing = await prisma.roleSkillRequirement.findFirst({
                where: { jobRoleId: roleId, moduleId },
            });

            if (!existing) {
                await prisma.roleSkillRequirement.create({
                    data: {
                        jobRoleId: roleId,
                        moduleId,
                        isMandatory,
                        isUniversal,
                    },
                });
                reqCount++;
            }
        }
    }
    console.log(`    ✅ ${reqCount} requirements created`);

    // 5. Create Sample Agents
    console.log("  👥 Creating Sample Agents...");
    let agentCount = 0;

    const agentsByRole = [
        { roleCode: "COORD", roleName: "Coordinator", dept: "COBALT PROCESS PLANT", count: 2 },
        { roleCode: "SUPV", roleName: "Supervisor", dept: "COBALT PROCESS PLANT", count: 4 },
        { roleCode: "PAN_FILTER_OP", roleName: "Pan Filter Operator", dept: "COBALT PROCESS PLANT", count: 8 },
        { roleCode: "COPPER_REM_OP", roleName: "Copper Removal Operator", dept: "COBALT PROCESS PLANT", count: 6 },
        { roleCode: "COBALT_REC_OP", roleName: "Cobalt Recover Operator", dept: "COBALT PROCESS PLANT", count: 6 },
        { roleCode: "COBALT_FILT_OP", roleName: "Cobalt Filter Operator", dept: "COBALT PROCESS PLANT", count: 6 },
        { roleCode: "PACK_WEIGH_OP", roleName: "Packing & Weighing Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { roleCode: "CTRL_ROOM_OP", roleName: "Cobalt Controlroom Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { roleCode: "REAGENT_OP", roleName: "Cobalt Reagent Operator", dept: "COBALT PROCESS PLANT", count: 4 },
        { roleCode: "CRW_SIFTER", roleName: "Cobalt CRW Sifter", dept: "COBALT PROCESS PLANT", count: 3 },
        { roleCode: "MAINT_TECH", roleName: "Maintenance Technician", dept: "MAINTENANCE", count: 6 },
        { roleCode: "ELEC_TECH", roleName: "Electrical Technician", dept: "MAINTENANCE", count: 4 },
    ];

    for (const { roleCode, roleName, dept, count } of agentsByRole) {
        const agents = generateAgents(roleCode, roleName, dept, count);

        for (const agent of agents) {
            const existing = await prisma.agent.findUnique({ where: { matricule: agent.matricule } });
            if (!existing) {
                await prisma.agent.create({
                    data: {
                        ...agent,
                        companyId,
                    },
                });
                agentCount++;
            }
        }
    }
    console.log(`    ✅ ${agentCount} agents created`);

    // 6. Create Sample Training Plans (mix of completed and gaps)
    console.log("  📋 Creating Sample Training Plans for 2026...");
    const agents = await prisma.agent.findMany({ where: { companyId } });
    let planCount = 0;

    for (const agent of agents) {
        // Get role requirements
        const role = JOB_ROLES.find(r => r.name === agent.function);
        if (!role) continue;

        const requirements = ROLE_REQUIREMENTS[role.code];
        if (!requirements) continue;

        // Create training plan for 2026
        const plan = await prisma.trainingPlan.upsert({
            where: { agentId_year: { agentId: agent.id, year: 2026 } },
            update: {},
            create: {
                agentId: agent.id,
                year: 2026,
                status: "DRAFT",
            },
        });

        // Create plan items with random statuses
        for (const modCode of requirements.modules) {
            const moduleId = moduleMap.get(modCode);
            if (!moduleId) continue;

            const rand = Math.random();
            let status: string;
            let completedDate: Date | null = null;
            let result: string | null = null;

            if (rand < 0.3) {
                // 30% completed
                status = "COMPLETED";
                completedDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
                result = "COMPETENT";
            } else if (rand < 0.6) {
                // 30% planned
                status = "PLANNED";
            } else if (rand < 0.8) {
                // 20% gap (required but not planned)
                status = "GAP";
            } else {
                // 20% not in plan yet
                continue;
            }

            await prisma.trainingPlanItem.upsert({
                where: { planId_moduleId: { planId: plan.id, moduleId } },
                update: { status, completedDate, result },
                create: {
                    planId: plan.id,
                    moduleId,
                    status,
                    completedDate,
                    result,
                },
            });
            planCount++;
        }
    }
    console.log(`    ✅ ${planCount} training plan items created`);

    console.log("✨ Seed complete!");
    return {
        modules: moduleMap.size,
        roles: roleMap.size,
        requirements: reqCount,
        agents: agentCount,
        planItems: planCount,
    };
}

// Export for use in API route
export default seedCapacityPlannerData;
