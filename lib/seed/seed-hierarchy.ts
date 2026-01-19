"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED AGENT HIERARCHY - Create Manager Structure (Reports To)
// NEW: Cascade fallbacks ensure NO agent left without a Manager
// ═══════════════════════════════════════════════════════════════

export async function seedAgentHierarchy() {
    try {
        let managersSet = 0;
        let fallbackAssignments = 0;

        // Get all job roles to identify supervisors
        const supervisorRoles = await prisma.jobRole.findMany({
            where: {
                OR: [
                    { responsibilityLevel: 'DEPT' },
                    { responsibilityLevel: 'COMPANY' },
                    { responsibilityLevel: 'EXECUTIVE' },
                    { name: { contains: 'Superviseur' } },
                    { name: { contains: 'Chef' } },
                    { name: { contains: 'Coordinateur' } },
                    { name: { contains: 'Responsable' } },
                    { name: { contains: 'Directeur' } },
                    { name: { contains: 'Manager' } },
                    { approvalLevel: { gte: 2 } }
                ]
            }
        });
        const supervisorRoleIds = new Set(supervisorRoles.map(r => r.id));

        // Get all agents with their job roles and teams
        const agents = await prisma.agent.findMany({
            include: {
                jobRole: true,
                team: {
                    include: {
                        section: {
                            include: { department: true }
                        }
                    }
                },
                company: true
            }
        });

        console.log(`\n📊 Processing ${agents.length} agents for manager hierarchy...`);

        // Identify all supervisors globally
        const allSupervisors = agents.filter(a =>
            (a.jobRoleId && supervisorRoleIds.has(a.jobRoleId)) ||
            a.function?.toLowerCase().includes('supervisor') ||
            a.function?.toLowerCase().includes('chef') ||
            a.function?.toLowerCase().includes('manager') ||
            a.function?.toLowerCase().includes('directeur') ||
            a.function?.toLowerCase().includes('responsable')
        );

        // Identify the top executive (for ultimate fallback)
        const topExecutive = allSupervisors.find(a =>
            a.jobRole?.responsibilityLevel === 'EXECUTIVE' ||
            a.jobRole?.approvalLevel === 5 ||
            a.function?.toLowerCase().includes('directeur')
        ) || allSupervisors[0];

        // Group supervisors by department
        const supervisorsByDept: Record<string, typeof agents> = {};
        for (const supervisor of allSupervisors) {
            if (!supervisorsByDept[supervisor.department]) {
                supervisorsByDept[supervisor.department] = [];
            }
            supervisorsByDept[supervisor.department].push(supervisor);
        }

        // Group supervisors by company
        const supervisorsByCompany: Record<string, typeof agents> = {};
        for (const supervisor of allSupervisors) {
            if (!supervisorsByCompany[supervisor.companyId]) {
                supervisorsByCompany[supervisor.companyId] = [];
            }
            supervisorsByCompany[supervisor.companyId].push(supervisor);
        }

        // Group supervisors by team
        const supervisorsByTeam: Record<string, typeof agents> = {};
        for (const supervisor of allSupervisors) {
            if (supervisor.teamId) {
                if (!supervisorsByTeam[supervisor.teamId]) {
                    supervisorsByTeam[supervisor.teamId] = [];
                }
                supervisorsByTeam[supervisor.teamId].push(supervisor);
            }
        }

        console.log(`  Found ${allSupervisors.length} supervisors across ${Object.keys(supervisorsByDept).length} departments`);

        // Process each agent that needs a manager
        const agentsNeedingManager = agents.filter(a =>
            !a.managerId &&
            // Exclude top executives from needing managers
            !(a.jobRole?.responsibilityLevel === 'EXECUTIVE' && a.jobRole?.approvalLevel === 5)
        );

        for (const agent of agentsNeedingManager) {
            let assignedManagerId: string | null = null;
            let usedFallback = false;

            // Don't assign self as manager
            const validSupervisors = (list: typeof agents) =>
                list.filter(s => s.id !== agent.id);

            // === LEVEL 1: Same Team ===
            if (agent.teamId && supervisorsByTeam[agent.teamId]) {
                const teamSupervisors = validSupervisors(supervisorsByTeam[agent.teamId]);
                if (teamSupervisors.length > 0) {
                    // Distribute across supervisors in team
                    const idx = agentsNeedingManager.indexOf(agent) % teamSupervisors.length;
                    assignedManagerId = teamSupervisors[idx].id;
                }
            }

            // === LEVEL 2: Same Department ===
            if (!assignedManagerId && supervisorsByDept[agent.department]) {
                const deptSupervisors = validSupervisors(supervisorsByDept[agent.department]);
                if (deptSupervisors.length > 0) {
                    const idx = agentsNeedingManager.indexOf(agent) % deptSupervisors.length;
                    assignedManagerId = deptSupervisors[idx].id;
                    usedFallback = true;
                }
            }

            // === LEVEL 3: Same Company ===
            if (!assignedManagerId && supervisorsByCompany[agent.companyId]) {
                const companySupervisors = validSupervisors(supervisorsByCompany[agent.companyId]);
                if (companySupervisors.length > 0) {
                    const idx = agentsNeedingManager.indexOf(agent) % companySupervisors.length;
                    assignedManagerId = companySupervisors[idx].id;
                    usedFallback = true;
                }
            }

            // === LEVEL 4: Global Fallback (Top Executive or first supervisor) ===
            if (!assignedManagerId && topExecutive && topExecutive.id !== agent.id) {
                assignedManagerId = topExecutive.id;
                usedFallback = true;
            }

            // === LEVEL 5: Any supervisor ===
            if (!assignedManagerId) {
                const anySupervisor = validSupervisors(allSupervisors)[0];
                if (anySupervisor) {
                    assignedManagerId = anySupervisor.id;
                    usedFallback = true;
                }
            }

            // Apply the assignment
            if (assignedManagerId) {
                await prisma.agent.update({
                    where: { id: agent.id },
                    data: { managerId: assignedManagerId }
                });
                managersSet++;
                if (usedFallback) fallbackAssignments++;
            }
        }

        // Count agents still without managers (should only be top executives)
        const agentsWithoutManager = await prisma.agent.count({
            where: { managerId: null }
        });

        console.log(`  ✅ ${managersSet} manager relationships set (${fallbackAssignments} via fallback)`);
        console.log(`  ℹ️ ${agentsWithoutManager} agents without manager (expected: top executives only)`);

        return {
            success: true,
            message: `Set ${managersSet} manager relationships (${fallbackAssignments} via fallback), ${agentsWithoutManager} without manager`,
            managersSet,
            fallbackAssignments,
            agentsWithoutManager,
            totalAgents: agents.length
        };
    } catch (error) {
        console.error('❌ Seed hierarchy error:', error);
        return { success: false, error: String(error) };
    }
}
