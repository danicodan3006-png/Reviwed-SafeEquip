// lib/dynamicTargets.ts
// Système de Cibles Dynamiques AssetForce
// Objectifs modifiables par équipe sans affecter l'historique

import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type TargetPeriod = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY';

export type MetricType =
    | 'TONNAGE'
    | 'PRODUCTION_BCM'
    | 'AVAILABILITY'
    | 'MTBF'
    | 'CYCLES'
    | 'FUEL_EFFICIENCY'
    | 'COST_PER_TON'
    | 'SAFETY_SCORE';

export interface Target {
    id: string;
    teamId: string;
    teamName: string;
    metric: MetricType;
    value: number;
    unit: string;
    period: TargetPeriod;
    effectiveFrom: Date;
    effectiveTo?: Date;
    createdBy: string;
    createdAt: Date;
    companyId: string;
    notes?: string;
    // Historique préservé - on ne modifie jamais, on crée une nouvelle version
    version: number;
    previousTargetId?: string;
}

export interface TargetProgress {
    target: Target;
    currentValue: number;
    percentage: number;
    trend: 'UP' | 'DOWN' | 'STABLE';
    daysRemaining: number;
    projectedValue: number;
    status: 'ON_TRACK' | 'AT_RISK' | 'OFF_TRACK' | 'EXCEEDED';
}

export interface TeamPerformance {
    teamId: string;
    teamName: string;
    icon: string;
    overallScore: number;
    targets: TargetProgress[];
    ranking: number;
    tickerImpact: number;
}

// ═══════════════════════════════════════════════════════════════════════
// METRIC CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const METRIC_CONFIG: Record<MetricType, {
    label: string;
    unit: string;
    icon: string;
    higherIsBetter: boolean;
    defaultValue: number;
    color: string;
}> = {
    TONNAGE: {
        label: 'Tonnage',
        unit: 't',
        icon: '⛏️',
        higherIsBetter: true,
        defaultValue: 150000,
        color: 'amber',
    },
    PRODUCTION_BCM: {
        label: 'Production BCM',
        unit: 'BCM',
        icon: '📊',
        higherIsBetter: true,
        defaultValue: 100000,
        color: 'blue',
    },
    AVAILABILITY: {
        label: 'Disponibilité',
        unit: '%',
        icon: '⚙️',
        higherIsBetter: true,
        defaultValue: 85,
        color: 'emerald',
    },
    MTBF: {
        label: 'MTBF',
        unit: 'h',
        icon: '🔧',
        higherIsBetter: true,
        defaultValue: 120,
        color: 'purple',
    },
    CYCLES: {
        label: 'Cycles',
        unit: '',
        icon: '🔄',
        higherIsBetter: true,
        defaultValue: 4500,
        color: 'cyan',
    },
    FUEL_EFFICIENCY: {
        label: 'Efficacité Carburant',
        unit: 'L/t',
        icon: '⛽',
        higherIsBetter: false,
        defaultValue: 0.8,
        color: 'orange',
    },
    COST_PER_TON: {
        label: 'Coût/Tonne',
        unit: '$/t',
        icon: '💰',
        higherIsBetter: false,
        defaultValue: 2.5,
        color: 'red',
    },
    SAFETY_SCORE: {
        label: 'Score Sécurité',
        unit: '%',
        icon: '🦺',
        higherIsBetter: true,
        defaultValue: 95,
        color: 'green',
    },
};

// ═══════════════════════════════════════════════════════════════════════
// TEAMS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const TEAMS = [
    { id: 'team-extraction-a', name: 'Extraction Alpha', type: 'EXTRACTION', icon: '⛏️' },
    { id: 'team-extraction-b', name: 'Extraction Bravo', type: 'EXTRACTION', icon: '⛏️' },
    { id: 'team-maint-heavy', name: 'Maintenance Engins', type: 'MAINTENANCE', icon: '🔧' },
    { id: 'team-maint-plant', name: 'Maintenance Usine', type: 'MAINTENANCE', icon: '🏭' },
    { id: 'team-transport', name: 'Transport', type: 'TRANSPORT', icon: '🚚' },
    { id: 'team-processing', name: 'Traitement', type: 'PROCESSING', icon: '🏭' },
];

// ═══════════════════════════════════════════════════════════════════════
// TARGET MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée une nouvelle cible (préserve l'historique)
 * RÈGLE: On ne modifie JAMAIS une cible existante
 */
export function createTarget(
    teamId: string,
    teamName: string,
    metric: MetricType,
    value: number,
    period: TargetPeriod,
    createdBy: string,
    companyId: string,
    previousTargetId?: string,
    notes?: string
): Target {
    const config = METRIC_CONFIG[metric];

    return {
        id: `TGT-${teamId}-${metric}-${Date.now()}`,
        teamId,
        teamName,
        metric,
        value,
        unit: config.unit,
        period,
        effectiveFrom: new Date(),
        createdBy,
        createdAt: new Date(),
        companyId,
        notes,
        version: previousTargetId ? 2 : 1, // Incrémenté si mise à jour
        previousTargetId,
    };
}

/**
 * Obtient la cible active pour une équipe/métrique
 */
export function getActiveTarget(
    targets: Target[],
    teamId: string,
    metric: MetricType
): Target | null {
    const now = new Date();

    return targets
        .filter(t =>
            t.teamId === teamId &&
            t.metric === metric &&
            t.effectiveFrom <= now &&
            (!t.effectiveTo || t.effectiveTo >= now)
        )
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] || null;
}

