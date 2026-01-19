"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// SEED RESOURCES - Dan Mining Demo Data
// ═══════════════════════════════════════════════════════════════

const DAN_MINING_DEPARTMENTS = [
    { name: 'Operations', icon: '⚙️', color: '#3B82F6' },
    { name: 'HSE', icon: '🛡️', color: '#10B981' },
    { name: 'Maintenance', icon: '🔧', color: '#F59E0B' },
    { name: 'HR & Training', icon: '👥', color: '#8B5CF6' },
    { name: 'Finance', icon: '💰', color: '#06B6D4' },
];

const DAN_MINING_JOB_ROLES = [
    { code: 'SUP', name: 'Supervisor', department: 'Operations', responsibilityLevel: 'SENIOR', approvalLevel: 3 },
    { code: 'OPR', name: 'Heavy Equipment Operator', department: 'Operations', responsibilityLevel: 'INTERMEDIATE', approvalLevel: 1 },
    { code: 'HSE', name: 'HSE Officer', department: 'HSE', responsibilityLevel: 'SENIOR', approvalLevel: 3 },
    { code: 'TRN', name: 'Trainer', department: 'HR & Training', responsibilityLevel: 'SENIOR', approvalLevel: 2 },
    { code: 'MEC', name: 'Mechanic', department: 'Maintenance', responsibilityLevel: 'INTERMEDIATE', approvalLevel: 1 },
    { code: 'ELE', name: 'Electrician', department: 'Maintenance', responsibilityLevel: 'INTERMEDIATE', approvalLevel: 1 },
    { code: 'DRV', name: 'Truck Driver', department: 'Operations', responsibilityLevel: 'JUNIOR', approvalLevel: 1 },
    { code: 'CLK', name: 'Data Clerk', department: 'Finance', responsibilityLevel: 'JUNIOR', approvalLevel: 1 },
];

const DAN_MINING_AGENTS = [
    { matricule: 'DM001', firstName: 'Jean-Pierre', lastName: 'Kabongo', function: 'Operations Manager', department: 'Operations', isManager: true },
    { matricule: 'DM002', firstName: 'Marie', lastName: 'Tshilombo', function: 'HSE Manager', department: 'HSE', isManager: true },
    { matricule: 'DM003', firstName: 'Patrick', lastName: 'Mwamba', function: 'Heavy Equipment Operator', department: 'Operations', managerId: 'DM001' },
    { matricule: 'DM004', firstName: 'Félicien', lastName: 'Kasongo', function: 'Heavy Equipment Operator', department: 'Operations', managerId: 'DM001' },
    { matricule: 'DM005', firstName: 'Jacques', lastName: 'Mutombo', function: 'Mechanic', department: 'Maintenance' },
    { matricule: 'DM006', firstName: 'Sophie', lastName: 'Kasanda', function: 'HSE Officer', department: 'HSE', managerId: 'DM002' },
    { matricule: 'DM007', firstName: 'Emmanuel', lastName: 'Lukusa', function: 'Electrician', department: 'Maintenance' },
    { matricule: 'DM008', firstName: 'Nicole', lastName: 'Mbaya', function: 'Trainer', department: 'HR & Training' },
    { matricule: 'DM009', firstName: 'Albert', lastName: 'Tshibangu', function: 'Truck Driver', department: 'Operations', managerId: 'DM001' },
    { matricule: 'DM010', firstName: 'Christine', lastName: 'Kalala', function: 'Data Clerk', department: 'Finance' },
    { matricule: 'DM011', firstName: 'Robert', lastName: 'Ilunga', function: 'Supervisor', department: 'Operations', isManager: true },
    { matricule: 'DM012', firstName: 'Béatrice', lastName: 'Ngoy', function: 'HSE Officer', department: 'HSE', managerId: 'DM002' },
];

const DAN_MINING_TRAINERS = [
    { firstName: 'Emmanuel', lastName: 'Kasongo', type: 'INTERNE', certification: 'VME Certified Trainer', specializations: ['VME', 'HSE'] },
    { firstName: 'Marie', lastName: 'Tshilombo', type: 'INTERNE', certification: 'HSE Lead Trainer', specializations: ['HSE', 'ONBOARDING'] },
    { firstName: 'Patrick', lastName: 'Lubamba', type: 'EXTERNE', certification: 'CAT Equipment Specialist', specializations: ['VME', 'TECHNICAL'], organization: 'Caterpillar Training' },
];

