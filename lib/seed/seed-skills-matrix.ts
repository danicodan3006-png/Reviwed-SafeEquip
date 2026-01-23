"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED SKILLS MATRIX - Training Plans for Existing Agents
// Uses existing Resources data (Agents, Modules, JobRoles)
// ═══════════════════════════════════════════════════════════════

// Category to Training Module mapping for role requirements
const CATEGORY_REQUIREMENTS_BY_DEPT: Record<string, string[]> = {
    // Process Plant roles need ONBOARDING + HSE + TECHNICAL
    'COBALT PROCESS PLANT': ['ONBOARDING', 'HSE', 'TECHNICAL'],
    'RGA PROCESS PLANT': ['ONBOARDING', 'HSE', 'TECHNICAL'],

    // Mining operations need ONBOARDING + HSE + VME
    'MINING OPERATIONS': ['ONBOARDING', 'HSE', 'VME'],

    // Maintenance needs ONBOARDING + HSE + TECHNICAL
    'MAINTENANCE': ['ONBOARDING', 'HSE', 'TECHNICAL'],

    // HSE department needs all safety certifications
    'HSE (Health Safety Environment)': ['ONBOARDING', 'HSE'],

    // Logistics needs ONBOARDING + HSE + VME (light vehicles)
    'LOGISTICS & TRANSPORT': ['ONBOARDING', 'HSE', 'VME'],

    // Lab needs ONBOARDING + HSE + TECHNICAL
    'LABORATORY & QUALITY': ['ONBOARDING', 'HSE', 'TECHNICAL'],

    // Power needs ONBOARDING + HSE + TECHNICAL
    'POWER & UTILITIES': ['ONBOARDING', 'HSE', 'TECHNICAL'],

    // Engineering needs all basics plus COMPUTER
    'ENGINEERING': ['ONBOARDING', 'HSE', 'COMPUTER', 'DEVELOPMENT'],

    // Admin needs ONBOARDING + COMPUTER + DEVELOPMENT
    'ADMINISTRATION': ['ONBOARDING', 'COMPUTER', 'DEVELOPMENT'],
};

// Default for unknown departments
const DEFAULT_REQUIREMENTS = ['ONBOARDING', 'HSE'];

