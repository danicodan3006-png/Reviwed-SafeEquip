"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// COMPANY ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getCompanies() {
    return await prisma.company.findMany({
        include: {
            _count: {
                select: { agents: true, trainers: true, incidents: true }
            },
            parentDepartment: {
                select: { id: true, name: true, icon: true, color: true }
            }
        },
        orderBy: { name: 'asc' },
    });
}

export async function getCompanyById(id: string) {
    return await prisma.company.findUnique({
        where: { id },
        include: {
            agents: true,
            trainers: true,
            _count: { select: { sessions: true, incidents: true } }
        }
    });
}

export async function createCompany(data: {
    name: string;
    type: string;
    domain?: string;
    contactPerson?: string;
    email?: string;
    hrCapacity?: number;
    parentDepartmentId?: string | null;
}) {
    return await prisma.company.create({
        data: {
            name: data.name,
            type: data.type,
            domain: data.domain,
            contactPerson: data.contactPerson,
            email: data.email,
            hrCapacity: data.hrCapacity || 0,
            parentDepartmentId: data.parentDepartmentId || null
        }
    });
}

export async function updateCompany(id: string, data: {
    name?: string;
    type?: string;
    domain?: string;
    contactPerson?: string;
    email?: string;
    hrCapacity?: number;
    parentDepartmentId?: string | null;
}) {
    return await prisma.company.update({
        where: { id },
        data: {
            ...(data.name !== undefined && { name: data.name }),
            ...(data.type !== undefined && { type: data.type }),
            ...(data.domain !== undefined && { domain: data.domain }),
            ...(data.contactPerson !== undefined && { contactPerson: data.contactPerson }),
            ...(data.email !== undefined && { email: data.email }),
            ...(data.hrCapacity !== undefined && { hrCapacity: data.hrCapacity }),
            ...(data.parentDepartmentId !== undefined && { parentDepartmentId: data.parentDepartmentId })
        }
    });
}

export async function deleteCompany(id: string) {
    return await prisma.company.delete({ where: { id } });
}

// ═══════════════════════════════════════════════════════════════
// AGENT ACTIONS - THE HEART OF LOOKUPS
// ═══════════════════════════════════════════════════════════════

export async function getAgents(companyId?: string, teamId?: string, limit?: number) {
    const where: any = {};
    if (companyId) where.companyId = companyId;
    if (teamId) where.teamId = teamId;
    return await prisma.agent.findMany({
        where,
        include: { company: true, team: true },
        orderBy: { lastName: 'asc' },
        take: limit || 200, // Limiter pour performance
    });
}

export async function getAgentById(id: string) {
    return await prisma.agent.findUnique({
        where: { id },
        include: { company: true, incidents: true }
    });
}

/**
 * 🔑 LOOKUP PRINCIPAL - Recherche agent par matricule
 * Utilisé dans tout le système pour auto-fill
 * INCLUT LA TEAM pour synchronisation AssetForce
 */
export async function lookupAgentByMatricule(matricule: string, companyId?: string) {
    const where: any = {
        matricule: {
            contains: matricule,
            mode: 'insensitive'
        }
    };
    if (companyId) where.companyId = companyId;

    return await prisma.agent.findFirst({
        where,
        include: {
            company: true,
            team: {
                include: {
                    section: {
                        include: {
                            department: true
                        }
                    }
                }
            }
        }
    });
}

/**
 * 🔍 LOOKUP EXACT - Matricule exact pour pointage
 */
export async function lookupAgentExact(matricule: string) {
    return await prisma.agent.findUnique({
        where: { matricule },
        include: {
            company: true,
            team: {
                include: {
                    section: {
                        include: {
                            department: true
                        }
                    }
                }
            }
        }
    });
}

/**
 * Recherche agents par nom ou matricule
 */
export async function searchAgents(query: string, companyId?: string) {
    const where: any = {
        OR: [
            { matricule: { contains: query, mode: 'insensitive' } },
            { firstName: { contains: query, mode: 'insensitive' } },
            { lastName: { contains: query, mode: 'insensitive' } },
        ]
    };
    if (companyId) where.companyId = companyId;

    return await prisma.agent.findMany({
        where,
        include: { company: true, team: true },
        take: 10,
    });
}

// ═══════════════════════════════════════════════════════════════
// SYNCHRONISATION ASSETFORCE - TEAMS
// ═══════════════════════════════════════════════════════════════

/**
 * 👥 Récupérer tous les agents d'une équipe pour pointage
 */
export async function getAgentsByTeam(teamId: string) {
    return await prisma.agent.findMany({
        where: { teamId, status: 'ACTIVE' },
        orderBy: { lastName: 'asc' },
    });
}

/**
 * 🔄 Assigner un agent à une équipe
 */
export async function assignAgentToTeam(agentId: string, teamId: string | null) {
    return await prisma.agent.update({
        where: { id: agentId },
        data: { teamId },
        include: { team: true }
    });
}

/**
 * 📊 Stats agents par équipe pour AssetForce
 */
export async function getTeamAgentStats(teamId: string) {
    const [total, active, present] = await Promise.all([
        prisma.agent.count({ where: { teamId } }),
        prisma.agent.count({ where: { teamId, status: 'ACTIVE' } }),
        prisma.agent.count({ where: { teamId, status: 'ACTIVE' } }) // Placeholder pour présence réelle
    ]);
    return { total, active, present };
}

