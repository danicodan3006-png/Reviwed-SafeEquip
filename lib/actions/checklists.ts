"use server";

import prisma from '../prisma';

// ═══════════════════════════════════════════════════════════════
// CHECKLIST TEMPLATE ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getChecklistTemplates(activeOnly: boolean = true) {
    return prisma.checklistTemplate.findMany({
        where: activeOnly ? { isActive: true } : {},
        include: {
            items: {
                orderBy: { order: 'asc' }
            },
            _count: {
                select: { submissions: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
}

export async function getChecklistTemplateById(id: string) {
    return prisma.checklistTemplate.findUnique({
        where: { id },
        include: {
            items: {
                orderBy: { order: 'asc' }
            }
        }
    });
}

export async function createChecklistTemplate(data: {
    code: string;
    title: string;
    category: string;
    description?: string;
}) {
    return prisma.checklistTemplate.create({
        data: {
            code: data.code,
            title: data.title,
            category: data.category,
            description: data.description
        }
    });
}

export async function updateChecklistTemplate(id: string, data: {
    title?: string;
    category?: string;
    description?: string;
    isActive?: boolean;
}) {
    return prisma.checklistTemplate.update({
        where: { id },
        data
    });
}

export async function deleteChecklistTemplate(id: string) {
    return prisma.checklistTemplate.delete({
        where: { id }
    });
}

// ═══════════════════════════════════════════════════════════════
// CHECKLIST ITEM ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function addChecklistItem(templateId: string, data: {
    question: string;
    type: string;
    order: number;
    options?: string;
    isRequired?: boolean;
}) {
    return prisma.checklistItem.create({
        data: {
            templateId,
            question: data.question,
            type: data.type,
            order: data.order,
            options: data.options,
            isRequired: data.isRequired ?? true
        }
    });
}

export async function updateChecklistItem(id: string, data: {
    question?: string;
    type?: string;
    order?: number;
    options?: string;
    isRequired?: boolean;
}) {
    return prisma.checklistItem.update({
        where: { id },
        data
    });
}

export async function removeChecklistItem(id: string) {
    return prisma.checklistItem.delete({
        where: { id }
    });
}

// ═══════════════════════════════════════════════════════════════
// CHECKLIST SUBMISSION ACTIONS
// ═══════════════════════════════════════════════════════════════

export async function getChecklistSubmissions(
    companyId?: string,
    filters?: {
        status?: string;
        templateId?: string;
        startDate?: Date;
        endDate?: Date;
    }
) {
    const where: any = {};

    if (companyId) {
        where.companyId = companyId;
    }

    if (filters?.status) {
        where.status = filters.status;
    }

    if (filters?.templateId) {
        where.templateId = filters.templateId;
    }

    if (filters?.startDate || filters?.endDate) {
        where.submittedAt = {};
        if (filters.startDate) {
            where.submittedAt.gte = filters.startDate;
        }
        if (filters.endDate) {
            where.submittedAt.lte = filters.endDate;
        }
    }

    return prisma.checklistSubmission.findMany({
        where,
        include: {
            template: {
                select: {
                    code: true,
                    title: true,
                    category: true
                }
            },
            responses: true
        },
        orderBy: { submittedAt: 'desc' }
    });
}

export async function getChecklistSubmissionById(id: string) {
    return prisma.checklistSubmission.findUnique({
        where: { id },
        include: {
            template: {
                include: {
                    items: {
                        orderBy: { order: 'asc' }
                    }
                }
            },
            responses: true
        }
    });
}

export async function createChecklistSubmission(data: {
    templateId: string;
    submittedBy: string;
    submitterName: string;
    companyId: string;
    location?: string;
    shift?: string;
    notes?: string;
    responses: Array<{
        itemId: string;
        question: string;
        response: string;
        isCompliant?: boolean;
    }>;
}) {
    // Calculate compliance score
    const compliantCount = data.responses.filter(r => r.isCompliant === true).length;
    const booleanItems = data.responses.filter(r => r.isCompliant !== undefined).length;
    const score = booleanItems > 0 ? (compliantCount / booleanItems) * 100 : null;

    return prisma.checklistSubmission.create({
        data: {
            templateId: data.templateId,
            submittedBy: data.submittedBy,
            submitterName: data.submitterName,
            companyId: data.companyId,
            location: data.location,
            shift: data.shift,
            notes: data.notes,
            score,
            responses: {
                create: data.responses.map(r => ({
                    itemId: r.itemId,
                    question: r.question,
                    response: r.response,
                    isCompliant: r.isCompliant
                }))
            }
        },
        include: {
            template: true,
            responses: true
        }
    });
}

export async function approveChecklistSubmission(id: string, approvedBy: string) {
    return prisma.checklistSubmission.update({
        where: { id },
        data: {
            status: 'APPROVED',
            approvedBy,
            approvedAt: new Date()
        }
    });
}

export async function rejectChecklistSubmission(id: string, rejectedBy: string, reason?: string) {
    return prisma.checklistSubmission.update({
        where: { id },
        data: {
            status: 'REJECTED',
            approvedBy: rejectedBy,
            approvedAt: new Date(),
            notes: reason ? (prisma.checklistSubmission.findUnique({ where: { id } }).then(s => s?.notes ? `${s.notes}\n\nRejected: ${reason}` : `Rejected: ${reason}`)) : undefined
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// CHECKLIST STATISTICS
// ═══════════════════════════════════════════════════════════════

export async function getChecklistStats(companyId?: string) {
    const where = companyId ? { companyId } : {};

    const [total, pending, approved, rejected, avgScore] = await Promise.all([
        prisma.checklistSubmission.count({ where }),
        prisma.checklistSubmission.count({ where: { ...where, status: 'PENDING' } }),
        prisma.checklistSubmission.count({ where: { ...where, status: 'APPROVED' } }),
        prisma.checklistSubmission.count({ where: { ...where, status: 'REJECTED' } }),
        prisma.checklistSubmission.aggregate({
            where: { ...where, score: { not: null } },
            _avg: { score: true }
        })
    ]);

    return {
        total,
        pending,
        approved,
        rejected,
        avgScore: avgScore._avg.score ?? 0
    };
}
