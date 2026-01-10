"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// GET HANDOVERS
// ═══════════════════════════════════════════════════════════════

export async function getHandovers(teamId?: string) {
    const where = teamId ? { teamId } : {};

    return await prisma.handover.findMany({
        where,
        include: {
            team: {
                include: {
                    section: {
                        include: {
                            department: true,
                        },
                    },
                },
            },
            entries: true,
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getHandoverById(id: string) {
    return await prisma.handover.findUnique({
        where: { id },
        include: {
            team: {
                include: { kpis: true },
            },
            entries: true,
        },
    });
}

export async function getPendingHandovers() {
    return await prisma.handover.findMany({
        where: { status: 'PENDING' },
        include: {
            team: {
                include: {
                    section: {
                        include: { department: true },
                    },
                },
            },
            entries: true,
        },
        orderBy: { createdAt: 'desc' },
    });
}

// ═══════════════════════════════════════════════════════════════
// CREATE HANDOVER
// ═══════════════════════════════════════════════════════════════

export async function createHandover(data: {
    teamId: string;
    shiftFrom: string;
    shiftTo: string;
    submittedBy: string;
    notes?: string;
    entries: {
        kpiName: string;
        kpiUnit: string;
        targetValue: number;
        actualValue: number;
    }[];
}) {
    // Calculate financial impact based on performance
    let financialImpact = 0;
    for (const entry of data.entries) {
        const performance = (entry.actualValue / entry.targetValue) * 100;
        if (performance >= 100) {
            financialImpact += 500; // Bonus for meeting target
        } else if (performance >= 90) {
            financialImpact += 200;
        } else if (performance < 70) {
            financialImpact -= 300; // Penalty
        }
    }

    return await prisma.handover.create({
        data: {
            teamId: data.teamId,
            shiftFrom: data.shiftFrom,
            shiftTo: data.shiftTo,
            submittedBy: data.submittedBy,
            notes: data.notes,
            financialImpact,
            status: 'PENDING',
            entries: {
                create: data.entries,
            },
        },
        include: { entries: true },
    });
}

// ═══════════════════════════════════════════════════════════════
// VALIDATE / REJECT HANDOVER
// ═══════════════════════════════════════════════════════════════

export async function validateHandover(id: string, validatedBy: string) {
    return await prisma.handover.update({
        where: { id },
        data: {
            status: 'VALIDATED',
            validatedBy,
            validatedAt: new Date(),
        },
    });
}

export async function rejectHandover(id: string, reason: string) {
    return await prisma.handover.update({
        where: { id },
        data: {
            status: 'REJECTED',
            notes: reason,
        },
    });
}

// ═══════════════════════════════════════════════════════════════
// STATISTICS
// ═══════════════════════════════════════════════════════════════

export async function getHandoverStats() {
    const total = await prisma.handover.count();
    const pending = await prisma.handover.count({ where: { status: 'PENDING' } });
    const validated = await prisma.handover.count({ where: { status: 'VALIDATED' } });
    const rejected = await prisma.handover.count({ where: { status: 'REJECTED' } });

    const financialImpact = await prisma.handover.aggregate({
        where: { status: 'VALIDATED' },
        _sum: { financialImpact: true },
    });

    return {
        total,
        pending,
        validated,
        rejected,
        totalFinancialImpact: financialImpact._sum.financialImpact || 0,
    };
}
