// lib/budgetDriftAlert.ts
// Système de détection de dérive budgétaire Training
// Alertes automatiques quand budget formation dépasse les seuils

import { differenceInDays, format, startOfMonth, endOfMonth, startOfQuarter, endOfQuarter } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type BudgetCategory =
    | 'TRAINING_INTERNAL'     // Formations internes
    | 'TRAINING_EXTERNAL'     // Formations externes
    | 'CERTIFICATIONS'        // Certifications
    | 'TRAINERS_SALARY'       // Salaires formateurs
    | 'MATERIALS'             // Matériel pédagogique
    | 'TRAVEL'                // Déplacements
    | 'VENUES';               // Location salles

export type DriftLevel = 'OK' | 'WARNING' | 'ALERT' | 'CRITICAL';

export interface BudgetLine {
    id: string;
    category: BudgetCategory;
    name: string;
    allocatedBudget: number;
    spentAmount: number;
    commitedAmount: number;  // Engagé mais pas encore dépensé
    currency: string;
    period: 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
    companyId: string;
    periodStart: Date;
    periodEnd: Date;
}

export interface DriftAlert {
    id: string;
    budgetLine: BudgetLine;
    level: DriftLevel;
    consumptionRate: number;      // % du budget consommé
    projectedOverrun: number;     // Dépassement projeté ($)
    daysRemaining: number;
    message: string;
    recommendation: string;
    createdAt: Date;
}

export interface BudgetSummary {
    totalAllocated: number;
    totalSpent: number;
    totalCommited: number;
    remaining: number;
    consumptionRate: number;
    projectedEndOfPeriod: number;
    overallDriftLevel: DriftLevel;
    alertCount: number;
}

// ═══════════════════════════════════════════════════════════════════════
// THRESHOLDS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const DRIFT_THRESHOLDS = {
    // Seuils basés sur le temps écoulé dans la période
    // Si à 50% de la période, le budget devrait être à ~50% consommé
    WARNING: 1.1,    // 10% au-dessus du rythme prévu
    ALERT: 1.25,     // 25% au-dessus
    CRITICAL: 1.5,   // 50% au-dessus

    // Seuils absolus
    ABSOLUTE_WARNING: 0.75,   // 75% du budget total
    ABSOLUTE_ALERT: 0.90,     // 90% du budget total
    ABSOLUTE_CRITICAL: 1.0,   // 100% = dépassé
};

// ═══════════════════════════════════════════════════════════════════════
// CATEGORY CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const CATEGORY_CONFIG: Record<BudgetCategory, {
    label: string;
    icon: string;
    color: string;
    priority: number;
}> = {
    TRAINING_INTERNAL: {
        label: 'Formations Internes',
        icon: '🎓',
        color: 'blue',
        priority: 1,
    },
    TRAINING_EXTERNAL: {
        label: 'Formations Externes',
        icon: '🏫',
        color: 'purple',
        priority: 2,
    },
    CERTIFICATIONS: {
        label: 'Certifications',
        icon: '📜',
        color: 'amber',
        priority: 3,
    },
    TRAINERS_SALARY: {
        label: 'Salaires Formateurs',
        icon: '👨‍🏫',
        color: 'emerald',
        priority: 4,
    },
    MATERIALS: {
        label: 'Matériel Pédagogique',
        icon: '📚',
        color: 'cyan',
        priority: 5,
    },
    TRAVEL: {
        label: 'Déplacements',
        icon: '✈️',
        color: 'orange',
        priority: 6,
    },
    VENUES: {
        label: 'Location Salles',
        icon: '🏢',
        color: 'slate',
        priority: 7,
    },
};

// ═══════════════════════════════════════════════════════════════════════
// DRIFT DETECTION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule le niveau de dérive pour une ligne budgétaire
 */
