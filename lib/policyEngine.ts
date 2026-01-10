// lib/policyEngine.ts
// Moteur d'automatisation pour la génération de permis et compétences
// Règles: Score Théorie >= 70% AND Score Pratique >= 80% = COMPETENT + PERMIT

import { differenceInDays, addDays, format } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type CompetencyStatus =
    | 'PENDING'           // En attente d'évaluation
    | 'FAILED'            // Score insuffisant
    | 'PENDING_VALIDATION'// Zone grise (70-80%), nécessite validation N+1
    | 'COMPETENT'         // Compétent, permis généré
    | 'EXPIRED';          // Expiré, renouvellement requis

export type AlertLevel = 'OK' | 'J90' | 'J30' | 'EXPIRED' | 'BLOCKED';

export interface EvaluationResult {
    status: CompetencyStatus;
    permitGenerated: boolean;
    requiresSupervisorValidation: boolean;
    alertLevel: AlertLevel;
    message: string;
    validUntil?: Date;
}

export interface TrainingScore {
    agentId: string;
    moduleId: string;
    moduleCode: string;
    scoreTheorie: number;  // 0-100
    scorePratique: number; // 0-100
    evaluationDate: Date;
    evaluatorId?: string;
    validityMonths: number; // Durée de validité du module
}

export interface PermitRecord {
    id: string;
    agentId: string;
    moduleId: string;
    moduleCode: string;
    status: CompetencyStatus;
    issuedDate: Date;
    expiryDate: Date;
    scores: {
        theorie: number;
        pratique: number;
    };
    qrCodeValid: boolean;
    supervisorValidation?: {
        validatedBy: string;
        validatedAt: Date;
        comment?: string;
    };
}

// ═══════════════════════════════════════════════════════════════════════
// THRESHOLDS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const POLICY_THRESHOLDS = {
    // Score minimums
    THEORIE_MIN: 70,      // Score théorie minimum pour passer
    PRATIQUE_MIN: 80,     // Score pratique minimum pour succès auto
    PRATIQUE_ZONE_GRISE: 70, // Score pratique zone grise (nécessite validation)

    // Alertes d'expiration (jours avant expiration)
    ALERT_J90: 90,        // Alerte jaune - Planification requise
    ALERT_J30: 30,        // Alerte orange - Critique
    ALERT_EXPIRED: 0,     // Alerte rouge - Bloqué

    // Validité par défaut si non spécifié
    DEFAULT_VALIDITY_MONTHS: 12,
};

// ═══════════════════════════════════════════════════════════════════════
// CORE POLICY ENGINE
// ═══════════════════════════════════════════════════════════════════════

/**
 * Évalue les scores d'un agent et détermine son statut de compétence
 * Règle: IF Score_Theorie >= 70% AND Score_Pratique >= 80%
 *        THEN Status = "COMPETENT" AND Permit = "GENERATED"
 */
export function evaluateCompetency(score: TrainingScore): EvaluationResult {
    const { scoreTheorie, scorePratique, evaluationDate, validityMonths } = score;

    // Calcul de la date d'expiration
    const validUntil = addDays(evaluationDate, (validityMonths || POLICY_THRESHOLDS.DEFAULT_VALIDITY_MONTHS) * 30);

    // Cas 1: Échec théorie (< 70%)
    if (scoreTheorie < POLICY_THRESHOLDS.THEORIE_MIN) {
        return {
            status: 'FAILED',
            permitGenerated: false,
            requiresSupervisorValidation: false,
            alertLevel: 'OK',
            message: `Échec théorie: ${scoreTheorie}% < ${POLICY_THRESHOLDS.THEORIE_MIN}% requis`,
        };
    }

    // Cas 2: Échec pratique (< 70%)
    if (scorePratique < POLICY_THRESHOLDS.PRATIQUE_ZONE_GRISE) {
        return {
            status: 'FAILED',
            permitGenerated: false,
            requiresSupervisorValidation: false,
            alertLevel: 'OK',
            message: `Échec pratique: ${scorePratique}% < ${POLICY_THRESHOLDS.PRATIQUE_ZONE_GRISE}% requis`,
        };
    }

    // Cas 3: Zone grise (théorie >= 70% ET pratique entre 70-80%)
    if (scorePratique < POLICY_THRESHOLDS.PRATIQUE_MIN) {
        return {
            status: 'PENDING_VALIDATION',
            permitGenerated: false,
            requiresSupervisorValidation: true,
            alertLevel: 'OK',
            message: `Zone grise: Pratique ${scorePratique}% (70-80%). Validation superviseur requise.`,
            validUntil,
        };
    }

    // Cas 4: Succès complet (théorie >= 70% ET pratique >= 80%)
    return {
        status: 'COMPETENT',
        permitGenerated: true,
        requiresSupervisorValidation: false,
        alertLevel: 'OK',
        message: `Compétent! Théorie: ${scoreTheorie}%, Pratique: ${scorePratique}%`,
        validUntil,
    };
}

