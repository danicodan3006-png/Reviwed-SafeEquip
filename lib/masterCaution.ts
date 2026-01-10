// lib/masterCaution.ts
// Système Master Caution
// Alerte critique automatique si score global < 60%

import { format, differenceInDays } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type CautionLevel = 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' | 'CRITICAL';

export type ScoreCategory =
    | 'TRAINING'        // Score compétences/formations
    | 'HSE'             // Score sécurité
    | 'PERFORMANCE'     // Score performance équipe
    | 'COMPLIANCE'      // Score conformité
    | 'ENVIRONMENTAL';  // Score environnemental

export interface ScoreComponent {
    category: ScoreCategory;
    value: number;      // 0-100
    weight: number;     // Pondération (%)
    trend: 'UP' | 'DOWN' | 'STABLE';
    lastUpdate: Date;
}

export interface MasterCautionStatus {
    id: string;
    entityType: 'AGENT' | 'TEAM' | 'DEPARTMENT' | 'COMPANY';
    entityId: string;
    entityName: string;

    // Score global
    globalScore: number;
    cautionLevel: CautionLevel;

    // Détail par catégorie
    components: ScoreComponent[];

    // Alertes actives
    activeAlerts: MasterCautionAlert[];

    // Historique
    previousScore: number;
    scoreTrend: 'IMPROVING' | 'DECLINING' | 'STABLE';

    companyId: string;
    lastCalculated: Date;
}

export interface MasterCautionAlert {
    id: string;
    level: CautionLevel;
    category: ScoreCategory;
    score: number;
    threshold: number;
    message: string;
    recommendation: string;
    createdAt: Date;
    acknowledgedAt?: Date;
    acknowledgedBy?: string;
}

// ═══════════════════════════════════════════════════════════════════════
// THRESHOLDS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const CAUTION_THRESHOLDS = {
    GREEN: 80,      // Score >= 80% = Tout va bien
    YELLOW: 70,     // Score 70-80% = Attention
    ORANGE: 60,     // Score 60-70% = Alerte
    RED: 50,        // Score 50-60% = Critique
    CRITICAL: 50,   // Score < 50% = Master Caution

    // Seuil Master Caution principal
    MASTER_CAUTION_TRIGGER: 60,  // < 60% = MASTER CAUTION activé
};

export const CATEGORY_WEIGHTS: Record<ScoreCategory, {
    weight: number;
    label: string;
    icon: string;
    color: string;
}> = {
    TRAINING: { weight: 25, label: 'Formation', icon: '🎓', color: 'blue' },
    HSE: { weight: 30, label: 'HSE', icon: '🦺', color: 'red' },
    PERFORMANCE: { weight: 20, label: 'Performance', icon: '📊', color: 'emerald' },
    COMPLIANCE: { weight: 15, label: 'Conformité', icon: '✅', color: 'purple' },
    ENVIRONMENTAL: { weight: 10, label: 'Environnement', icon: '🌿', color: 'green' },
};

// ═══════════════════════════════════════════════════════════════════════
// SCORE CALCULATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule le score global pondéré
 */