export function calculateDriftLevel(budgetLine: BudgetLine): {
    level: DriftLevel;
    consumptionRate: number;
    expectedRate: number;
    driftRatio: number;
    projectedOverrun: number;
} {
    const now = new Date();
    const totalDays = differenceInDays(budgetLine.periodEnd, budgetLine.periodStart);
    const daysPassed = Math.max(1, differenceInDays(now, budgetLine.periodStart));
    const daysRemaining = Math.max(0, differenceInDays(budgetLine.periodEnd, now));

    // Taux de consommation attendu (linéaire)
    const expectedRate = daysPassed / totalDays;

    // Taux de consommation réel (dépensé + engagé)
    const totalConsumed = budgetLine.spentAmount + budgetLine.commitedAmount;
    const consumptionRate = budgetLine.allocatedBudget > 0
        ? totalConsumed / budgetLine.allocatedBudget
        : 0;

    // Ratio de dérive
    const driftRatio = expectedRate > 0 ? consumptionRate / expectedRate : consumptionRate;

    // Projection de dépassement
    const projectedTotal = (totalConsumed / daysPassed) * totalDays;
    const projectedOverrun = Math.max(0, projectedTotal - budgetLine.allocatedBudget);

    // Déterminer le niveau
    let level: DriftLevel = 'OK';

    // Vérifier les seuils absolus d'abord
    if (consumptionRate >= DRIFT_THRESHOLDS.ABSOLUTE_CRITICAL) {
        level = 'CRITICAL';
    } else if (consumptionRate >= DRIFT_THRESHOLDS.ABSOLUTE_ALERT) {
        level = 'ALERT';
    } else if (consumptionRate >= DRIFT_THRESHOLDS.ABSOLUTE_WARNING) {
        level = 'WARNING';
    }
    // Sinon vérifier les seuils relatifs
    else if (driftRatio >= DRIFT_THRESHOLDS.CRITICAL) {
        level = 'CRITICAL';
    } else if (driftRatio >= DRIFT_THRESHOLDS.ALERT) {
        level = 'ALERT';
    } else if (driftRatio >= DRIFT_THRESHOLDS.WARNING) {
        level = 'WARNING';
    }

    return {
        level,
        consumptionRate: consumptionRate * 100,
        expectedRate: expectedRate * 100,
        driftRatio,
        projectedOverrun,
    };
}

/**
 * Génère une alerte de dérive
 */