/**
 * Calcule le niveau d'alerte basé sur la date d'expiration
 * J-90: Jaune, J-30: Orange, J+1: Rouge/Bloqué
 */
export function calculateAlertLevel(expiryDate: Date, currentDate: Date = new Date()): AlertLevel {
    const daysUntilExpiry = differenceInDays(expiryDate, currentDate);

    if (daysUntilExpiry <= 0) {
        return 'EXPIRED'; // J+1 ou plus = BLOQUÉ
    }
    if (daysUntilExpiry <= POLICY_THRESHOLDS.ALERT_J30) {
        return 'J30'; // Orange - Critique
    }
    if (daysUntilExpiry <= POLICY_THRESHOLDS.ALERT_J90) {
        return 'J90'; // Jaune - Planification
    }
    return 'OK';
}

/**
 * Génère un permis pour un agent après validation
 */
export function generatePermit(
    score: TrainingScore,
    supervisorValidation?: { validatedBy: string; comment?: string }
): PermitRecord | null {
    const evaluation = evaluateCompetency(score);

    // Ne génère pas de permis si échec
    if (evaluation.status === 'FAILED') {
        return null;
    }

    // Zone grise sans validation superviseur
    if (evaluation.status === 'PENDING_VALIDATION' && !supervisorValidation) {
        return null;
    }

    const issuedDate = new Date();
    const expiryDate = evaluation.validUntil || addDays(issuedDate, POLICY_THRESHOLDS.DEFAULT_VALIDITY_MONTHS * 30);

    return {
        id: `PRM-${score.agentId}-${score.moduleCode}-${Date.now()}`,
        agentId: score.agentId,
        moduleId: score.moduleId,
        moduleCode: score.moduleCode,
        status: 'COMPETENT',
        issuedDate,
        expiryDate,
        scores: {
            theorie: score.scoreTheorie,
            pratique: score.scorePratique,
        },
        qrCodeValid: true,
        supervisorValidation: supervisorValidation ? {
            validatedBy: supervisorValidation.validatedBy,
            validatedAt: issuedDate,
            comment: supervisorValidation.comment,
        } : undefined,
    };
}

/**
 * Vérifie si un permis est valide (non expiré)
 */
export function isPermitValid(permit: PermitRecord, currentDate: Date = new Date()): boolean {
    const alertLevel = calculateAlertLevel(permit.expiryDate, currentDate);
    return alertLevel !== 'EXPIRED' && permit.status === 'COMPETENT';
}

/**
 * Vérifie si le QR code d'un permis est scannable
 * Règle: Permis expiré = QR Code INVALIDE
 */
export function isQRCodeValid(permit: PermitRecord, currentDate: Date = new Date()): boolean {
    return isPermitValid(permit, currentDate) && permit.qrCodeValid;
}

// ═══════════════════════════════════════════════════════════════════════
// BATCH PROCESSING
// ═══════════════════════════════════════════════════════════════════════

/**
 * Récupère tous les permis qui nécessitent une action (alertes)
 */
export function getPermitsRequiringAction(permits: PermitRecord[]): {
    j90: PermitRecord[];
    j30: PermitRecord[];
    expired: PermitRecord[];
} {
    const now = new Date();

    return {
        j90: permits.filter(p => calculateAlertLevel(p.expiryDate, now) === 'J90'),
        j30: permits.filter(p => calculateAlertLevel(p.expiryDate, now) === 'J30'),
        expired: permits.filter(p => calculateAlertLevel(p.expiryDate, now) === 'EXPIRED'),
    };
}

