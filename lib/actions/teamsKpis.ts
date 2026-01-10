"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// GET DEPARTMENTS WITH SECTIONS AND TEAMS
// ═══════════════════════════════════════════════════════════════

export async function getDepartments() {
    const departments = await prisma.department.findMany({
        include: {
            sections: {
                include: {
                    teams: {
                        include: {
                            kpis: true,
                        },
                    },
                },
            },
        },
        orderBy: { createdAt: 'asc' },
    });
    return departments;
}

export async function getDepartmentById(id: string) {
    return await prisma.department.findUnique({
        where: { id },
        include: {
            sections: {
                include: {
                    teams: {
                        include: { kpis: true },
                    },
                },
            },
        },
    });
}

// ═══════════════════════════════════════════════════════════════
// TEAM KPIs ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getTeamKPIs(teamId: string) {
    return await prisma.teamKPI.findMany({
        where: { teamId },
        orderBy: { createdAt: 'asc' },
    });
}

export async function createKPI(data: {
    teamId: string;
    name: string;
    category: string;
    unit: string;
    targetValue: number;
    weight: number;
    description?: string;
}) {
    return await prisma.teamKPI.create({
        data: {
            name: data.name,
            category: data.category,
            unit: data.unit,
            targetValue: data.targetValue,
            weight: data.weight,
            description: data.description,
            isActive: true,
            teamId: data.teamId,
        },
    });
}

export async function updateKPI(id: string, data: {
    name?: string;
    category?: string;
    unit?: string;
    targetValue?: number;
    weight?: number;
    description?: string;
    isActive?: boolean;
}) {
    return await prisma.teamKPI.update({
        where: { id },
        data,
    });
}

export async function toggleKPI(id: string) {
    const kpi = await prisma.teamKPI.findUnique({ where: { id } });
    if (!kpi) throw new Error('KPI not found');

    return await prisma.teamKPI.update({
        where: { id },
        data: { isActive: !kpi.isActive },
    });
}

export async function deleteKPI(id: string) {
    return await prisma.teamKPI.delete({
        where: { id },
    });
}

// ═══════════════════════════════════════════════════════════════
// DEPARTMENT / SECTION / TEAM MANAGEMENT
// ═══════════════════════════════════════════════════════════════

export async function createDepartment(data: {
    name: string;
    icon: string;
    color: string;
}) {
    return await prisma.department.create({ data });
}

export async function createSection(data: {
    name: string;
    departmentId: string;
}) {
    return await prisma.section.create({ data });
}

export async function createTeam(data: {
    name: string;
    members: number;
    sectionId: string;
}) {
    return await prisma.team.create({ data });
}

export async function updateTeamMembers(teamId: string, members: number) {
    return await prisma.team.update({
        where: { id: teamId },
        data: { members },
    });
}
