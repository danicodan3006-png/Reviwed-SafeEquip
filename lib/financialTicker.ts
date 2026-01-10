// lib/financialTicker.ts
// Bandeau Ticker Financier Impact $ Visible
// Agrège tous les impacts financiers en temps réel

import { format } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type ImpactSource =
    | 'TRAINING'         // Coût formations, recyclages
    | 'HSE_INCIDENT'     // Coût incidents sécurité
    | 'ANTI_THEFT'       // Pertes suspectées
    | 'PRODUCTION'       // Gains/pertes production
    | 'MAINTENANCE'      // Économies/dépassements maintenance
    | 'ENVIRONMENTAL'    // Amendes/conformité
    | 'ENERGY'           // Consommation énergie
    | 'LABOR';           // Productivité main d'œuvre

export type ImpactType = 'GAIN' | 'LOSS' | 'SAVING' | 'COST' | 'RISK';

export interface FinancialImpact {
    id: string;
    source: ImpactSource;
    type: ImpactType;
    amount: number;
    currency: string;
    description: string;
    timestamp: Date;
    period: 'REALTIME' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
    companyId: string;
    metadata?: {
        reference?: string;
        department?: string;
        equipmentId?: string;
        incidentId?: string;
    };
}

export interface TickerItem {
    id: string;
    icon: string;
    text: string;
    amount: number;
    isPositive: boolean;
    color: string;
    source: ImpactSource;
    priority: number;
}

export interface FinancialSummary {
    totalGains: number;
    totalLosses: number;
    netImpact: number;
    isPositive: boolean;
    bySource: Record<ImpactSource, number>;
    trend: 'IMPROVING' | 'STABLE' | 'DECLINING';
    savingsOpportunities: number;
    risksExposure: number;
}

// ═══════════════════════════════════════════════════════════════════════
// SOURCE CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const SOURCE_CONFIG: Record<ImpactSource, {
    label: string;
    icon: string;
    color: string;
    gainIcon: string;
    lossIcon: string;
}> = {
    TRAINING: {
        label: 'Formation',
        icon: '🎓',
        color: 'blue',
        gainIcon: '📈',
        lossIcon: '📉',
    },
    HSE_INCIDENT: {
        label: 'HSE',
        icon: '🦺',
        color: 'red',
        gainIcon: '✅',
        lossIcon: '⚠️',
    },
    ANTI_THEFT: {
        label: 'Anti-Theft',
        icon: '🔒',
        color: 'orange',
        gainIcon: '🛡️',
        lossIcon: '🚨',
    },
    PRODUCTION: {
        label: 'Production',
        icon: '⛏️',
        color: 'amber',
        gainIcon: '📊',
        lossIcon: '📉',
    },
    MAINTENANCE: {
        label: 'Maintenance',
        icon: '🔧',
        color: 'purple',
        gainIcon: '💰',
        lossIcon: '💸',
    },
    ENVIRONMENTAL: {
        label: 'Environnement',
        icon: '🌿',
        color: 'green',
        gainIcon: '🌱',
        lossIcon: '⛔',
    },
    ENERGY: {
        label: 'Énergie',
        icon: '⚡',
        color: 'yellow',
        gainIcon: '💡',
        lossIcon: '🔌',
    },
    LABOR: {
        label: 'Main d\'œuvre',
        icon: '👷',
        color: 'cyan',
        gainIcon: '📈',
        lossIcon: '📉',
    },
};

// ═══════════════════════════════════════════════════════════════════════
// FINANCIAL IMPACT CALCULATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée un impact financier
 */
export function createFinancialImpact(
    source: ImpactSource,
    type: ImpactType,
    amount: number,
    description: string,
    companyId: string,
    metadata?: FinancialImpact['metadata']
): FinancialImpact {
    return {
        id: `FI-${source.substring(0, 3)}-${Date.now()}`,
        source,
        type,
        amount: Math.abs(amount),
        currency: 'USD',
        description,
        timestamp: new Date(),
        period: 'REALTIME',
        companyId,
        metadata,
    };
}

/**
 * Convertit un impact en item ticker
 */
export function impactToTickerItem(impact: FinancialImpact): TickerItem {
    const config = SOURCE_CONFIG[impact.source];
    const isPositive = impact.type === 'GAIN' || impact.type === 'SAVING';

    const icon = isPositive ? config.gainIcon : config.lossIcon;
    const sign = isPositive ? '+' : '-';
    const text = `${config.label}: ${impact.description}`;

    return {
        id: impact.id,
        icon,
        text,
        amount: impact.amount,
        isPositive,
        color: isPositive ? 'emerald' : 'red',
        source: impact.source,
        priority: isPositive ? 2 : 1, // Pertes en priorité
    };
}