/**
 * Obtient l'historique des cibles pour une équipe/métrique
 */
export function getTargetHistory(
    targets: Target[],
    teamId: string,
    metric: MetricType
): Target[] {
    return targets
        .filter(t => t.teamId === teamId && t.metric === metric)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ═══════════════════════════════════════════════════════════════════════
// PROGRESS CALCULATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule la progression vers une cible
 */
export function calculateProgress(
    target: Target,
    currentValue: number,
    periodStart: Date,
    periodEnd: Date
): TargetProgress {
    const config = METRIC_CONFIG[target.metric];
    const now = new Date();

    // Calcul du pourcentage
    let percentage = (currentValue / target.value) * 100;
    if (!config.higherIsBetter) {
        // Pour les métriques où moins = mieux, inverser
        percentage = target.value > 0 ? (target.value / currentValue) * 100 : 0;
    }

    // Jours restants
    const daysRemaining = Math.max(0, Math.ceil(
        (periodEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    ));
    const totalDays = Math.ceil(
        (periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    const daysPassed = totalDays - daysRemaining;

    // Projection linéaire
    const projectedValue = daysPassed > 0
        ? (currentValue / daysPassed) * totalDays
        : currentValue;

    // Déterminer le statut
    let status: TargetProgress['status'] = 'ON_TRACK';
    const expectedProgress = (daysPassed / totalDays) * 100;

    if (percentage >= 100) {
        status = 'EXCEEDED';
    } else if (percentage >= expectedProgress * 0.9) {
        status = 'ON_TRACK';
    } else if (percentage >= expectedProgress * 0.7) {
        status = 'AT_RISK';
    } else {
        status = 'OFF_TRACK';
    }

    // Tendance (simplifié)
    const trend: TargetProgress['trend'] =
        projectedValue >= target.value ? 'UP' :
            projectedValue >= target.value * 0.9 ? 'STABLE' : 'DOWN';

    return {
        target,
        currentValue,
        percentage: Math.min(percentage, 150), // Cap at 150%
        trend,
        daysRemaining,
        projectedValue,
        status,
    };
}

/**
 * Calcule le score global d'une équipe
 */
export function calculateTeamScore(progresses: TargetProgress[]): number {
    if (progresses.length === 0) return 0;

    const weights: Record<string, number> = {
        EXCEEDED: 110,
        ON_TRACK: 85,
        AT_RISK: 60,
        OFF_TRACK: 30,
    };

    const totalScore = progresses.reduce((sum, p) => {
        return sum + weights[p.status];
    }, 0);

    return Math.round(totalScore / progresses.length);
}

/**
 * Calcule l'impact financier (ticker)
 */
export function calculateTickerImpact(progresses: TargetProgress[]): number {
    return progresses.reduce((sum, p) => {
        const config = METRIC_CONFIG[p.target.metric];
        const diff = p.currentValue - p.target.value;

        // Estimation grossière de l'impact
        let unitValue = 0;
        switch (p.target.metric) {
            case 'TONNAGE':
                unitValue = 50; // $50/t
                break;
            case 'COST_PER_TON':
                unitValue = -10000; // -$10k par $/t d'augmentation
                break;
            case 'FUEL_EFFICIENCY':
                unitValue = -5000; // -$5k par L/t d'augmentation
                break;
            default:
                unitValue = 100;
        }

        const impact = config.higherIsBetter ? diff * unitValue : -diff * unitValue;
        return sum + impact;
    }, 0);
}

// ═══════════════════════════════════════════════════════════════════════
// LEADERBOARD
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère le classement des équipes
 */
export function generateLeaderboard(
    teams: typeof TEAMS,
    allTargets: Target[],
    currentValues: Record<string, Record<MetricType, number>>,
    periodStart: Date,
    periodEnd: Date
): TeamPerformance[] {
    const performances: TeamPerformance[] = teams.map(team => {
        const teamTargets = allTargets.filter(t => t.teamId === team.id);
        const teamValues = currentValues[team.id] || {};

        const progresses: TargetProgress[] = [];

        // Calculer la progression pour chaque métrique avec cible
        for (const target of teamTargets) {
            const activeTarget = getActiveTarget(teamTargets, team.id, target.metric);
            if (activeTarget && teamValues[target.metric] !== undefined) {
                const progress = calculateProgress(
                    activeTarget,
                    teamValues[target.metric],
                    periodStart,
                    periodEnd
                );
                progresses.push(progress);
            }
        }

        const overallScore = calculateTeamScore(progresses);
        const tickerImpact = calculateTickerImpact(progresses);

        return {
            teamId: team.id,
            teamName: team.name,
            icon: team.icon,
            overallScore,
            targets: progresses,
            ranking: 0, // Sera calculé après
            tickerImpact,
        };
    });

    // Trier et attribuer les rangs
    performances.sort((a, b) => b.overallScore - a.overallScore);
    performances.forEach((p, index) => {
        p.ranking = index + 1;
    });

    return performances;
}

// ═══════════════════════════════════════════════════════════════════════
// STATUS HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getStatusConfig(status: TargetProgress['status']): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (status) {
        case 'EXCEEDED':
            return { label: 'Dépassé', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: '🚀' };
        case 'ON_TRACK':
            return { label: 'En bonne voie', color: 'text-blue-400', bgColor: 'bg-blue-500/20', icon: '✅' };
        case 'AT_RISK':
            return { label: 'À risque', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '⚠️' };
        case 'OFF_TRACK':
            return { label: 'Hors piste', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '❌' };
    }
}
