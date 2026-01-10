// lib/zoneGriseValidation.ts
// Système de validation Zone Grise
// Scores entre 70-80% nécessitent approbation superviseur

import { format } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type ValidationStatus =
    | 'PENDING'           // En attente de validation
    | 'APPROVED'          // Approuvé par superviseur
    | 'REJECTED'          // Rejeté - recyclage requis
    | 'ESCALATED'         // Escaladé à N+2
    | 'EXPIRED';          // Délai dépassé (24h)

export type EscalationLevel = 'N1' | 'N2' | 'DIRECTION';

export interface ZoneGriseCase {
    id: string;
    agentId: string;
    agentName: string;
    agentMatricule: string;
    moduleId: string;
    moduleCode: string;
    moduleName: string;

    // Scores
    scoreTheorie: number;
    scorePratique: number;
    isZoneGrise: boolean;  // true si pratique entre 70-80%

    // Évaluation originale
    evaluationDate: Date;
    evaluatorId: string;
    evaluatorName: string;

    // Validation
    status: ValidationStatus;
    supervisorId?: string;
    supervisorName?: string;
    validationDate?: Date;
    validationNotes?: string;

    // Escalade
    escalationLevel?: EscalationLevel;
    escalatedAt?: Date;
    escalatedTo?: string;
    escalationReason?: string;

    // Deadline 24h
    deadline: Date;
    isOverdue: boolean;

    companyId: string;
    createdAt: Date;
}

export interface ValidationDecision {
    approved: boolean;
    notes: string;
    conditions?: string[];  // Conditions d'approbation (ex: "Pratique supplémentaire requise")
}

export interface EscalationRequest {
    caseId: string;
    fromLevel: EscalationLevel;
    toLevel: EscalationLevel;
    reason: string;
    urgency: 'NORMAL' | 'URGENT';
}

// ═══════════════════════════════════════════════════════════════════════
// ZONE GRISE RULES
// ═══════════════════════════════════════════════════════════════════════

export const ZONE_GRISE_RULES = {
    // Seuils
    THEORIE_MIN: 70,           // Théorie minimum pour passer
    PRATIQUE_AUTO_PASS: 80,    // Pratique >= 80% = auto-approuvé
    PRATIQUE_ZONE_GRISE_MIN: 70, // Pratique entre 70-80% = zone grise
    PRATIQUE_FAIL: 70,         // Pratique < 70% = échec

    // Délais
    VALIDATION_DEADLINE_HOURS: 24,  // 24h pour valider
    ESCALATION_AFTER_HOURS: 12,     // Escalade auto après 12h sans action

    // Règles d'escalade
    ESCALATION_CHAIN: ['N1', 'N2', 'DIRECTION'] as EscalationLevel[],
};

// ═══════════════════════════════════════════════════════════════════════
// ZONE GRISE DETECTION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Détermine si un score est en zone grise
 */
export function isInZoneGrise(scoreTheorie: number, scorePratique: number): boolean {
    return (
        scoreTheorie >= ZONE_GRISE_RULES.THEORIE_MIN &&
        scorePratique >= ZONE_GRISE_RULES.PRATIQUE_ZONE_GRISE_MIN &&
        scorePratique < ZONE_GRISE_RULES.PRATIQUE_AUTO_PASS
    );
}

/**
 * Crée un cas de zone grise
 */
