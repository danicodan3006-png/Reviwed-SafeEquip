"use server";

import { prisma } from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════

export type VMEEquipmentType = 'TRUCK' | 'LOADER' | 'EXCAVATOR' | 'GRADER' | 'BUS' | 'UTILITY' | 'FORKLIFT' | 'CRANE';
export type InspectionResult = 'PASSED' | 'FAILED' | 'CONDITIONAL';
export type InspectionStatus = 'VALID' | 'PENDING' | 'DUE_SOON' | 'OVERDUE';

export interface VMEEquipmentWithInspections {
    id: string;
    plateNumber: string;
    type: string;
    brand: string;
    model: string;
    yearOfManufacture: number | null;
    department: string;
    currentDriver: string | null;
    status: string;
    lastInspectionDate: Date | null;
    nextInspectionDue: Date;
    inspectionStatus: string;
    companyId: string;
    inspections: VMEInspectionData[];
    daysUntilDue: number;
    alertLevel: 'NONE' | 'J90' | 'J30' | 'OVERDUE';
}

export interface VMEInspectionData {
    id: string;
    equipmentId: string;
    inspectionDate: Date;
    expiryDate: Date;
    inspector: string;
    inspectorOrg: string | null;
    result: string;
    score: number | null;
    findings: string | null;
    certificateNumber: string | null;
    correctiveActions: string | null;
    correctiveDeadline: Date | null;
    correctionVerified: boolean;
}

// ═══════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════

/**
 * Calculate days until inspection is due
 * Negative values = overdue
 */
