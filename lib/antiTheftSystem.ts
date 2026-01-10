// lib/antiTheftSystem.ts
// Système Anti-Fraude pour détection d'anomalies sur consommables
// Règle: Record & Alert (Ne JAMAIS bloquer)

import { format } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type ConsumableType =
    | 'FUEL'           // Carburant
    | 'OIL'            // Huile
    | 'TYRES'          // Pneus
    | 'SPARE_PARTS'    // Pièces détachées
    | 'PPE'            // Équipements de protection
    | 'CHEMICALS';     // Produits chimiques

export type AnomalyFlag = 'NORMAL' | 'SUSPICIOUS_HIGH' | 'SUSPICIOUS_LOW' | 'CRITICAL';

export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ConsumableEntry {
    id: string;
    type: ConsumableType;
    value: number;
    unit: string;
    timestamp: Date;
    shiftId: string;
    equipmentId: string;
    operatorId: string;
    sectorId: string;
    companyId: string;
    notes?: string;
    // Anti-theft flags
    anomalyFlag: AnomalyFlag;
    flaggedAt?: Date;
    flagReason?: string;
    reviewedBy?: string;
    reviewedAt?: Date;
    reviewNotes?: string;
}

export interface ThresholdConfig {
    type: ConsumableType;
    standardValue: number;
    unit: string;
    tolerancePercent: number; // +20% par défaut
    criticalPercent: number;  // +50% = critique
    description: string;
}

export interface AnomalyAlert {
    id: string;
    entry: ConsumableEntry;
    flag: AnomalyFlag;
    deviation: number; // % au-dessus du standard
    notifyRoles: string[];
    priority: NotificationPriority;
    message: string;
    createdAt: Date;
    acknowledged: boolean;
    acknowledgedBy?: string;
    acknowledgedAt?: Date;
}

// ═══════════════════════════════════════════════════════════════════════
// THRESHOLDS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const CONSUMABLE_THRESHOLDS: ThresholdConfig[] = [
    {
        type: 'FUEL',
        standardValue: 500,
        unit: 'L',
        tolerancePercent: 20,
        criticalPercent: 50,
        description: 'Carburant par shift (CAT 777)',
    },
    {
        type: 'OIL',
        standardValue: 50,
        unit: 'L',
        tolerancePercent: 25,
        criticalPercent: 60,
        description: 'Huile moteur par 500h',
    },
    {
        type: 'TYRES',
        standardValue: 1,
        unit: 'unité',
        tolerancePercent: 100, // 2 pneus = suspect
        criticalPercent: 200,  // 3+ pneus = critique
        description: 'Pneus par mois',
    },
    {
        type: 'SPARE_PARTS',
        standardValue: 5000,
        unit: 'USD',
        tolerancePercent: 30,
        criticalPercent: 75,
        description: 'Budget pièces par shift',
    },
    {
        type: 'PPE',
        standardValue: 200,
        unit: 'USD',
        tolerancePercent: 50,
        criticalPercent: 100,
        description: 'EPI par employé/mois',
    },
    {
        type: 'CHEMICALS',
        standardValue: 100,
        unit: 'L',
        tolerancePercent: 25,
        criticalPercent: 60,
        description: 'Produits chimiques par shift',
    },
];

// Rôles à notifier selon le niveau d'alerte
const NOTIFICATION_ROLES: Record<AnomalyFlag, string[]> = {
    NORMAL: [],
    SUSPICIOUS_HIGH: ['SECURITY', 'MANAGER', 'HSE'],
    SUSPICIOUS_LOW: ['MANAGER'],
    CRITICAL: ['SECURITY', 'MANAGER', 'HSE', 'DIRECTOR', 'ADMIN'],
};

// ═══════════════════════════════════════════════════════════════════════
// CORE ANTI-THEFT ENGINE
// ═══════════════════════════════════════════════════════════════════════

/**
 * Obtient la configuration de seuil pour un type de consommable
 */
export function getThresholdConfig(type: ConsumableType): ThresholdConfig | null {
    return CONSUMABLE_THRESHOLDS.find(t => t.type === type) || null;
}

/**
 * Analyse une valeur et détermine le niveau d'anomalie
 * Règle: Ne JAMAIS bloquer, toujours enregistrer
 */
