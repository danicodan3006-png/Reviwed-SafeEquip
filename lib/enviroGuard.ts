// lib/enviroGuard.ts
// Module Enviro-Guard
// Monitoring environnemental avec triggers automatiques

import { format, differenceInHours } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type EnvironmentalMetric =
    | 'AIR_EMISSIONS'     // Émissions atmosphériques
    | 'WATER_DISCHARGE'   // Rejets eau
    | 'WATER_USAGE'       // Consommation eau
    | 'ENERGY_USAGE'      // Consommation énergie
    | 'WASTE_GENERATED'   // Déchets générés
    | 'NOISE_LEVEL'       // Niveau sonore
    | 'DUST_LEVEL';       // Niveau poussière

export type ComplianceStatus = 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT' | 'CRITICAL';

export type TriggerType = 'THRESHOLD' | 'TREND' | 'SCHEDULED' | 'INCIDENT';

export interface EnvironmentalReading {
    id: string;
    metric: EnvironmentalMetric;
    value: number;
    unit: string;
    location: string;
    sensorId?: string;
    timestamp: Date;
    companyId: string;
}

export interface EnvironmentalLimit {
    metric: EnvironmentalMetric;
    maxValue: number;
    warningThreshold: number;  // % du max avant alerte
    unit: string;
    regulatoryReference: string;
    isAbsoluteLimit: boolean;
}

export interface EnviroTrigger {
    id: string;
    type: TriggerType;
    metric: EnvironmentalMetric;
    condition: string;
    threshold: number;
    currentValue: number;
    status: ComplianceStatus;
    triggeredAt: Date;
    message: string;
    actions: string[];
    acknowledged: boolean;
    acknowledgedBy?: string;
    acknowledgedAt?: Date;
    companyId: string;
}

export interface EnviroReport {
    period: string;
    metrics: Record<EnvironmentalMetric, {
        average: number;
        max: number;
        min: number;
        readings: number;
        complianceRate: number;
        trend: 'IMPROVING' | 'STABLE' | 'DEGRADING';
    }>;
    overallCompliance: number;
    triggers: number;
    criticalEvents: number;
}

// ═══════════════════════════════════════════════════════════════════════
// LIMITS CONFIGURATION (MINING INDUSTRY STANDARDS)
// ═══════════════════════════════════════════════════════════════════════

export const ENVIRONMENTAL_LIMITS: EnvironmentalLimit[] = [
    {
        metric: 'AIR_EMISSIONS',
        maxValue: 150,
        warningThreshold: 80,
        unit: 'mg/m³',
        regulatoryReference: 'DRC Mining Code Art. 285',
        isAbsoluteLimit: true,
    },
    {
        metric: 'WATER_DISCHARGE',
        maxValue: 50,
        warningThreshold: 75,
        unit: 'mg/L TSS',
        regulatoryReference: 'ISO 14001 / World Bank EHS',
        isAbsoluteLimit: true,
    },
    {
        metric: 'WATER_USAGE',
        maxValue: 5000,
        warningThreshold: 85,
        unit: 'm³/jour',
        regulatoryReference: 'Permis exploitation',
        isAbsoluteLimit: false,
    },
    {
        metric: 'ENERGY_USAGE',
        maxValue: 50000,
        warningThreshold: 90,
        unit: 'kWh/jour',
        regulatoryReference: 'Budget opérationnel',
        isAbsoluteLimit: false,
    },
    {
        metric: 'WASTE_GENERATED',
        maxValue: 100,
        warningThreshold: 80,
        unit: 't/jour',
        regulatoryReference: 'Plan gestion déchets',
        isAbsoluteLimit: false,
    },
    {
        metric: 'NOISE_LEVEL',
        maxValue: 85,
        warningThreshold: 90,
        unit: 'dB',
        regulatoryReference: 'OSHA / DRC Labour Code',
        isAbsoluteLimit: true,
    },
    {
        metric: 'DUST_LEVEL',
        maxValue: 10,
        warningThreshold: 75,
        unit: 'mg/m³ PM10',
        regulatoryReference: 'EPA / WHO Guidelines',
        isAbsoluteLimit: true,
    },
];

// ═══════════════════════════════════════════════════════════════════════
// METRIC CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const METRIC_CONFIG: Record<EnvironmentalMetric, {
    label: string;
    icon: string;
    color: string;
    category: string;
}> = {
    AIR_EMISSIONS: { label: 'Émissions Air', icon: '💨', color: 'slate', category: 'Air' },
    WATER_DISCHARGE: { label: 'Rejets Eau', icon: '🚰', color: 'blue', category: 'Water' },
    WATER_USAGE: { label: 'Consommation Eau', icon: '💧', color: 'cyan', category: 'Water' },
    ENERGY_USAGE: { label: 'Énergie', icon: '⚡', color: 'amber', category: 'Energy' },
    WASTE_GENERATED: { label: 'Déchets', icon: '🗑️', color: 'orange', category: 'Waste' },
    NOISE_LEVEL: { label: 'Bruit', icon: '🔊', color: 'purple', category: 'Noise' },
    DUST_LEVEL: { label: 'Poussière', icon: '🌫️', color: 'stone', category: 'Air' },
};

// ═══════════════════════════════════════════════════════════════════════
// COMPLIANCE CHECK
// ═══════════════════════════════════════════════════════════════════════

/**
 * Vérifie la conformité d'une lecture
 */