export function createZoneGriseCase(
    agentId: string,
    agentName: string,
    agentMatricule: string,
    moduleId: string,
    moduleCode: string,
    moduleName: string,
    scoreTheorie: number,
    scorePratique: number,
    evaluatorId: string,
    evaluatorName: string,
    companyId: string
): ZoneGriseCase | null {
    // Vérifier si c'est vraiment une zone grise
    if (!isInZoneGrise(scoreTheorie, scorePratique)) {
        return null;
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + ZONE_GRISE_RULES.VALIDATION_DEADLINE_HOURS * 60 * 60 * 1000);

    return {
        id: `ZG-${agentId}-${moduleCode}-${Date.now()}`,
        agentId,
        agentName,
        agentMatricule,
        moduleId,
        moduleCode,
        moduleName,
        scoreTheorie,
        scorePratique,
        isZoneGrise: true,
        evaluationDate: now,
        evaluatorId,
        evaluatorName,
        status: 'PENDING',
        deadline,
        isOverdue: false,
        companyId,
        createdAt: now,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// VALIDATION WORKFLOW
// ═══════════════════════════════════════════════════════════════════════

/**
 * Valide ou rejette un cas de zone grise
 */
export function processValidation(
    zoneGriseCase: ZoneGriseCase,
    supervisorId: string,
    supervisorName: string,
    decision: ValidationDecision
): ZoneGriseCase {
    const now = new Date();

    return {
        ...zoneGriseCase,
        status: decision.approved ? 'APPROVED' : 'REJECTED',
        supervisorId,
        supervisorName,
        validationDate: now,
        validationNotes: decision.notes,
    };
}

/**
 * Escalade un cas
 */
export function escalateCase(
    zoneGriseCase: ZoneGriseCase,
    request: EscalationRequest
): ZoneGriseCase {
    const now = new Date();

    return {
        ...zoneGriseCase,
        status: 'ESCALATED',
        escalationLevel: request.toLevel,
        escalatedAt: now,
        escalatedTo: request.toLevel,
        escalationReason: request.reason,
    };
}

/**
 * Vérifie si un cas est en retard
 */
export function checkOverdue(zoneGriseCase: ZoneGriseCase): ZoneGriseCase {
    const now = new Date();
    const isOverdue = now > zoneGriseCase.deadline && zoneGriseCase.status === 'PENDING';

    return {
        ...zoneGriseCase,
        isOverdue,
        status: isOverdue ? 'EXPIRED' : zoneGriseCase.status,
    };
}

/**
 * Vérifie si escalade automatique est nécessaire
 */
export function shouldAutoEscalate(zoneGriseCase: ZoneGriseCase): boolean {
    if (zoneGriseCase.status !== 'PENDING') return false;

    const now = new Date();
    const hoursSinceCreation = (now.getTime() - zoneGriseCase.createdAt.getTime()) / (1000 * 60 * 60);

    return hoursSinceCreation >= ZONE_GRISE_RULES.ESCALATION_AFTER_HOURS;
}

// ═══════════════════════════════════════════════════════════════════════
// STATISTICS
// ═══════════════════════════════════════════════════════════════════════

export interface ZoneGriseStats {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    escalated: number;
    expired: number;
    approvalRate: number;
    averageValidationTime: number; // heures
    overdueCount: number;
}

export function calculateStats(cases: ZoneGriseCase[]): ZoneGriseStats {
    const total = cases.length;
    const pending = cases.filter(c => c.status === 'PENDING').length;
    const approved = cases.filter(c => c.status === 'APPROVED').length;
    const rejected = cases.filter(c => c.status === 'REJECTED').length;
    const escalated = cases.filter(c => c.status === 'ESCALATED').length;
    const expired = cases.filter(c => c.status === 'EXPIRED').length;
    const overdueCount = cases.filter(c => c.isOverdue).length;

    const decidedCases = cases.filter(c => c.validationDate);
    const approvalRate = decidedCases.length > 0
        ? (approved / decidedCases.length) * 100
        : 0;

    const validationTimes = decidedCases
        .filter(c => c.validationDate)
        .map(c => (c.validationDate!.getTime() - c.createdAt.getTime()) / (1000 * 60 * 60));

    const averageValidationTime = validationTimes.length > 0
        ? validationTimes.reduce((a, b) => a + b, 0) / validationTimes.length
        : 0;

    return {
        total,
        pending,
        approved,
        rejected,
        escalated,
        expired,
        approvalRate,
        averageValidationTime,
        overdueCount,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// NOTIFICATION HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function generateValidationNotification(zoneGriseCase: ZoneGriseCase): {
    title: string;
    message: string;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH';
    targetRole: string;
} {
    const hoursRemaining = Math.max(0,
        (zoneGriseCase.deadline.getTime() - Date.now()) / (1000 * 60 * 60)
    );

    if (hoursRemaining <= 4) {
        return {
            title: '🚨 URGENT: Validation Zone Grise requise',
            message: `${zoneGriseCase.agentName} - ${zoneGriseCase.moduleCode} (${hoursRemaining.toFixed(0)}h restantes)`,
            urgency: 'HIGH',
            targetRole: 'SUPERVISOR',
        };
    }

    if (hoursRemaining <= 12) {
        return {
            title: '⚠️ Validation Zone Grise en attente',
            message: `${zoneGriseCase.agentName} - Score pratique: ${zoneGriseCase.scorePratique}%`,
            urgency: 'MEDIUM',
            targetRole: 'SUPERVISOR',
        };
    }

    return {
        title: '📋 Nouvelle validation Zone Grise',
        message: `${zoneGriseCase.agentName} - ${zoneGriseCase.moduleCode} - Théorie: ${zoneGriseCase.scoreTheorie}%, Pratique: ${zoneGriseCase.scorePratique}%`,
        urgency: 'LOW',
        targetRole: 'SUPERVISOR',
    };
}

export function getStatusConfig(status: ValidationStatus): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (status) {
        case 'PENDING':
            return { label: 'En attente', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '⏳' };
        case 'APPROVED':
            return { label: 'Approuvé', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: '✅' };
        case 'REJECTED':
            return { label: 'Rejeté', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '❌' };
        case 'ESCALATED':
            return { label: 'Escaladé', color: 'text-purple-400', bgColor: 'bg-purple-500/20', icon: '⬆️' };
        case 'EXPIRED':
            return { label: 'Expiré', color: 'text-slate-400', bgColor: 'bg-slate-500/20', icon: '⏰' };
    }
}