export function generateDriftAlert(budgetLine: BudgetLine): DriftAlert | null {
    const drift = calculateDriftLevel(budgetLine);

    if (drift.level === 'OK') return null;

    const categoryConfig = CATEGORY_CONFIG[budgetLine.category];
    const now = new Date();
    const daysRemaining = Math.max(0, differenceInDays(budgetLine.periodEnd, now));

    // Générer le message
    let message = '';
    let recommendation = '';

    switch (drift.level) {
        case 'WARNING':
            message = `⚠️ ${categoryConfig.label}: Consommation à ${drift.consumptionRate.toFixed(0)}% (attendu: ${drift.expectedRate.toFixed(0)}%)`;
            recommendation = 'Surveiller les dépenses pour le reste de la période';
            break;
        case 'ALERT':
            message = `🟠 ${categoryConfig.label}: Dérive de +${((drift.driftRatio - 1) * 100).toFixed(0)}% vs rythme prévu`;
            recommendation = 'Réduire les engagements ou demander une rallonge budgétaire';
            break;
        case 'CRITICAL':
            message = `🚨 ${categoryConfig.label}: DÉPASSEMENT IMMINENT - Projection: +$${drift.projectedOverrun.toLocaleString()}`;
            recommendation = 'STOP aux nouveaux engagements - Escalade direction requise';
            break;
    }

    return {
        id: `DRIFT-${budgetLine.id}-${Date.now()}`,
        budgetLine,
        level: drift.level,
        consumptionRate: drift.consumptionRate,
        projectedOverrun: drift.projectedOverrun,
        daysRemaining,
        message,
        recommendation,
        createdAt: now,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// BUDGET ANALYSIS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule le résumé budgétaire global
 */
export function calculateBudgetSummary(budgetLines: BudgetLine[]): BudgetSummary {
    const totalAllocated = budgetLines.reduce((sum, b) => sum + b.allocatedBudget, 0);
    const totalSpent = budgetLines.reduce((sum, b) => sum + b.spentAmount, 0);
    const totalCommited = budgetLines.reduce((sum, b) => sum + b.commitedAmount, 0);
    const remaining = totalAllocated - totalSpent - totalCommited;
    const consumptionRate = totalAllocated > 0 ? ((totalSpent + totalCommited) / totalAllocated) * 100 : 0;

    // Projection fin de période (moyenne pondérée)
    let projectedTotal = 0;
    for (const line of budgetLines) {
        const now = new Date();
        const totalDays = differenceInDays(line.periodEnd, line.periodStart);
        const daysPassed = Math.max(1, differenceInDays(now, line.periodStart));
        const consumed = line.spentAmount + line.commitedAmount;
        projectedTotal += (consumed / daysPassed) * totalDays;
    }

    // Niveau global
    let overallDriftLevel: DriftLevel = 'OK';
    const alerts = budgetLines
        .map(b => generateDriftAlert(b))
        .filter((a): a is DriftAlert => a !== null);

    if (alerts.some(a => a.level === 'CRITICAL')) {
        overallDriftLevel = 'CRITICAL';
    } else if (alerts.some(a => a.level === 'ALERT')) {
        overallDriftLevel = 'ALERT';
    } else if (alerts.some(a => a.level === 'WARNING')) {
        overallDriftLevel = 'WARNING';
    }

    return {
        totalAllocated,
        totalSpent,
        totalCommited,
        remaining,
        consumptionRate,
        projectedEndOfPeriod: projectedTotal,
        overallDriftLevel,
        alertCount: alerts.length,
    };
}

/**
 * Obtient toutes les alertes actives
 */
export function getAllDriftAlerts(budgetLines: BudgetLine[]): DriftAlert[] {
    return budgetLines
        .map(b => generateDriftAlert(b))
        .filter((a): a is DriftAlert => a !== null)
        .sort((a, b) => {
            // Trier par niveau puis par montant
            const levelOrder = { CRITICAL: 0, ALERT: 1, WARNING: 2, OK: 3 };
            const levelDiff = levelOrder[a.level] - levelOrder[b.level];
            if (levelDiff !== 0) return levelDiff;
            return b.projectedOverrun - a.projectedOverrun;
        });
}

// ═══════════════════════════════════════════════════════════════════════
// TREND ANALYSIS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Analyse la tendance de consommation
 */
export function analyzeBudgetTrend(
    historicalSpending: Array<{ date: Date; amount: number }>,
    allocatedBudget: number,
    periodEnd: Date
): {
    trend: 'ACCELERATING' | 'STABLE' | 'DECELERATING';
    burnRate: number;      // $ par jour
    daysUntilExhausted: number;
    recommendation: string;
} {
    if (historicalSpending.length < 2) {
        return {
            trend: 'STABLE',
            burnRate: 0,
            daysUntilExhausted: 999,
            recommendation: 'Données insuffisantes pour l\'analyse',
        };
    }

    // Calculer le burn rate moyen
    const sorted = historicalSpending.sort((a, b) => a.date.getTime() - b.date.getTime());
    const totalSpent = sorted.reduce((sum, s) => sum + s.amount, 0);
    const days = differenceInDays(sorted[sorted.length - 1].date, sorted[0].date) || 1;
    const burnRate = totalSpent / days;

    // Comparer première et deuxième moitié
    const mid = Math.floor(sorted.length / 2);
    const firstHalf = sorted.slice(0, mid);
    const secondHalf = sorted.slice(mid);

    const firstHalfRate = firstHalf.reduce((s, x) => s + x.amount, 0) / (firstHalf.length || 1);
    const secondHalfRate = secondHalf.reduce((s, x) => s + x.amount, 0) / (secondHalf.length || 1);

    let trend: 'ACCELERATING' | 'STABLE' | 'DECELERATING' = 'STABLE';
    if (secondHalfRate > firstHalfRate * 1.2) trend = 'ACCELERATING';
    else if (secondHalfRate < firstHalfRate * 0.8) trend = 'DECELERATING';

    // Jours jusqu'à épuisement
    const remaining = allocatedBudget - totalSpent;
    const daysUntilExhausted = burnRate > 0 ? remaining / burnRate : 999;

    // Recommandation
    const now = new Date();
    const daysUntilEnd = differenceInDays(periodEnd, now);
    let recommendation = '';

    if (daysUntilExhausted < daysUntilEnd * 0.8) {
        recommendation = `Budget épuisé ${Math.round(daysUntilEnd - daysUntilExhausted)} jours avant fin de période`;
    } else if (trend === 'ACCELERATING') {
        recommendation = 'Tendance en accélération - surveiller de près';
    } else {
        recommendation = 'Consommation dans les normes';
    }

    return { trend, burnRate, daysUntilExhausted, recommendation };
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getDriftLevelConfig(level: DriftLevel): {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    icon: string;
} {
    switch (level) {
        case 'OK':
            return { label: 'OK', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', borderColor: 'border-emerald-500', icon: '✅' };
        case 'WARNING':
            return { label: 'Attention', color: 'text-amber-400', bgColor: 'bg-amber-500/20', borderColor: 'border-amber-500', icon: '⚠️' };
        case 'ALERT':
            return { label: 'Alerte', color: 'text-orange-400', bgColor: 'bg-orange-500/20', borderColor: 'border-orange-500', icon: '🟠' };
        case 'CRITICAL':
            return { label: 'Critique', color: 'text-red-400', bgColor: 'bg-red-500/20', borderColor: 'border-red-500', icon: '🚨' };
    }
}