/**
 * Génère un rapport d'alertes pour notification
 */
export function generateAlertReport(permits: PermitRecord[]): {
    totalAlerts: number;
    criticalCount: number;
    blockedCount: number;
    alerts: Array<{
        permit: PermitRecord;
        level: AlertLevel;
        daysRemaining: number;
        action: string;
    }>;
} {
    const now = new Date();
    const alerts = permits
        .map(permit => {
            const level = calculateAlertLevel(permit.expiryDate, now);
            const daysRemaining = differenceInDays(permit.expiryDate, now);

            let action = '';
            switch (level) {
                case 'J90':
                    action = 'Planifier recyclage';
                    break;
                case 'J30':
                    action = 'URGENT: Programmer formation';
                    break;
                case 'EXPIRED':
                    action = 'BLOQUÉ: Accès site interdit';
                    break;
                default:
                    action = 'RAS';
            }

            return { permit, level, daysRemaining, action };
        })
        .filter(a => a.level !== 'OK');

    return {
        totalAlerts: alerts.length,
        criticalCount: alerts.filter(a => a.level === 'J30').length,
        blockedCount: alerts.filter(a => a.level === 'EXPIRED').length,
        alerts,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// LIAISON FORMATION-PERMIS
// ═══════════════════════════════════════════════════════════════════════

export const TRAINING_PERMIT_MAPPING: Record<string, {
    permitCode: string;
    permitName: string;
    icon: string;
    criticalForSiteAccess: boolean;
}> = {
    'HSE-IND': {
        permitCode: 'SITE-ACCESS',
        permitName: 'Accès Site',
        icon: '🏗️',
        criticalForSiteAccess: true,
    },
    'HSE-HAU': {
        permitCode: 'WORK-HEIGHT',
        permitName: 'Travail en Hauteur',
        icon: '🧗',
        criticalForSiteAccess: true,
    },
    'HSE-CON': {
        permitCode: 'CONFINED-SPACE',
        permitName: 'Espace Confiné',
        icon: '🕳️',
        criticalForSiteAccess: true,
    },
    'HSE-FIRE': {
        permitCode: 'FIRE-FIGHTING',
        permitName: 'Lutte Incendie',
        icon: '🔥',
        criticalForSiteAccess: false,
    },
    'HSE-FA': {
        permitCode: 'FIRST-AID',
        permitName: 'Premiers Secours',
        icon: '🏥',
        criticalForSiteAccess: false,
    },
    'EQUIP-LV': {
        permitCode: 'LIGHT-VEHICLE',
        permitName: 'Véhicule Léger',
        icon: '🚗',
        criticalForSiteAccess: false,
    },
    'EQUIP-HV': {
        permitCode: 'HEAVY-VEHICLE',
        permitName: 'Véhicule Lourd',
        icon: '🚚',
        criticalForSiteAccess: false,
    },
    'EQUIP-FL': {
        permitCode: 'FORKLIFT',
        permitName: 'Chariot Élévateur',
        icon: '🏗️',
        criticalForSiteAccess: false,
    },
};

/**
 * Obtient le permis associé à un code de formation
 */
export function getPermitForTraining(trainingCode: string) {
    return TRAINING_PERMIT_MAPPING[trainingCode] || null;
}

/**
 * Vérifie si un agent a tous les permis critiques valides pour accès site
 */
export function canAccessSite(agentPermits: PermitRecord[]): {
    canAccess: boolean;
    missingCritical: string[];
    expiredCritical: string[];
} {
    const criticalCodes = Object.entries(TRAINING_PERMIT_MAPPING)
        .filter(([_, v]) => v.criticalForSiteAccess)
        .map(([k, _]) => k);

    const now = new Date();
    const missingCritical: string[] = [];
    const expiredCritical: string[] = [];

    for (const code of criticalCodes) {
        const permit = agentPermits.find(p => p.moduleCode === code);
        if (!permit) {
            missingCritical.push(code);
        } else if (!isPermitValid(permit, now)) {
            expiredCritical.push(code);
        }
    }

    return {
        canAccess: missingCritical.length === 0 && expiredCritical.length === 0,
        missingCritical,
        expiredCritical,
    };
}
