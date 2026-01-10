"use server";

import prisma from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════
// HANDOVER DISPUTES (GESTION CONFLITS)
// ═══════════════════════════════════════════════════════════════

export async function getDisputes(status?: string) {
    return await prisma.handoverDispute.findMany({
        where: status ? { resolution: null } : undefined,
        include: {
            handover: {
                include: {
                    team: true,
                    entries: true,
                }
            },
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getDisputeById(id: string) {
    return await prisma.handoverDispute.findUnique({
        where: { id },
        include: {
            handover: {
                include: {
                    team: {
                        include: {
                            section: {
                                include: { department: true }
                            }
                        }
                    },
                    entries: true,
                }
            },
        },
    });
}

export async function createDispute(data: {
    handoverId: string;
    raisedBy: string;
    raisedByMatricule?: string;
    contestedKpi: string;
    originalValue: number;
    contestedValue: number;
    reason: string;
    severity?: 'MINOR' | 'MAJOR' | 'CRITICAL';
}) {
    // Update handover status to DISPUTED
    await prisma.handover.update({
        where: { id: data.handoverId },
        data: { status: 'DISPUTED' },
    });

    return await prisma.handoverDispute.create({
        data: {
            handoverId: data.handoverId,
            raisedBy: data.raisedBy,
            raisedByMatricule: data.raisedByMatricule,
            contestedKpi: data.contestedKpi,
            originalValue: data.originalValue,
            contestedValue: data.contestedValue,
            reason: data.reason,
            severity: data.severity || 'MINOR',
        },
    });
}

export async function resolveDispute(id: string, data: {
    resolution: 'APPROVED_INCOMING' | 'MAINTAINED_OUTGOING' | 'SPLIT';
    resolvedBy: string;
    resolutionNotes?: string;
}) {
    const dispute = await prisma.handoverDispute.update({
        where: { id },
        data: {
            resolution: data.resolution,
            resolvedBy: data.resolvedBy,
            resolvedAt: new Date(),
            resolutionNotes: data.resolutionNotes,
        },
        include: { handover: true },
    });

    // Check if all disputes for this handover are resolved
    const pendingDisputes = await prisma.handoverDispute.count({
        where: {
            handoverId: dispute.handoverId,
            resolution: null,
        },
    });

    if (pendingDisputes === 0) {
        // Update handover status back to PENDING for final validation
        await prisma.handover.update({
            where: { id: dispute.handoverId },
            data: { status: 'PENDING' },
        });
    }

    return dispute;
}

export async function getPendingDisputes() {
    return await prisma.handoverDispute.findMany({
        where: { resolution: null },
        include: {
            handover: {
                include: {
                    team: {
                        include: {
                            section: {
                                include: { department: true }
                            }
                        }
                    },
                }
            },
        },
        orderBy: [
            { severity: 'desc' },
            { createdAt: 'asc' },
        ],
    });
}

export async function getDisputeStats() {
    const [pending, resolved, critical] = await Promise.all([
        prisma.handoverDispute.count({ where: { resolution: null } }),
        prisma.handoverDispute.count({ where: { resolution: { not: null } } }),
        prisma.handoverDispute.count({
            where: {
                resolution: null,
                severity: 'CRITICAL'
            }
        }),
    ]);

    return { pending, resolved, critical };
}

// ═══════════════════════════════════════════════════════════════
// HANDOVER ENHANCED (avec critique entrant)
// ═══════════════════════════════════════════════════════════════

export async function validateHandoverByIncoming(handoverId: string, validatedBy: string) {
    return await prisma.handover.update({
        where: { id: handoverId },
        data: {
            status: 'VALIDATED',
            validatedBy,
            validatedAt: new Date(),
        },
    });
}

export async function getHandoversForReview() {
    return await prisma.handover.findMany({
        where: { status: 'PENDING' },
        include: {
            team: {
                include: {
                    section: {
                        include: { department: true }
                    }
                }
            },
            entries: true,
            disputes: true,
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function getHandoverWithDisputes(id: string) {
    return await prisma.handover.findUnique({
        where: { id },
        include: {
            team: true,
            entries: true,
            disputes: {
                orderBy: { createdAt: 'desc' },
            },
        },
    });
}