const DAN_MINING_POLICY_RULES = [
    { code: 'POL-001', name: 'Formation HSE Obligatoire', description: 'Tous les employés doivent compléter la formation HSE de base', type: 'MANDATORY_TRAINING', config: { modules: ['HSE-001', 'HSE-002'], frequency: 'YEARLY' }, priority: 10 },
    { code: 'POL-002', name: 'Revalidation VME', description: 'Opérateurs VME doivent revalider tous les 2 ans', type: 'REVALIDATION', config: { category: 'VME', validityMonths: 24 }, priority: 9 },
    { code: 'POL-003', name: 'Onboarding Nouveaux', description: 'Formation onboarding pour tous les nouveaux employés', type: 'ONBOARDING', config: { modules: ['ONB-001'], withinDays: 30 }, priority: 8 },
];

export async function seedResourcesForCompany(companyId: string) {
    console.log('🌱 Starting Resources seeding for company:', companyId);

    const results = {
        departments: 0,
        jobRoles: 0,
        agents: 0,
        trainers: 0,
        policyRules: 0,
    };

    try {
        // Check if already seeded
        const existingAgents = await prisma.agent.count({ where: { companyId } });
        if (existingAgents > 5) {
            console.log('⏭️ Company already has data, skipping seed');
            return { success: true, message: 'Données existantes', results };
        }

        // 1. SEED DEPARTMENTS
        console.log('📁 Seeding Departments...');
        for (const dept of DAN_MINING_DEPARTMENTS) {
            const existing = await prisma.department.findFirst({ where: { name: dept.name } });
            if (!existing) {
                await prisma.department.create({ data: dept });
                results.departments++;
            }
        }

        // 2. SEED JOB ROLES
        console.log('💼 Seeding Job Roles...');
        for (const role of DAN_MINING_JOB_ROLES) {
            const existing = await prisma.jobRole.findFirst({
                where: { code: role.code, companyId }
            });
            if (!existing) {
                await prisma.jobRole.create({
                    data: { ...role, companyId }
                });
                results.jobRoles++;
            }
        }

        // 3. SEED AGENTS
        console.log('👥 Seeding Agents...');
        const agentIdMap: Record<string, string> = {};

        // First pass: create all agents without manager references
        for (const agent of DAN_MINING_AGENTS) {
            const existing = await prisma.agent.findFirst({
                where: { matricule: agent.matricule, companyId }
            });
            if (!existing) {
                const created = await prisma.agent.create({
                    data: {
                        matricule: agent.matricule,
                        firstName: agent.firstName,
                        lastName: agent.lastName,
                        function: agent.function,
                        department: agent.department,
                        status: 'ACTIVE',
                        companyId,
                    }
                });
                agentIdMap[agent.matricule] = created.id;
                results.agents++;
            } else {
                agentIdMap[agent.matricule] = existing.id;
            }
        }

        // Second pass: set manager references
        for (const agent of DAN_MINING_AGENTS) {
            if (agent.managerId && agentIdMap[agent.matricule] && agentIdMap[agent.managerId]) {
                await prisma.agent.update({
                    where: { id: agentIdMap[agent.matricule] },
                    data: { managerId: agentIdMap[agent.managerId] }
                });
            }
        }

        // 4. SEED TRAINERS
        console.log('🎓 Seeding Trainers...');
        for (const trainer of DAN_MINING_TRAINERS) {
            const existing = await prisma.trainer.findFirst({
                where: { firstName: trainer.firstName, lastName: trainer.lastName, companyId }
            });
            if (!existing) {
                await prisma.trainer.create({
                    data: {
                        firstName: trainer.firstName,
                        lastName: trainer.lastName,
                        type: trainer.type,
                        certification: trainer.certification,
                        specializations: trainer.specializations,
                        organization: trainer.organization,
                        status: 'ACTIVE',
                        companyId,
                    }
                });
                results.trainers++;
            }
        }

        // 5. SEED POLICY RULES
        console.log('📋 Seeding Policy Rules...');
        for (const rule of DAN_MINING_POLICY_RULES) {
            const existing = await prisma.policyRule.findFirst({
                where: { code: rule.code }
            });
            if (!existing) {
                await prisma.policyRule.create({
                    data: {
                        code: rule.code,
                        name: rule.name,
                        description: rule.description,
                        type: rule.type,
                        config: JSON.stringify(rule.config),
                        isActive: true,
                        priority: rule.priority,
                    }
                });
                results.policyRules++;
            }
        }

        console.log('✅ Resources seeding complete:', results);
        return { success: true, message: 'Données créées avec succès', results };

    } catch (error) {
        console.error('❌ Error seeding resources:', error);
        return { success: false, message: String(error), results };
    }
}

export async function checkIfNeedsSeeding(companyId: string): Promise<boolean> {
    const agentCount = await prisma.agent.count({ where: { companyId } });
    const jobRoleCount = await prisma.jobRole.count({ where: { companyId } });
    return agentCount < 3 || jobRoleCount < 3;
}