export function analyzeValue(
    type: ConsumableType,
    value: number,
    customStandard?: number
): { flag: AnomalyFlag; deviation: number; reason: string } {
    const config = getThresholdConfig(type);
    if (!config) {
        return { flag: 'NORMAL', deviation: 0, reason: 'Type non configuré' };
    }

    const standard = customStandard || config.standardValue;
    const deviation = ((value - standard) / standard) * 100;

    // Valeur en dessous du minimum (potentiel sous-reportage)
    if (value < standard * 0.3) {
        return {
            flag: 'SUSPICIOUS_LOW',
            deviation: -Math.abs(deviation),
            reason: `Valeur anormalement basse: ${value}${config.unit} (standard: ${standard}${config.unit})`,
        };
    }

    // Valeur critique (> standard + criticalPercent)
    if (deviation >= config.criticalPercent) {
        return {
            flag: 'CRITICAL',
            deviation,
            reason: `⚠️ CRITIQUE: Déviation de +${deviation.toFixed(1)}% (seuil critique: +${config.criticalPercent}%)`,
        };
    }

    // Valeur suspecte (> standard + tolerancePercent)
    if (deviation >= config.tolerancePercent) {
        return {
            flag: 'SUSPICIOUS_HIGH',
            deviation,
            reason: `Déviation de +${deviation.toFixed(1)}% au-dessus du standard (tolérance: +${config.tolerancePercent}%)`,
        };
    }

    return { flag: 'NORMAL', deviation, reason: 'Valeur dans les normes' };
}

/**
 * Traite une entrée de consommable selon la règle Record & Alert
 * 1. ENREGISTRER: Valeur sauvée telle quelle (Preuve)
 * 2. FLAGGER: Tag "SUSPICIOUS_HIGH" appliqué
 * 3. ALERTER: Notification immédiate → Sécurité + Manager
 */
export function processEntry(
    type: ConsumableType,
    value: number,
    metadata: {
        shiftId: string;
        equipmentId: string;
        operatorId: string;
        sectorId: string;
        companyId: string;
        notes?: string;
    },
    customStandard?: number
): { entry: ConsumableEntry; alert: AnomalyAlert | null } {
    const config = getThresholdConfig(type);
    const analysis = analyzeValue(type, value, customStandard);
    const now = new Date();

    // 1. ENREGISTRER - Créer l'entrée avec toutes les données (Preuve)
    const entry: ConsumableEntry = {
        id: `CE-${type}-${Date.now()}`,
        type,
        value,
        unit: config?.unit || 'unité',
        timestamp: now,
        ...metadata,
        anomalyFlag: analysis.flag,
        flaggedAt: analysis.flag !== 'NORMAL' ? now : undefined,
        flagReason: analysis.flag !== 'NORMAL' ? analysis.reason : undefined,
    };

    // 2 & 3. FLAGGER & ALERTER - Si anomalie détectée
    let alert: AnomalyAlert | null = null;

    if (analysis.flag !== 'NORMAL') {
        const priority = getPriority(analysis.flag);

        alert = {
            id: `ALERT-${entry.id}`,
            entry,
            flag: analysis.flag,
            deviation: analysis.deviation,
            notifyRoles: NOTIFICATION_ROLES[analysis.flag],
            priority,
            message: generateAlertMessage(entry, analysis),
            createdAt: now,
            acknowledged: false,
        };
    }

    return { entry, alert };
}

/**
 * Détermine la priorité de notification
 */
function getPriority(flag: AnomalyFlag): NotificationPriority {
    switch (flag) {
        case 'CRITICAL': return 'CRITICAL';
        case 'SUSPICIOUS_HIGH': return 'HIGH';
        case 'SUSPICIOUS_LOW': return 'MEDIUM';
        default: return 'LOW';
    }
}

/**
 * Génère le message d'alerte
 */
function generateAlertMessage(
    entry: ConsumableEntry,
    analysis: { flag: AnomalyFlag; deviation: number; reason: string }
): string {
    const config = getThresholdConfig(entry.type);
    const timestamp = format(entry.timestamp, 'dd/MM/yyyy HH:mm');

    const flagEmoji = analysis.flag === 'CRITICAL' ? '🚨' :
        analysis.flag === 'SUSPICIOUS_HIGH' ? '⚠️' : '📋';

    return `${flagEmoji} ALERTE ${analysis.flag}
Type: ${entry.type} (${config?.description || ''})
Valeur: ${entry.value} ${entry.unit} (Standard: ${config?.standardValue} ${entry.unit})
Déviation: ${analysis.deviation > 0 ? '+' : ''}${analysis.deviation.toFixed(1)}%
Équipement: ${entry.equipmentId}
Opérateur: ${entry.operatorId}
Secteur: ${entry.sectorId}
Shift: ${entry.shiftId}
Date: ${timestamp}

Raison: ${analysis.reason}`;
}

// ═══════════════════════════════════════════════════════════════════════
// BATCH ANALYSIS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Analyse les tendances sur une période pour un équipement
 */
