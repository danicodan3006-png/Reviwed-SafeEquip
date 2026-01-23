"use server";

import prisma from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════
// TYPES FOR REPORTS PAGE
// ═══════════════════════════════════════════════════════════════════════

export interface HSERisk {
    id: string;
    title: string;
    zone: string;
    dept: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    daysOpen: number;
    owner: string;
}

export interface VMEStatus {
    id: string;
    vehicle: string;
    type: string;
    zone: string;
    status: 'operational' | 'warning' | 'critical';
    lastInspection: string;
    nextInspection: string;
    issues: number;
}

export interface InfractionRecord {
    id: string;
    agent: string;
    type: string;
    zone: string;
    dept: string;
    date: string;
    sanction: string;
    status: 'pending' | 'applied';
}

export interface TrainingStatusData {
    completed: number;
    inProgress: number;
    overdue: number;
    upcoming: number;
    byDepartment: { dept: string; completed: number; pending: number }[];
}

export interface PendingApproval {
    id: string;
    type: string;
    requester: string;
    zone: string;
    waitingDays: number;
    urgency: 'critical' | 'high' | 'medium' | 'low';
}

export interface TeamPerformance {
    team: string;
    dept: string;
    score: number;
    safety: number;
    training: number;
    zone: string;
}

export interface EnvironmentIncident {
    id: string;
    type: string;
    location: string;
    impact: 'high' | 'medium' | 'low';
    status: 'resolved' | 'monitoring' | 'action_required';
    date: string;
}

export interface ReportsPageData {
    hseRisks: HSERisk[];
    vmeStatus: VMEStatus[];
    infractions: InfractionRecord[];
    trainingStatus: TrainingStatusData;
    pendingApprovals: PendingApproval[];
    teamPerformance: TeamPerformance[];
    environmentIncidents: EnvironmentIncident[];
}

// ═══════════════════════════════════════════════════════════════════════
// GET HSE RISKS FROM INCIDENTS
// ═══════════════════════════════════════════════════════════════════════

export async function getHSERisks(companyId: string): Promise<HSERisk[]> {
    try {
        // Get open incidents as HSE risks
        const incidents = await prisma.incident.findMany({
            where: {
                companyId,
                status: { not: 'RESOLVED' }
            },
            include: {
                reporter: true
            },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        return incidents.map(incident => {
            const createdDate = new Date(incident.createdAt);
            const now = new Date();
            const daysOpen = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));

            return {
                id: incident.id,
                title: incident.title,
                zone: incident.location || 'Non spécifié',
                dept: incident.category || 'HSE',
                severity: mapSeverity(incident.severity),
                daysOpen,
                owner: incident.reporter
                    ? `${incident.reporter.firstName} ${incident.reporter.lastName}`
                    : 'Non assigné'
            };
        });
    } catch (error) {
        console.error('Error fetching HSE risks:', error);
        return [];
    }
}

function mapSeverity(severity: string): 'critical' | 'high' | 'medium' | 'low' {
    const severityMap: Record<string, 'critical' | 'high' | 'medium' | 'low'> = {
        'CRITICAL': 'critical',
        'HIGH': 'high',
        'MEDIUM': 'medium',
        'LOW': 'low',
    };
    return severityMap[severity?.toUpperCase()] || 'medium';
}

// ═══════════════════════════════════════════════════════════════════════
// GET VME STATUS FROM EQUIPMENT
// ═══════════════════════════════════════════════════════════════════════