export async function seedSkillsMatrixData(companyId: string, year: number = 2026) {
    try {
        console.log(`\n📊 Seeding Skills Matrix for ${year}...`);

        // 1. Verify company exists
        const company = await prisma.company.findUnique({
            where: { id: companyId }
        });

        if (!company) {
            return { success: false, error: `Company ${companyId} not found` };
        }

        console.log(`  📍 Company: ${company.name}`);

        // 2. Get all active agents for this company
        const agents = await prisma.agent.findMany({
            where: {
                companyId,
                status: 'ACTIVE'
            },
            include: {
                jobRole: true
            }
        });

        if (agents.length === 0) {
            return { success: false, error: 'No agents found. Run seed-agents first.' };
        }

        console.log(`  👥 Found ${agents.length} active agents`);

        // 3. Get all training modules from catalogue
        const modules = await prisma.trainingModule.findMany({
            orderBy: { category: 'asc' }
        });

        if (modules.length === 0) {
            return { success: false, error: 'No training modules found. Run seed-catalogue first.' };
        }

        console.log(`  📚 Found ${modules.length} training modules`);

        // Group modules by category
        const modulesByCategory: Record<string, typeof modules> = {};
        for (const mod of modules) {
            const cat = mod.category || 'OTHER';
            if (!modulesByCategory[cat]) {
                modulesByCategory[cat] = [];
            }
            modulesByCategory[cat].push(mod);
        }

        console.log(`  📦 Categories: ${Object.keys(modulesByCategory).join(', ')}`);

        // 4. Create TenantCapacityConfig if not exists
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
        console.log(`  ⚙️ Capacity config ready`);

        // 5. Get existing job roles with requirements
        const jobRoles = await prisma.jobRole.findMany({
            where: { companyId },
            include: {
                requirements: {
                    include: { trainingModule: true }
                }
            }
        });

        console.log(`  💼 Found ${jobRoles.length} job roles`);

        // 6. Create Role-Skill Requirements if none exist
        let requirementsCreated = 0;

        for (const role of jobRoles) {
            // Skip if role already has requirements
            if (role.requirements.length > 0) continue;

            // Determine which categories are required for this role's department
            const requiredCategories = CATEGORY_REQUIREMENTS_BY_DEPT[role.department] || DEFAULT_REQUIREMENTS;

            // Get modules for these categories
            const requiredModules: typeof modules = [];
            for (const cat of requiredCategories) {
                const catModules = modulesByCategory[cat] || [];
                // Take a subset of modules per category (not all 70 VME modules!)
                const limit = cat === 'ONBOARDING' ? 5 :
                    cat === 'HSE' ? 5 :
                        cat === 'VME' ? 8 :
                            cat === 'TECHNICAL' ? 8 :
                                cat === 'COMPUTER' ? 4 :
                                    cat === 'DEVELOPMENT' ? 3 : 3;
                requiredModules.push(...catModules.slice(0, limit));
            }

            // Create requirements for this role
            for (const mod of requiredModules) {
                const isUniversal = mod.category === 'ONBOARDING';
                const isMandatory = ['ONBOARDING', 'HSE'].includes(mod.category || '');

                try {
                    await prisma.roleSkillRequirement.create({
                        data: {
                            jobRoleId: role.id,
                            moduleId: mod.id,
                            isMandatory,
                            isUniversal,
                        }
                    });
                    requirementsCreated++;
                } catch (e) {
                    // Skip if already exists
                }
            }
        }

        console.log(`  🔗 Created ${requirementsCreated} role-skill requirements`);

        // 7. Create Training Plans for each agent
        let plansCreated = 0;
        let itemsCreated = 0;

        for (const agent of agents) {
            // Determine required categories based on department
            const requiredCategories = CATEGORY_REQUIREMENTS_BY_DEPT[agent.department] || DEFAULT_REQUIREMENTS;

            // Get modules for this agent's requirements
            const agentModules: typeof modules = [];
            for (const cat of requiredCategories) {
                const catModules = modulesByCategory[cat] || [];
                const limit = cat === 'ONBOARDING' ? 5 :
                    cat === 'HSE' ? 5 :
                        cat === 'VME' ? 8 :
                            cat === 'TECHNICAL' ? 8 :
                                cat === 'COMPUTER' ? 4 :
                                    cat === 'DEVELOPMENT' ? 3 : 3;
                agentModules.push(...catModules.slice(0, limit));
            }

            // Get or create training plan for this year
            let plan = await prisma.trainingPlan.findUnique({
                where: {
                    agentId_year: { agentId: agent.id, year }
                }
            });

            if (!plan) {
                plan = await prisma.trainingPlan.create({
                    data: {
                        agentId: agent.id,
                        year,
                        status: 'DRAFT',
                    }
                });
                plansCreated++;
            }

            // Create training plan items with realistic status distribution
            for (const mod of agentModules) {
                const rand = Math.random();
                let status: string;
                let completedDate: Date | null = null;
                let result: string | null = null;

                // ONBOARDING should mostly be completed
                if (mod.category === 'ONBOARDING') {
                    if (rand < 0.7) {
                        status = 'COMPLETED';
                        completedDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
                        result = 'COMPETENT';
                    } else if (rand < 0.9) {
                        status = 'PLANNED';
                    } else {
                        status = 'GAP';
                    }
                }
                // HSE has higher completion rate
                else if (mod.category === 'HSE') {
                    if (rand < 0.5) {
                        status = 'COMPLETED';
                        completedDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
                        result = 'COMPETENT';
                    } else if (rand < 0.8) {
                        status = 'PLANNED';
                    } else {
                        status = 'GAP';
                    }
                }
                // Other categories
                else {
                    if (rand < 0.3) {
                        status = 'COMPLETED';
                        completedDate = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
                        result = 'COMPETENT';
                    } else if (rand < 0.6) {
                        status = 'PLANNED';
                    } else if (rand < 0.8) {
                        status = 'GAP';
                    } else {
                        continue; // Skip - optional and not in plan
                    }
                }

                try {
                    await prisma.trainingPlanItem.upsert({
                        where: {
                            planId_moduleId: { planId: plan.id, moduleId: mod.id }
                        },
                        update: { status, completedDate, result },
                        create: {
                            planId: plan.id,
                            moduleId: mod.id,
                            status,
                            completedDate,
                            result,
                        }
                    });
                    itemsCreated++;
                } catch (e) {
                    // Skip errors
                }
            }
        }

        console.log(`  📋 Created ${plansCreated} training plans, ${itemsCreated} items`);

        // 8. Create historical data for comparison (2024, 2025)
        if (year === 2026) {
            console.log(`  📅 Creating historical data for 2024 & 2025...`);

            // Sample 20% of agents for historical data
            const sampleAgents = agents.filter(() => Math.random() < 0.2);

            for (const pastYear of [2024, 2025]) {
                for (const agent of sampleAgents) {
                    let plan = await prisma.trainingPlan.findUnique({
                        where: { agentId_year: { agentId: agent.id, year: pastYear } }
                    });

                    if (!plan) {
                        plan = await prisma.trainingPlan.create({
                            data: {
                                agentId: agent.id,
                                year: pastYear,
                                status: 'ARCHIVED',
                            }
                        });

                        // Add completed items for historical years
                        const onboardingModules = modulesByCategory['ONBOARDING']?.slice(0, 4) || [];
                        const hseModules = modulesByCategory['HSE']?.slice(0, 3) || [];

                        for (const mod of [...onboardingModules, ...hseModules]) {
                            try {
                                await prisma.trainingPlanItem.create({
                                    data: {
                                        planId: plan.id,
                                        moduleId: mod.id,
                                        status: 'COMPLETED',
                                        completedDate: new Date(pastYear, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
                                        result: 'COMPETENT',
                                    }
                                });
                            } catch (e) {
                                // Skip
                            }
                        }
                    }
                }
            }
        }

        console.log(`\n✨ Skills Matrix seed complete!`);

        return {
            success: true,
            message: `Skills Matrix seeded successfully`,
            data: {
                agents: agents.length,
                modules: modules.length,
                jobRoles: jobRoles.length,
                requirementsCreated,
                plansCreated,
                itemsCreated,
                year,
            }
        };
    } catch (error) {
        console.error('❌ Seed skills matrix error:', error);
        return { success: false, error: String(error) };
    }
}

export default seedSkillsMatrixData;