export function analyzeTrend(
    entries: ConsumableEntry[],
    type: ConsumableType,
    days: number = 30
): {
    averageValue: number;
    trend: 'INCREASING' | 'STABLE' | 'DECREASING';
    anomalyRate: number;
    suspiciousEntries: ConsumableEntry[];
} {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const filtered = entries
        .filter(e => e.type === type && e.timestamp >= cutoff)
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    if (filtered.length === 0) {
        return { averageValue: 0, trend: 'STABLE', anomalyRate: 0, suspiciousEntries: [] };
    }

    const averageValue = filtered.reduce((sum, e) => sum + e.value, 0) / filtered.length;

    // Calcul de tendance (comparaison première et dernière moitié)
    const mid = Math.floor(filtered.length / 2);
    const firstHalf = filtered.slice(0, mid);
    const secondHalf = filtered.slice(mid);

    const avgFirst = firstHalf.reduce((sum, e) => sum + e.value, 0) / (firstHalf.length || 1);
    const avgSecond = secondHalf.reduce((sum, e) => sum + e.value, 0) / (secondHalf.length || 1);

    let trend: 'INCREASING' | 'STABLE' | 'DECREASING' = 'STABLE';
    if (avgSecond > avgFirst * 1.1) trend = 'INCREASING';
    else if (avgSecond < avgFirst * 0.9) trend = 'DECREASING';

    const suspiciousEntries = filtered.filter(e => e.anomalyFlag !== 'NORMAL');
    const anomalyRate = (suspiciousEntries.length / filtered.length) * 100;

    return { averageValue, trend, anomalyRate, suspiciousEntries };
}

/**
 * Génère un rapport anti-fraude pour un secteur/équipe
 */
export function generateAntiTheftReport(
    entries: ConsumableEntry[],
    alerts: AnomalyAlert[],
    companyId: string
): {
    totalEntries: number;
    flaggedEntries: number;
    criticalCount: number;
    unacknowledgedAlerts: number;
    estimatedLoss: number;
    topOffenders: Array<{ operatorId: string; flagCount: number }>;
    hotspots: Array<{ sectorId: string; flagCount: number }>;
} {
    const companyEntries = entries.filter(e => e.companyId === companyId);
    const companyAlerts = alerts.filter(a => a.entry.companyId === companyId);

    const flaggedEntries = companyEntries.filter(e => e.anomalyFlag !== 'NORMAL');
    const criticalCount = flaggedEntries.filter(e => e.anomalyFlag === 'CRITICAL').length;
    const unacknowledgedAlerts = companyAlerts.filter(a => !a.acknowledged).length;

    // Estimation des pertes (simplifié)
    const estimatedLoss = flaggedEntries.reduce((sum, e) => {
        const config = getThresholdConfig(e.type);
        if (!config) return sum;
        const excess = e.value - config.standardValue;
        // Estimation grossière: carburant = $1.5/L, etc.
        const unitCost = e.type === 'FUEL' ? 1.5 : e.type === 'OIL' ? 3 : 10;
        return sum + (excess > 0 ? excess * unitCost : 0);
    }, 0);

    // Top offenders (opérateurs avec le plus de flags)
    const operatorFlags: Record<string, number> = {};
    flaggedEntries.forEach(e => {
        operatorFlags[e.operatorId] = (operatorFlags[e.operatorId] || 0) + 1;
    });
    const topOffenders = Object.entries(operatorFlags)
        .map(([operatorId, flagCount]) => ({ operatorId, flagCount }))
        .sort((a, b) => b.flagCount - a.flagCount)
        .slice(0, 5);

    // Hotspots (secteurs avec le plus de flags)
    const sectorFlags: Record<string, number> = {};
    flaggedEntries.forEach(e => {
        sectorFlags[e.sectorId] = (sectorFlags[e.sectorId] || 0) + 1;
    });
    const hotspots = Object.entries(sectorFlags)
        .map(([sectorId, flagCount]) => ({ sectorId, flagCount }))
        .sort((a, b) => b.flagCount - a.flagCount)
        .slice(0, 5);

    return {
        totalEntries: companyEntries.length,
        flaggedEntries: flaggedEntries.length,
        criticalCount,
        unacknowledgedAlerts,
        estimatedLoss,
        topOffenders,
        hotspots,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TICKER IMPACT
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule l'impact financier pour le ticker
 */
export function calculateTickerImpact(entry: ConsumableEntry): {
    amount: number;
    category: string;
    isLoss: boolean;
    description: string;
} | null {
    if (entry.anomalyFlag === 'NORMAL') return null;

    const config = getThresholdConfig(entry.type);
    if (!config) return null;

    const excess = entry.value - config.standardValue;
    if (excess <= 0) return null;

    // Coût estimé par unité
    const unitCosts: Record<ConsumableType, number> = {
        FUEL: 1.5,
        OIL: 3,
        TYRES: 2500,
        SPARE_PARTS: 1,
        PPE: 1,
        CHEMICALS: 5,
    };

    const amount = excess * (unitCosts[entry.type] || 1);

    return {
        amount,
        category: 'Suspicious Consumption',
        isLoss: true,
        description: `${entry.type}: +${excess.toFixed(0)}${entry.unit} (Secteur ${entry.sectorId})`,
    };
}
