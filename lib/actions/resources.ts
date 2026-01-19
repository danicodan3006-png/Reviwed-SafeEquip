"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// RESOURCES MASTER DATA - ENHANCED CRUD ACTIONS
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────
// ENTITIES - Companies & Departments with Hierarchy
// ─────────────────────────────────────────────────────────────

export async function getEntityHierarchy(companyId?: string) {
    const companies = await prisma.company.findMany({
        where: companyId ? { id: companyId } : undefined,
        orderBy: { name: 'asc' }
    });

    const departments = await prisma.department.findMany({
        include: {
            sections: {
                include: {
                    teams: true
                }
            }
        },
        orderBy: { name: 'asc' }
    });

    return { companies, departments };
}

export async function getDepartments() {
    return prisma.department.findMany({
        include: {
            sections: true
        },
        orderBy: { name: 'asc' }
    });
}

export async function createDepartment(data: {
    name: string;
    icon: string;
    color: string;
}) {
    return prisma.department.create({ data });
}

export async function updateDepartment(id: string, data: { name?: string; icon?: string; color?: string }) {
    return prisma.department.update({
        where: { id },
        data
    });
}

export async function deleteDepartment(id: string) {
    return prisma.department.delete({ where: { id } });
}

// ─────────────────────────────────────────────────────────────
// PERSONNEL - Agents with Line Management
// ─────────────────────────────────────────────────────────────

export async function getAgentsWithHierarchy(companyId?: string) {
    return prisma.agent.findMany({
        where: companyId ? { companyId } : undefined,
        include: {
            manager: {
                select: { id: true, firstName: true, lastName: true, matricule: true }
            },
            directReports: {
                select: { id: true, firstName: true, lastName: true, matricule: true }
            },
            jobRole: {
                select: { id: true, code: true, name: true, responsibilityLevel: true }
            },
            company: {
                select: { id: true, name: true, type: true }
            },
            team: {
                select: { id: true, name: true }
            }
        },
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }]
    });
}

export async function updateAgentManager(agentId: string, managerId: string | null) {
    return prisma.agent.update({
        where: { id: agentId },
        data: { managerId }
    });
}

export async function updateAgentJobRole(agentId: string, jobRoleId: string | null) {
    return prisma.agent.update({
        where: { id: agentId },
        data: { jobRoleId }
    });
}

export async function getOrgChart(companyId?: string) {
    // Get all agents and their reporting relationships
    const agents = await prisma.agent.findMany({
        where: {
            ...(companyId ? { companyId } : {}),
            status: 'ACTIVE'
        },
        select: {
            id: true,
            firstName: true,
            lastName: true,
            matricule: true,
            function: true,
            department: true,
            managerId: true,
            jobRole: {
                select: { name: true, responsibilityLevel: true }
            }
        },
        orderBy: { lastName: 'asc' }
    });

    return agents;
}

// ─────────────────────────────────────────────────────────────
// JOB ROLES - With Responsibility & Training Requirements
// ─────────────────────────────────────────────────────────────

export async function getJobRoles(companyId?: string) {
    return prisma.jobRole.findMany({
        where: companyId ? { companyId } : undefined,
        include: {
            requirements: {
                include: {
                    trainingModule: {
                        select: { id: true, code: true, title: true, category: true }
                    }
                }
            },
            _count: {
                select: { agents: true }
            }
        },
        orderBy: { name: 'asc' }
    });
}

export async function createJobRole(data: {
    code: string;
    name: string;
    department: string;
    section?: string;
    responsibilityLevel?: string;
    approvalLevel?: number;
    validationActions?: string[];
    companyId: string;
}) {
    return prisma.jobRole.create({ data });
}

export async function updateJobRole(id: string, data: {
    name?: string;
    department?: string;
    section?: string;
    responsibilityLevel?: string;
    approvalLevel?: number;
    validationActions?: string[];
}) {
    return prisma.jobRole.update({
        where: { id },
        data
    });
}

export async function deleteJobRole(id: string) {
    return prisma.jobRole.delete({ where: { id } });
}

export async function addRoleRequirement(jobRoleId: string, moduleId: string, isMandatory: boolean) {
    return prisma.roleSkillRequirement.create({
        data: {
            jobRoleId,
            moduleId,
            isMandatory,
            isUniversal: false
        }
    });
}

export async function removeRoleRequirement(jobRoleId: string, moduleId: string) {
    return prisma.roleSkillRequirement.deleteMany({
        where: {
            jobRoleId,
            moduleId
        }
    });
}

// ─────────────────────────────────────────────────────────────
// CATALOGUE - Training Modules with Capacity
// ─────────────────────────────────────────────────────────────

export async function getTrainingModulesExtended() {
    return prisma.trainingModule.findMany({
        include: {
            _count: {
                select: {
                    roleRequirements: true,
                    qualifiedTrainers: true,
                    sessions: true
                }
            }
        },
        orderBy: [{ category: 'asc' }, { code: 'asc' }]
    });
}

export async function updateTrainingModule(id: string, data: {
    title?: string;
    category?: string;
    durationHours?: number;
    validityMonths?: number;
    costPerSession?: number;
    maxCapacity?: number;
    description?: string;
}) {
    return prisma.trainingModule.update({
        where: { id },
        data
    });
}

export async function deleteTrainingModule(id: string) {
    return prisma.trainingModule.delete({ where: { id } });
}