export function calculateGlobalScore(components: ScoreComponent[]): number {
    if (components.length === 0) return 0;

    let weightedSum = 0;
    let totalWeight = 0;

    for (const component of components) {
        weightedSum += component.value * component.weight;
        totalWeight += component.weight;
    }

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

/**
 * Détermine le niveau de caution
 */
export function getCautionLevel(score: number): CautionLevel {
    if (score >= CAUTION_THRESHOLDS.GREEN) return 'GREEN';
    if (score >= CAUTION_THRESHOLDS.YELLOW) return 'YELLOW';
    if (score >= CAUTION_THRESHOLDS.ORANGE) return 'ORANGE';
    if (score >= CAUTION_THRESHOLDS.RED) return 'RED';
    return 'CRITICAL';
}

/**
 * Vérifie si Master Caution est déclenché
 */
export function isMasterCautionTriggered(score: number): boolean {
    return score < CAUTION_THRESHOLDS.MASTER_CAUTION_TRIGGER;
}

/**
 * Génère les alertes pour un statut
 */
export function generateAlerts(
    components: ScoreComponent[],
    globalScore: number
): MasterCautionAlert[] {
    const alerts: MasterCautionAlert[] = [];
    const now = new Date();

    // Alerte Master Caution globale
    if (isMasterCautionTriggered(globalScore)) {
        alerts.push({
            id: `MC-GLOBAL-${Date.now()}`,
            level: 'CRITICAL',
            category: 'HSE', // Default to HSE for global alerts
            score: globalScore,
            threshold: CAUTION_THRESHOLDS.MASTER_CAUTION_TRIGGER,
            message: `🚨 MASTER CAUTION: Score global ${globalScore.toFixed(0)}% < 60%`,
            recommendation: 'INTERVENTION IMMÉDIATE REQUISE - Réunion de crise obligatoire',
            createdAt: now,
        });
    }

    // Alertes par catégorie
    for (const component of components) {
        const level = getCautionLevel(component.value);

        if (level === 'CRITICAL' || level === 'RED') {
            const categoryConfig = CATEGORY_WEIGHTS[component.category];
            alerts.push({
                id: `MC-${component.category}-${Date.now()}`,
                level,
                category: component.category,
                score: component.value,
                threshold: level === 'CRITICAL' ? CAUTION_THRESHOLDS.CRITICAL : CAUTION_THRESHOLDS.RED,
                message: `${categoryConfig.icon} ${categoryConfig.label}: Score critique ${component.value.toFixed(0)}%`,
                recommendation: getRecommendation(component.category, component.value),
                createdAt: now,
            });
        }
    }

    return alerts;
}

/**
 * Génère une recommandation basée sur la catégorie
 */
function getRecommendation(category: ScoreCategory, score: number): string {
    switch (category) {
        case 'TRAINING':
            return score < 50
                ? 'STOP - Recyclage immédiat de tous les agents concernés'
                : 'Planifier sessions de rattrapage urgentes';
        case 'HSE':
            return score < 50
                ? 'ARRÊT DES OPÉRATIONS recommandé - Audit sécurité requis'
                : 'Renforcer les contrôles sécurité, toolbox talks obligatoires';
        case 'PERFORMANCE':
            return 'Analyser les blocages opérationnels, ajuster les ressources';
        case 'COMPLIANCE':
            return 'Audit conformité urgent, correction des non-conformités';
        case 'ENVIRONMENTAL':
            return 'Vérifier les rejets et émissions, action corrective environnementale';
        default:
            return 'Action corrective requise';
    }
}

// ═══════════════════════════════════════════════════════════════════════
// STATUS MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée un statut Master Caution pour une entité
 */
export function createMasterCautionStatus(
    entityType: MasterCautionStatus['entityType'],
    entityId: string,
    entityName: string,
    components: ScoreComponent[],
    previousScore: number,
    companyId: string
): MasterCautionStatus {
    const globalScore = calculateGlobalScore(components);
    const cautionLevel = getCautionLevel(globalScore);
    const activeAlerts = generateAlerts(components, globalScore);

    // Déterminer la tendance
    let scoreTrend: MasterCautionStatus['scoreTrend'] = 'STABLE';
    const diff = globalScore - previousScore;
    if (diff >= 5) scoreTrend = 'IMPROVING';
    else if (diff <= -5) scoreTrend = 'DECLINING';

    return {
        id: `MCS-${entityType}-${entityId}`,
        entityType,
        entityId,
        entityName,
        globalScore,
        cautionLevel,
        components,
        activeAlerts,
        previousScore,
        scoreTrend,
        companyId,
        lastCalculated: new Date(),
    };
}

// ═══════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getCautionLevelConfig(level: CautionLevel): {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    icon: string;
    pulse: boolean;
} {
    switch (level) {
        case 'GREEN':
            return { label: 'Nominal', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', borderColor: 'border-emerald-500', icon: '✅', pulse: false };
        case 'YELLOW':
            return { label: 'Attention', color: 'text-amber-400', bgColor: 'bg-amber-500/20', borderColor: 'border-amber-500', icon: '⚠️', pulse: false };
        case 'ORANGE':
            return { label: 'Alerte', color: 'text-orange-400', bgColor: 'bg-orange-500/20', borderColor: 'border-orange-500', icon: '🟠', pulse: true };
        case 'RED':
            return { label: 'Critique', color: 'text-red-400', bgColor: 'bg-red-500/20', borderColor: 'border-red-500', icon: '🔴', pulse: true };
        case 'CRITICAL':
            return { label: 'MASTER CAUTION', color: 'text-red-500', bgColor: 'bg-red-600/30', borderColor: 'border-red-600', icon: '🚨', pulse: true };
    }
}

/**
 * Génère le message d'alerte sonore/visuelle
 */
export function getMasterCautionMessage(status: MasterCautionStatus): string | null {
    if (!isMasterCautionTriggered(status.globalScore)) return null;

    return `🚨 MASTER CAUTION ACTIVÉ
${status.entityType}: ${status.entityName}
Score Global: ${status.globalScore.toFixed(0)}%
Niveau: ${getCautionLevelConfig(status.cautionLevel).label}
Action: INTERVENTION IMMÉDIATE REQUISE`;
}