export async function createAgent(data: {
    matricule: string;
    firstName: string;
    lastName: string;
    function: string;
    department: string;
    gender: string;
    companyId: string;
    status?: string;
    hireDate?: Date;
    email?: string;
    phone?: string;
}) {
    return await prisma.agent.create({
        data,
        include: { company: true }
    });
}

export async function updateAgent(id: string, data: {
    firstName?: string;
    lastName?: string;
    function?: string;
    department?: string;
    status?: string;
    email?: string;
    phone?: string;
}) {
    return await prisma.agent.update({
        where: { id },
        data,
        include: { company: true }
    });
}

export async function deleteAgent(id: string) {
    return await prisma.agent.delete({ where: { id } });
}

// ═══════════════════════════════════════════════════════════════
// TRAINER ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getTrainers(companyId?: string) {
    const where = companyId ? { companyId } : {};
    return await prisma.trainer.findMany({
        where,
        include: { company: true },
        orderBy: { lastName: 'asc' },
    });
}

export async function createTrainer(data: {
    matricule?: string;
    firstName: string;
    lastName: string;
    certification: string;
    type: string;
    organization: string;
    specializations: string[];
    companyId: string;
}) {
    return await prisma.trainer.create({ data });
}

// ═══════════════════════════════════════════════════════════════
// TRAINING MODULE ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getTrainingModules() {
    return await prisma.trainingModule.findMany({
        orderBy: { code: 'asc' },
    });
}

export async function createTrainingModule(data: {
    code: string;
    title: string;
    category: string;
    durationHours: number;
    validityMonths: number;
    costPerSession?: number;
    description?: string;
}) {
    return await prisma.trainingModule.create({ data });
}

// ═══════════════════════════════════════════════════════════════
// TRAINING SESSION ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getTrainingSessions(companyId?: string) {
    const where = companyId ? { companyId } : {};
    return await prisma.trainingSession.findMany({
        where,
        include: { module: true, trainer: true, company: true },
        orderBy: { date: 'desc' },
    });
}

export async function createTrainingSession(data: {
    moduleId: string;
    trainerId: string;
    date: Date;
    startTime: string;
    endTime: string;
    location: string;
    maxParticipants?: number;
    companyId: string;
}) {
    return await prisma.trainingSession.create({
        data,
        include: { module: true, trainer: true }
    });
}

// ═══════════════════════════════════════════════════════════════
// INCIDENT ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getIncidents(companyId?: string) {
    const where = companyId ? { companyId } : {};
    return await prisma.incident.findMany({
        where,
        include: { reportedBy: true, company: true },
        orderBy: { reportedAt: 'desc' },
    });
}

export async function createIncident(data: {
    title: string;
    description: string;
    severity: string;
    category: string;
    location: string;
    reporterId: string;
    companyId: string;
}) {
    return await prisma.incident.create({
        data,
        include: { reportedBy: true }
    });
}

export async function updateIncidentStatus(id: string, status: string) {
    const data: any = { status };
    if (status === 'RESOLVED' || status === 'CLOSED') {
        data.resolvedAt = new Date();
    }
    return await prisma.incident.update({ where: { id }, data });
}

// ═══════════════════════════════════════════════════════════════
// STATISTICS
// ═══════════════════════════════════════════════════════════════

export async function getHRStats(companyId?: string) {
    const where = companyId ? { companyId } : {};

    const [agents, trainers, modules, sessions, incidents] = await Promise.all([
        prisma.agent.count({ where }),
        prisma.trainer.count({ where }),
        prisma.trainingModule.count(),
        prisma.trainingSession.count({ where }),
        prisma.incident.count({ where }),
    ]);

    const activeAgents = await prisma.agent.count({
        where: { ...where, status: 'ACTIVE' }
    });

    const openIncidents = await prisma.incident.count({
        where: { ...where, status: { in: ['OPEN', 'INVESTIGATING'] } }
    });

    return {
        totalAgents: agents,
        activeAgents,
        trainers,
        trainingModules: modules,
        sessions,
        totalIncidents: incidents,
        openIncidents,
    };
}

// ═══════════════════════════════════════════════════════════════
// ESCALATION TICKETS ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getEscalationTickets(status?: string) {
    const where = status ? { status } : {};
    return await prisma.escalationTicket.findMany({
        where,
        include: {
            reporter: true,
            assignee: true
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function createEscalationTicket(data: {
    subject: string;
    description: string;
    category: string;
    priority: string;
    reporterId: string;
    companyId?: string;
    department?: string;
    location?: string;
    dueAt: Date;
}) {
    return await prisma.escalationTicket.create({
        data,
        include: { reporter: true }
    });
}

export async function updateEscalationTicket(id: string, data: {
    status?: string;
    assigneeId?: string;
    resolution?: string;
    priority?: string;
}) {
    const updateData: any = { ...data };

    if (data.status === 'RESOLVED' || data.status === 'CLOSED') {
        updateData.resolvedAt = new Date();
    }
    if (data.status === 'ESCALATED') {
        updateData.escalatedAt = new Date();
    }

    return await prisma.escalationTicket.update({
        where: { id },
        data: updateData,
        include: { reporter: true, assignee: true }
    });
}