// ─────────────────────────────────────────────────────────────
// TRAINERS - With Qualifications & Capacity
// ─────────────────────────────────────────────────────────────

export async function getTrainersWithQualifications(companyId?: string) {
    return prisma.trainer.findMany({
        where: companyId ? { companyId } : undefined,
        include: {
            agent: {
                select: { id: true, firstName: true, lastName: true, matricule: true }
            },
            qualifications: {
                include: {
                    trainingModule: {
                        select: { id: true, code: true, title: true, category: true }
                    }
                }
            },
            _count: {
                select: { sessions: true }
            }
        },
        orderBy: { lastName: 'asc' }
    });
}

export async function updateTrainer(id: string, data: {
    firstName?: string;
    lastName?: string;
    certification?: string;
    type?: string;
    organization?: string;
    specializations?: string[];
    maxHoursPerWeek?: number;
    status?: string;
}) {
    return prisma.trainer.update({
        where: { id },
        data
    });
}

export async function deleteTrainer(id: string) {
    return prisma.trainer.delete({ where: { id } });
}

export async function addTrainerQualification(trainerId: string, moduleId: string, certificate?: string) {
    return prisma.trainerQualification.create({
        data: {
            trainerId,
            moduleId,
            certificate,
            certifiedDate: new Date()
        }
    });
}

export async function removeTrainerQualification(trainerId: string, moduleId: string) {
    return prisma.trainerQualification.deleteMany({
        where: {
            trainerId,
            moduleId
        }
    });
}

// ─────────────────────────────────────────────────────────────
// POLICY RULES
// ─────────────────────────────────────────────────────────────

export async function getPolicyRules() {
    return prisma.policyRule.findMany({
        orderBy: [{ priority: 'desc' }, { name: 'asc' }]
    });
}

export async function createPolicyRule(data: {
    code: string;
    name: string;
    description?: string;
    type: string;
    config: string; // JSON string
    isActive?: boolean;
    priority?: number;
}) {
    return prisma.policyRule.create({ data });
}

export async function updatePolicyRule(id: string, data: {
    name?: string;
    description?: string;
    config?: string;
    isActive?: boolean;
    priority?: number;
}) {
    return prisma.policyRule.update({
        where: { id },
        data
    });
}

export async function togglePolicyRule(id: string, isActive: boolean) {
    return prisma.policyRule.update({
        where: { id },
        data: { isActive }
    });
}

export async function deletePolicyRule(id: string) {
    return prisma.policyRule.delete({ where: { id } });
}

// ─────────────────────────────────────────────────────────────
// ARCHIVES - Audit Logs & Historical Data
// ─────────────────────────────────────────────────────────────

export async function getAuditLogs(filters?: {
    entityType?: string;
    entityId?: string;
    action?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
}) {
    return prisma.systemAuditLog.findMany({
        where: {
            ...(filters?.entityType ? { entityType: filters.entityType } : {}),
            ...(filters?.entityId ? { entityId: filters.entityId } : {}),
            ...(filters?.action ? { action: filters.action } : {}),
            ...(filters?.startDate || filters?.endDate ? {
                createdAt: {
                    ...(filters?.startDate ? { gte: filters.startDate } : {}),
                    ...(filters?.endDate ? { lte: filters.endDate } : {})
                }
            } : {})
        },
        orderBy: { createdAt: 'desc' },
        take: filters?.limit || 100
    });
}

export async function logAuditEvent(data: {
    entityType: string;
    entityId: string;
    action: string;
    userId?: string;
    userName?: string;
    userRole?: string;
    previousData?: string;
    newData?: string;
    changeReason?: string;
    ipAddress?: string;
}) {
    return prisma.systemAuditLog.create({ data });
}

export async function getInactiveAgents(companyId?: string) {
    return prisma.agent.findMany({
        where: {
            ...(companyId ? { companyId } : {}),
            status: { in: ['INACTIVE', 'TERMINATED'] }
        },
        orderBy: { updatedAt: 'desc' }
    });
}

export async function getArchiveStats() {
    const [inactiveAgents, totalLogs, trainingSessions] = await Promise.all([
        prisma.agent.count({ where: { status: { in: ['INACTIVE', 'TERMINATED'] } } }),
        prisma.systemAuditLog.count(),
        prisma.trainingSession.count({ where: { status: 'COMPLETED' } })
    ]);

    return {
        inactiveAgents,
        totalLogs,
        completedSessions: trainingSessions
    };
}

// ─────────────────────────────────────────────────────────────
// AGENT CAPACITY - Declared vs Current Comparison
// ─────────────────────────────────────────────────────────────

export async function getAgentCapacity(companyId?: string): Promise<{ declared: number; current: number }> {
    if (!companyId) {
        // Return default values if no company
        const totalAgents = await prisma.agent.count();
        return { declared: totalAgents || 1000, current: totalAgents };
    }

    // Get the Prospect linked to this company (via createdCompanyId)
    const prospect = await prisma.prospect.findFirst({
        where: { createdCompanyId: companyId },
        select: { agents: true }
    });

    // Get current agent count for this company
    const currentAgents = await prisma.agent.count({
        where: { companyId }
    });

    // Declared capacity from prospect (or fallback to current count if no prospect found)
    const declaredCapacity = prospect?.agents || currentAgents || 1000;

    return {
        declared: declaredCapacity,
        current: currentAgents
    };
}