function calculateDaysUntilDue(nextInspectionDue: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(nextInspectionDue);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Determine alert level based on days until due
 * Following SafeEquip doctrine: J-90 (Yellow), J-30 (Orange), J+1 (Red)
 */
function getAlertLevel(daysUntilDue: number): 'NONE' | 'J90' | 'J30' | 'OVERDUE' {
    if (daysUntilDue < 0) return 'OVERDUE';
    if (daysUntilDue <= 30) return 'J30';
    if (daysUntilDue <= 90) return 'J90';
    return 'NONE';
}

/**
 * Update inspection status based on days until due
 */
function getInspectionStatus(daysUntilDue: number): InspectionStatus {
    if (daysUntilDue < 0) return 'OVERDUE';
    if (daysUntilDue <= 30) return 'DUE_SOON';
    if (daysUntilDue <= 90) return 'PENDING';
    return 'VALID';
}

// ═══════════════════════════════════════════════════════════════
// GET EQUIPMENT
// ═══════════════════════════════════════════════════════════════

/**
 * Get all VME equipment for a company with computed alert levels
 */
export async function getVMEEquipment(companyId?: string | null): Promise<VMEEquipmentWithInspections[]> {
    try {
        const equipment = await prisma.vMEEquipment.findMany({
            where: companyId ? { companyId } : undefined,
            include: {
                inspections: {
                    orderBy: { inspectionDate: 'desc' },
                    take: 5 // Last 5 inspections
                }
            },
            orderBy: [
                { nextInspectionDue: 'asc' }
            ]
        });

        return equipment.map(eq => {
            const daysUntilDue = calculateDaysUntilDue(eq.nextInspectionDue);
            return {
                ...eq,
                daysUntilDue,
                alertLevel: getAlertLevel(daysUntilDue),
                inspections: eq.inspections.map(ins => ({
                    id: ins.id,
                    equipmentId: ins.equipmentId,
                    inspectionDate: ins.inspectionDate,
                    expiryDate: ins.expiryDate,
                    inspector: ins.inspector,
                    inspectorOrg: ins.inspectorOrg,
                    result: ins.result,
                    score: ins.score,
                    findings: ins.findings,
                    certificateNumber: ins.certificateNumber,
                    correctiveActions: ins.correctiveActions,
                    correctiveDeadline: ins.correctiveDeadline,
                    correctionVerified: ins.correctionVerified,
                }))
            };
        });
    } catch (error) {
        console.error('Error fetching VME equipment:', error);
        return [];
    }
}

/**
 * Get a single equipment by ID with full inspection history
 */
export async function getVMEEquipmentById(id: string): Promise<VMEEquipmentWithInspections | null> {
    try {
        const equipment = await prisma.vMEEquipment.findUnique({
            where: { id },
            include: {
                inspections: {
                    orderBy: { inspectionDate: 'desc' }
                }
            }
        });

        if (!equipment) return null;

        const daysUntilDue = calculateDaysUntilDue(equipment.nextInspectionDue);
        return {
            ...equipment,
            daysUntilDue,
            alertLevel: getAlertLevel(daysUntilDue),
            inspections: equipment.inspections.map(ins => ({
                id: ins.id,
                equipmentId: ins.equipmentId,
                inspectionDate: ins.inspectionDate,
                expiryDate: ins.expiryDate,
                inspector: ins.inspector,
                inspectorOrg: ins.inspectorOrg,
                result: ins.result,
                score: ins.score,
                findings: ins.findings,
                certificateNumber: ins.certificateNumber,
                correctiveActions: ins.correctiveActions,
                correctiveDeadline: ins.correctiveDeadline,
                correctionVerified: ins.correctionVerified,
            }))
        };
    } catch (error) {
        console.error('Error fetching equipment by ID:', error);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════
// CREATE / UPDATE EQUIPMENT
// ═══════════════════════════════════════════════════════════════

export interface CreateVMEEquipmentInput {
    plateNumber: string;
    type: string;
    brand: string;
    model: string;
    yearOfManufacture?: number;
    department: string;
    currentDriver?: string;
    nextInspectionDue: Date;
    companyId: string;
}

/**
 * Create a new VME equipment entry
 */
export async function createVMEEquipment(data: CreateVMEEquipmentInput) {
    try {
        const daysUntilDue = calculateDaysUntilDue(data.nextInspectionDue);
        const inspectionStatus = getInspectionStatus(daysUntilDue);

        const equipment = await prisma.vMEEquipment.create({
            data: {
                plateNumber: data.plateNumber.toUpperCase(),
                type: data.type,
                brand: data.brand,
                model: data.model,
                yearOfManufacture: data.yearOfManufacture,
                department: data.department,
                currentDriver: data.currentDriver,
                nextInspectionDue: data.nextInspectionDue,
                inspectionStatus,
                companyId: data.companyId,
            }
        });

        return { success: true, equipment };
    } catch (error: any) {
        console.error('Error creating VME equipment:', error);
        if (error.code === 'P2002') {
            return { success: false, error: 'Un équipement avec cette plaque existe déjà' };
        }
        return { success: false, error: 'Erreur lors de la création' };
    }
}

/**
 * Update an existing equipment
 */
export async function updateVMEEquipment(id: string, data: Partial<CreateVMEEquipmentInput>) {
    try {
        let updateData: any = { ...data };

        // Recalculate status if due date changes
        if (data.nextInspectionDue) {
            const daysUntilDue = calculateDaysUntilDue(data.nextInspectionDue);
            updateData.inspectionStatus = getInspectionStatus(daysUntilDue);
        }

        const equipment = await prisma.vMEEquipment.update({
            where: { id },
            data: updateData
        });

        return { success: true, equipment };
    } catch (error) {
        console.error('Error updating VME equipment:', error);
        return { success: false, error: 'Erreur lors de la mise à jour' };
    }
}

/**
 * Update equipment status (ACTIVE, SUSPENDED, DECOMMISSIONED)
 */
export async function updateEquipmentStatus(id: string, status: string) {
    try {
        const equipment = await prisma.vMEEquipment.update({
            where: { id },
            data: { status }
        });
        return { success: true, equipment };
    } catch (error) {
        console.error('Error updating equipment status:', error);
        return { success: false, error: 'Erreur lors de la mise à jour du statut' };
    }
}

// ═══════════════════════════════════════════════════════════════
// INSPECTIONS
// ═══════════════════════════════════════════════════════════════

export interface CreateInspectionInput {
    equipmentId: string;
    inspectionDate: Date;
    inspector: string;
    inspectorOrg?: string;
    result: InspectionResult;
    score?: number;
    findings?: string;
    certificateNumber?: string;
    correctiveActions?: string;
    correctiveDeadline?: Date;
}

/**
 * Record a new inspection for an equipment
 * Automatically updates the equipment's inspection dates and status
 */
export async function createVMEInspection(data: CreateInspectionInput) {
    try {
        // Calculate expiry date (1 year from inspection)
        const expiryDate = new Date(data.inspectionDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);

        // Create inspection record
        const inspection = await prisma.vMEInspection.create({
            data: {
                equipmentId: data.equipmentId,
                inspectionDate: data.inspectionDate,
                expiryDate,
                inspector: data.inspector,
                inspectorOrg: data.inspectorOrg,
                result: data.result,
                score: data.score,
                findings: data.findings,
                certificateNumber: data.certificateNumber,
                correctiveActions: data.correctiveActions,
                correctiveDeadline: data.correctiveDeadline,
            }
        });

        // Update equipment with new inspection data
        if (data.result === 'PASSED') {
            const daysUntilDue = calculateDaysUntilDue(expiryDate);
            await prisma.vMEEquipment.update({
                where: { id: data.equipmentId },
                data: {
                    lastInspectionDate: data.inspectionDate,
                    nextInspectionDue: expiryDate,
                    inspectionStatus: getInspectionStatus(daysUntilDue),
                    status: 'ACTIVE' // Reactivate if it was suspended
                }
            });
        } else if (data.result === 'FAILED') {
            // Suspend equipment if inspection failed
            await prisma.vMEEquipment.update({
                where: { id: data.equipmentId },
                data: {
                    lastInspectionDate: data.inspectionDate,
                    inspectionStatus: 'OVERDUE',
                    status: 'SUSPENDED'
                }
            });
        } else {
            // CONDITIONAL - keep active but needs follow-up
            await prisma.vMEEquipment.update({
                where: { id: data.equipmentId },
                data: {
                    lastInspectionDate: data.inspectionDate,
                    inspectionStatus: 'DUE_SOON'
                }
            });
        }

        return { success: true, inspection };
    } catch (error) {
        console.error('Error creating inspection:', error);
        return { success: false, error: 'Erreur lors de l\'enregistrement de l\'inspection' };
    }
}

/**
 * Get inspection history for an equipment
 */
export async function getVMEInspections(equipmentId: string) {
    try {
        const inspections = await prisma.vMEInspection.findMany({
            where: { equipmentId },
            orderBy: { inspectionDate: 'desc' }
        });
        return inspections;
    } catch (error) {
        console.error('Error fetching inspections:', error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════
// ALERTS & STATISTICS
// ═══════════════════════════════════════════════════════════════

export interface InspectionAlert {
    id: string;
    equipment: {
        id: string;
        plateNumber: string;
        type: string;
        brand: string;
        model: string;
        department: string;
    };
    daysUntilDue: number;
    alertLevel: 'J90' | 'J30' | 'OVERDUE';
    nextInspectionDue: Date;
    message: string;
}

/**
 * Get all inspection alerts (J-90, J-30, Overdue)
 */
export async function getInspectionAlerts(companyId?: string | null): Promise<InspectionAlert[]> {
    try {
        const today = new Date();
        const ninetyDaysFromNow = new Date();
        ninetyDaysFromNow.setDate(today.getDate() + 90);

        const equipment = await prisma.vMEEquipment.findMany({
            where: {
                ...(companyId ? { companyId } : {}),
                status: { not: 'DECOMMISSIONED' },
                nextInspectionDue: {
                    lte: ninetyDaysFromNow
                }
            },
            orderBy: { nextInspectionDue: 'asc' }
        });

        const alerts = equipment.map(eq => {
            const daysUntilDue = calculateDaysUntilDue(eq.nextInspectionDue);
            const alertLevel = getAlertLevel(daysUntilDue);

            // Skip items with 'NONE' alertLevel - though DB query should already filter these
            if (alertLevel === 'NONE') return null;

            let message = '';
            if (alertLevel === 'OVERDUE') {
                message = `⛔ ACCÈS BLOQUÉ - Inspection expirée depuis ${Math.abs(daysUntilDue)} jour(s)`;
            } else if (alertLevel === 'J30') {
                message = `🟠 CRITIQUE - Inspection due dans ${daysUntilDue} jour(s)`;
            } else {
                message = `🟡 Planification requise - Inspection due dans ${daysUntilDue} jour(s)`;
            }

            return {
                id: eq.id,
                equipment: {
                    id: eq.id,
                    plateNumber: eq.plateNumber,
                    type: eq.type,
                    brand: eq.brand,
                    model: eq.model,
                    department: eq.department,
                },
                daysUntilDue,
                alertLevel,
                nextInspectionDue: eq.nextInspectionDue,
                message
            };
        }).filter((a): a is InspectionAlert => a !== null);

        return alerts;
    } catch (error) {
        console.error('Error fetching inspection alerts:', error);
        return [];
    }
}

/**
 * Get inspection statistics summary
 */
export async function getInspectionStats(companyId?: string | null) {
    try {
        const equipment = await prisma.vMEEquipment.findMany({
            where: {
                ...(companyId ? { companyId } : {}),
                status: { not: 'DECOMMISSIONED' }
            }
        });

        const stats = {
            total: equipment.length,
            valid: 0,
            dueSoon: 0, // J-30
            pending: 0, // J-90
            overdue: 0,
            suspended: 0,
            complianceRate: 0
        };

        equipment.forEach(eq => {
            const daysUntilDue = calculateDaysUntilDue(eq.nextInspectionDue);
            const alertLevel = getAlertLevel(daysUntilDue);

            if (eq.status === 'SUSPENDED') {
                stats.suspended++;
            } else if (alertLevel === 'OVERDUE') {
                stats.overdue++;
            } else if (alertLevel === 'J30') {
                stats.dueSoon++;
            } else if (alertLevel === 'J90') {
                stats.pending++;
            } else {
                stats.valid++;
            }
        });

        stats.complianceRate = stats.total > 0
            ? Math.round(((stats.valid + stats.pending) / stats.total) * 100)
            : 100;

        return stats;
    } catch (error) {
        console.error('Error fetching inspection stats:', error);
        return {
            total: 0,
            valid: 0,
            dueSoon: 0,
            pending: 0,
            overdue: 0,
            suspended: 0,
            complianceRate: 100
        };
    }
}