export function checkCompliance(
    metric: EnvironmentalMetric,
    value: number
): { status: ComplianceStatus; percentage: number; message: string } {
    const limit = ENVIRONMENTAL_LIMITS.find(l => l.metric === metric);
    if (!limit) {
        return { status: 'COMPLIANT', percentage: 0, message: 'Limite non définie' };
    }

    const percentage = (value / limit.maxValue) * 100;

    if (value > limit.maxValue) {
        return {
            status: 'CRITICAL',
            percentage,
            message: `⛔ DÉPASSEMENT: ${value}${limit.unit} > ${limit.maxValue}${limit.unit} (Réf: ${limit.regulatoryReference})`,
        };
    }

    if (percentage >= 100) {
        return {
            status: 'NON_COMPLIANT',
            percentage,
            message: `🔴 Non conforme: ${percentage.toFixed(0)}% de la limite`,
        };
    }

    if (percentage >= limit.warningThreshold) {
        return {
            status: 'WARNING',
            percentage,
            message: `⚠️ Attention: ${percentage.toFixed(0)}% de la limite atteint`,
        };
    }

    return {
        status: 'COMPLIANT',
        percentage,
        message: `✅ Conforme: ${percentage.toFixed(0)}% de la limite`,
    };
}

/**
 * Génère un trigger environnemental
 */
export function generateTrigger(
    reading: EnvironmentalReading,
    type: TriggerType = 'THRESHOLD'
): EnviroTrigger | null {
    const compliance = checkCompliance(reading.metric, reading.value);

    if (compliance.status === 'COMPLIANT') return null;

    const limit = ENVIRONMENTAL_LIMITS.find(l => l.metric === reading.metric);
    const config = METRIC_CONFIG[reading.metric];

    // Actions recommandées selon le status
    let actions: string[] = [];
    switch (compliance.status) {
        case 'CRITICAL':
            actions = [
                'STOP IMMÉDIAT de l\'activité source',
                'Notification autorités environnementales',
                'Enquête et rapport incident',
                'Plan de remédiation immédiat',
            ];
            break;
        case 'NON_COMPLIANT':
            actions = [
                'Réduire l\'activité source',
                'Augmenter les mesures de contrôle',
                'Rapport à la direction',
            ];
            break;
        case 'WARNING':
            actions = [
                'Surveiller de près',
                'Préparer mesures correctives',
            ];
            break;
    }

    return {
        id: `ENV-${reading.metric}-${Date.now()}`,
        type,
        metric: reading.metric,
        condition: `${config.label} > ${limit?.warningThreshold}% limite`,
        threshold: limit?.maxValue || 0,
        currentValue: reading.value,
        status: compliance.status,
        triggeredAt: new Date(),
        message: compliance.message,
        actions,
        acknowledged: false,
        companyId: reading.companyId,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TREND ANALYSIS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Analyse la tendance des lectures
 */
export function analyzeTrend(
    readings: EnvironmentalReading[],
    metric: EnvironmentalMetric
): 'IMPROVING' | 'STABLE' | 'DEGRADING' {
    const filtered = readings
        .filter(r => r.metric === metric)
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    if (filtered.length < 3) return 'STABLE';

    const mid = Math.floor(filtered.length / 2);
    const firstHalf = filtered.slice(0, mid);
    const secondHalf = filtered.slice(mid);

    const avgFirst = firstHalf.reduce((s, r) => s + r.value, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((s, r) => s + r.value, 0) / secondHalf.length;

    const change = ((avgSecond - avgFirst) / avgFirst) * 100;

    if (change > 10) return 'DEGRADING';
    if (change < -10) return 'IMPROVING';
    return 'STABLE';
}

// ═══════════════════════════════════════════════════════════════════════
// REPORT GENERATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère un rapport environnemental
 */
export function generateEnviroReport(
    readings: EnvironmentalReading[],
    triggers: EnviroTrigger[],
    period: string
): EnviroReport {
    const metrics: EnviroReport['metrics'] = {} as EnviroReport['metrics'];

    for (const metric of Object.keys(METRIC_CONFIG) as EnvironmentalMetric[]) {
        const metricReadings = readings.filter(r => r.metric === metric);

        if (metricReadings.length === 0) {
            metrics[metric] = {
                average: 0,
                max: 0,
                min: 0,
                readings: 0,
                complianceRate: 100,
                trend: 'STABLE',
            };
            continue;
        }

        const values = metricReadings.map(r => r.value);
        const compliant = metricReadings.filter(r =>
            checkCompliance(r.metric, r.value).status === 'COMPLIANT'
        ).length;

        metrics[metric] = {
            average: values.reduce((a, b) => a + b, 0) / values.length,
            max: Math.max(...values),
            min: Math.min(...values),
            readings: metricReadings.length,
            complianceRate: (compliant / metricReadings.length) * 100,
            trend: analyzeTrend(readings, metric),
        };
    }

    // Conformité globale
    const allRates = Object.values(metrics).map(m => m.complianceRate);
    const overallCompliance = allRates.reduce((a, b) => a + b, 0) / allRates.length;

    return {
        period,
        metrics,
        overallCompliance,
        triggers: triggers.length,
        criticalEvents: triggers.filter(t => t.status === 'CRITICAL').length,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getComplianceConfig(status: ComplianceStatus): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (status) {
        case 'COMPLIANT':
            return { label: 'Conforme', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: '✅' };
        case 'WARNING':
            return { label: 'Attention', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '⚠️' };
        case 'NON_COMPLIANT':
            return { label: 'Non Conforme', color: 'text-orange-400', bgColor: 'bg-orange-500/20', icon: '🔴' };
        case 'CRITICAL':
            return { label: 'Critique', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '⛔' };
    }
}