/**
 * Calcule le résumé financier
 */
export function calculateFinancialSummary(impacts: FinancialImpact[]): FinancialSummary {
    let totalGains = 0;
    let totalLosses = 0;
    let savingsOpportunities = 0;
    let risksExposure = 0;

    const bySource: Record<ImpactSource, number> = {} as Record<ImpactSource, number>;

    for (const impact of impacts) {
        const isPositive = impact.type === 'GAIN' || impact.type === 'SAVING';

        if (isPositive) {
            totalGains += impact.amount;
        } else {
            totalLosses += impact.amount;
        }

        if (impact.type === 'SAVING') savingsOpportunities += impact.amount;
        if (impact.type === 'RISK') risksExposure += impact.amount;

        bySource[impact.source] = (bySource[impact.source] || 0) +
            (isPositive ? impact.amount : -impact.amount);
    }

    const netImpact = totalGains - totalLosses;

    // Déterminer la tendance (simplifié)
    let trend: FinancialSummary['trend'] = 'STABLE';
    if (netImpact > 10000) trend = 'IMPROVING';
    else if (netImpact < -10000) trend = 'DECLINING';

    return {
        totalGains,
        totalLosses,
        netImpact,
        isPositive: netImpact >= 0,
        bySource,
        trend,
        savingsOpportunities,
        risksExposure,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TICKER GENERATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère les items du ticker défilant
 */
export function generateTickerItems(impacts: FinancialImpact[]): TickerItem[] {
    return impacts
        .map(impactToTickerItem)
        .sort((a, b) => a.priority - b.priority); // Pertes d'abord
}

/**
 * Formate le montant pour affichage
 */
export function formatAmount(amount: number, showSign: boolean = true): string {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(Math.abs(amount));

    if (!showSign) return formatted;
    return amount >= 0 ? `+${formatted}` : `-${formatted}`;
}

/**
 * Génère le texte du ticker pour le net impact
 */
export function generateNetImpactTicker(summary: FinancialSummary): TickerItem {
    const { netImpact, isPositive, trend } = summary;

    let trendIcon = '→';
    if (trend === 'IMPROVING') trendIcon = '↗️';
    else if (trend === 'DECLINING') trendIcon = '↘️';

    return {
        id: 'NET-IMPACT',
        icon: isPositive ? '💰' : '📉',
        text: `Impact Net Journée ${trendIcon}`,
        amount: Math.abs(netImpact),
        isPositive,
        color: isPositive ? 'emerald' : 'red',
        source: 'PRODUCTION',
        priority: 0, // Toujours en premier
    };
}

// ═══════════════════════════════════════════════════════════════════════
// COMMON IMPACT PRESETS
// ═══════════════════════════════════════════════════════════════════════

export const IMPACT_PRESETS = {
    // Training
    trainingCostSaved: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('TRAINING', 'SAVING', amount, desc, companyId),
    trainingOverbudget: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('TRAINING', 'COST', amount, desc, companyId),

    // HSE
    incidentCost: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('HSE_INCIDENT', 'LOSS', amount, desc, companyId),
    safetyBonus: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('HSE_INCIDENT', 'GAIN', amount, desc, companyId),

    // Anti-Theft
    theftSuspected: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('ANTI_THEFT', 'LOSS', amount, desc, companyId),
    theftPrevented: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('ANTI_THEFT', 'SAVING', amount, desc, companyId),

    // Production
    productionGain: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('PRODUCTION', 'GAIN', amount, desc, companyId),
    productionLoss: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('PRODUCTION', 'LOSS', amount, desc, companyId),

    // Maintenance
    maintenanceSaving: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('MAINTENANCE', 'SAVING', amount, desc, companyId),
    maintenanceCost: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('MAINTENANCE', 'COST', amount, desc, companyId),

    // Environmental
    envFine: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('ENVIRONMENTAL', 'LOSS', amount, desc, companyId),
    envCompliance: (amount: number, desc: string, companyId: string) =>
        createFinancialImpact('ENVIRONMENTAL', 'SAVING', amount, desc, companyId),
};

// ═══════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getImpactTypeConfig(type: ImpactType): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (type) {
        case 'GAIN':
            return { label: 'Gain', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: '📈' };
        case 'LOSS':
            return { label: 'Perte', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '📉' };
        case 'SAVING':
            return { label: 'Économie', color: 'text-blue-400', bgColor: 'bg-blue-500/20', icon: '💰' };
        case 'COST':
            return { label: 'Coût', color: 'text-orange-400', bgColor: 'bg-orange-500/20', icon: '💸' };
        case 'RISK':
            return { label: 'Risque', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '⚠️' };
    }
}