export async function getVMEStatusForReports(companyId: string): Promise<VMEStatus[]> {
    try {
        const equipment = await prisma.vMEEquipment.findMany({
            where: { companyId },
            orderBy: { nextInspectionDue: 'asc' },
            take: 20
        });

        const now = new Date();

        return equipment.map(eq => {
            const daysUntilInspection = Math.floor(
                (eq.nextInspectionDue.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );

            let status: 'operational' | 'warning' | 'critical';
            if (daysUntilInspection < 0 || eq.status === 'SUSPENDED') {
                status = 'critical';
            } else if (daysUntilInspection < 30) {
                status = 'warning';
            } else {
                status = 'operational';
            }

            // Count issues (inspections with corrective actions needed)
            const issues = eq.inspectionStatus === 'OVERDUE' ? 1 : 0;

            return {
                id: eq.id,
                vehicle: `${eq.brand} ${eq.model}`,
                type: eq.type,
                zone: eq.department,
                status,
                lastInspection: eq.lastInspectionDate?.toISOString().split('T')[0] || 'N/A',
                nextInspection: eq.nextInspectionDue.toISOString().split('T')[0],
                issues
            };
        });
    } catch (error) {
        console.error('Error fetching VME status:', error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET TRAINING STATUS FROM TRAINING PLANS
// ═══════════════════════════════════════════════════════════════════════

export async function getTrainingStatusForReports(companyId: string, year: number = 2026): Promise<TrainingStatusData> {
    try {
        // Get all training plan items for the year
        const plans = await prisma.trainingPlan.findMany({
            where: {
                year,
                agent: { companyId }
            },
            include: {
                items: true,
                agent: true
            }
        });

        let completed = 0;
        let inProgress = 0;
        let overdue = 0;
        let upcoming = 0;

        const deptStats: Record<string, { completed: number; total: number }> = {};

        for (const plan of plans) {
            const dept = plan.agent.department;
            if (!deptStats[dept]) {
                deptStats[dept] = { completed: 0, total: 0 };
            }

            for (const item of plan.items) {
                deptStats[dept].total++;

                switch (item.status) {
                    case 'COMPLETED':
                        completed++;
                        deptStats[dept].completed++;
                        break;
                    case 'PLANNED':
                        upcoming++;
                        break;
                    case 'IN_PROGRESS':
                        inProgress++;
                        break;
                    case 'GAP':
                    case 'OVERDUE':
                        overdue++;
                        break;
                }
            }
        }

        // Convert to byDepartment format
        const byDepartment = Object.entries(deptStats)
            .map(([dept, stats]) => ({
                dept: dept.split(' ')[0], // Shorten department name
                completed: stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0,
                pending: stats.total - stats.completed
            }))
            .sort((a, b) => b.completed - a.completed)
            .slice(0, 5);

        return {
            completed,
            inProgress,
            overdue,
            upcoming,
            byDepartment
        };
    } catch (error) {
        console.error('Error fetching training status:', error);
        return {
            completed: 0,
            inProgress: 0,
            overdue: 0,
            upcoming: 0,
            byDepartment: []
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET TEAM PERFORMANCE FROM AGENTS AND TRAINING DATA
// ═══════════════════════════════════════════════════════════════════════

export async function getTeamPerformance(companyId: string): Promise<TeamPerformance[]> {
    try {
        // Get departments with agent counts and training stats
        const departments = await prisma.agent.groupBy({
            by: ['department'],
            where: {
                companyId,
                status: 'ACTIVE'
            },
            _count: { id: true }
        });

        const teamPerformance: TeamPerformance[] = [];

        for (const dept of departments) {
            // Get training completion rate for this department
            const agents = await prisma.agent.findMany({
                where: {
                    companyId,
                    department: dept.department,
                    status: 'ACTIVE'
                },
                select: { id: true }
            });

            const agentIds = agents.map(a => a.id);

            // Get training plan items for these agents
            const planItems = await prisma.trainingPlanItem.findMany({
                where: {
                    plan: {
                        agentId: { in: agentIds },
                        year: 2026
                    }
                }
            });

            const totalItems = planItems.length;
            const completedItems = planItems.filter(i => i.status === 'COMPLETED').length;
            const trainingRate = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

            // Safety score (based on incidents - fewer = higher)
            const incidentCount = await prisma.incident.count({
                where: {
                    companyId,
                    category: dept.department,
                    createdAt: {
                        gte: new Date(2026, 0, 1) // This year
                    }
                }
            });

            // Calculate safety score (100 - penalty for incidents, min 50)
            const safetyScore = Math.max(50, 100 - (incidentCount * 5));

            // Overall score is weighted average
            const overallScore = Math.round((safetyScore * 0.5) + (trainingRate * 0.5));

            // Get short department name for display
            const shortName = dept.department.split(' ')[0];

            teamPerformance.push({
                team: `Équipe ${shortName}`,
                dept: shortName,
                score: overallScore,
                safety: safetyScore,
                training: trainingRate,
                zone: shortName
            });
        }

        return teamPerformance
            .sort((a, b) => b.score - a.score)
            .slice(0, 6);
    } catch (error) {
        console.error('Error fetching team performance:', error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET PENDING APPROVALS FROM ESCALATION TICKETS
// ═══════════════════════════════════════════════════════════════════════

export async function getPendingApprovals(companyId: string): Promise<PendingApproval[]> {
    try {
        const tickets = await prisma.escalationTicket.findMany({
            where: {
                companyId,
                status: { in: ['OPEN', 'PENDING', 'IN_PROGRESS'] }
            },
            include: {
                reporter: true
            },
            orderBy: { createdAt: 'asc' },
            take: 10
        });

        const now = new Date();

        return tickets.map(ticket => {
            const createdDate = new Date(ticket.createdAt);
            const waitingDays = Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));

            return {
                id: ticket.id,
                type: ticket.category || 'Demande',
                requester: ticket.reporter
                    ? `${ticket.reporter.firstName} ${ticket.reporter.lastName}`
                    : 'Inconnu',
                zone: ticket.location || 'Non spécifié',
                waitingDays,
                urgency: mapPriority(ticket.priority)
            };
        });
    } catch (error) {
        console.error('Error fetching pending approvals:', error);
        return [];
    }
}

function mapPriority(priority: string): 'critical' | 'high' | 'medium' | 'low' {
    const priorityMap: Record<string, 'critical' | 'high' | 'medium' | 'low'> = {
        'CRITICAL': 'critical',
        'HIGH': 'high',
        'MEDIUM': 'medium',
        'LOW': 'low',
    };
    return priorityMap[priority?.toUpperCase()] || 'medium';
}

// ═══════════════════════════════════════════════════════════════════════
// GET ALL REPORTS DATA (COMBINED)
// ═══════════════════════════════════════════════════════════════════════

export async function getReportsPageData(companyId: string): Promise<ReportsPageData> {
    const [
        hseRisks,
        vmeStatus,
        trainingStatus,
        teamPerformance,
        pendingApprovals
    ] = await Promise.all([
        getHSERisks(companyId),
        getVMEStatusForReports(companyId),
        getTrainingStatusForReports(companyId),
        getTeamPerformance(companyId),
        getPendingApprovals(companyId)
    ]);

    // For now, infractions and environment incidents use fallback data
    // These can be connected when the corresponding tables exist
    const infractions: InfractionRecord[] = [];
    const environmentIncidents: EnvironmentIncident[] = [];

    return {
        hseRisks,
        vmeStatus,
        infractions,
        trainingStatus,
        pendingApprovals,
        teamPerformance,
        environmentIncidents
    };
}
