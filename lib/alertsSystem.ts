// lib/alertsSystem.ts
// Système centralisé d'alertes pour Dashboard
// Agrège alertes de tous les modules (Training, HSE, AssetForce)

import { differenceInDays, format, isAfter, isBefore, addDays } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type AlertSource =
    | 'TRAINING'      // Policy Engine - Expiration permis
    | 'HSE'           // Incidents, zone grise
    | 'ASSETFORCE'    // Anti-theft, performance
    | 'SYSTEM';       // Système

export type AlertPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AlertStatus = 'NEW' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'RESOLVED' | 'DISMISSED';

export interface Alert {
    id: string;
    source: AlertSource;
    priority: AlertPriority;
    status: AlertStatus;
    title: string;
    message: string;
    icon: string;
    color: string;
    createdAt: Date;
    expiresAt?: Date;
    acknowledgedAt?: Date;
    acknowledgedBy?: string;
    resolvedAt?: Date;
    resolvedBy?: string;
    metadata: {
        agentId?: string;
        agentName?: string;
        moduleCode?: string;
        permitId?: string;
        incidentId?: string;
        daysRemaining?: number;
        impactAmount?: number;
        actionRequired?: string;
        link?: string;
    };
    companyId: string;
}

export interface AlertSummary {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    bySource: Record<AlertSource, number>;
    unacknowledged: number;
}

// ═══════════════════════════════════════════════════════════════════════
// PRIORITY CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const PRIORITY_CONFIG: Record<AlertPriority, {
    label: string;
    color: string;
    bgColor: string;
    borderColor: string;
    icon: string;
    sound?: boolean;
}> = {
    CRITICAL: {
        label: 'Critique',
        color: 'text-red-500',
        bgColor: 'bg-red-500/20',
        borderColor: 'border-red-500',
        icon: '🚨',
        sound: true,
    },
    HIGH: {
        label: 'Haute',
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/20',
        borderColor: 'border-orange-500',
        icon: '⚠️',
        sound: true,
    },
    MEDIUM: {
        label: 'Moyenne',
        color: 'text-amber-500',
        bgColor: 'bg-amber-500/20',
        borderColor: 'border-amber-500',
        icon: '📋',
    },
    LOW: {
        label: 'Basse',
        color: 'text-blue-500',
        bgColor: 'bg-blue-500/20',
        borderColor: 'border-blue-500',
        icon: 'ℹ️',
    },
};

// ═══════════════════════════════════════════════════════════════════════
// ALERT GENERATORS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère une alerte J-90 (planification)
 */
export function createJ90Alert(
    agentId: string,
    agentName: string,
    moduleCode: string,
    permitId: string,
    expiryDate: Date,
    companyId: string
): Alert {
    const daysRemaining = differenceInDays(expiryDate, new Date());

    return {
        id: `AL-J90-${permitId}-${Date.now()}`,
        source: 'TRAINING',
        priority: 'MEDIUM',
        status: 'NEW',
        title: '📅 Recyclage à planifier',
        message: `${agentName} - ${moduleCode} expire dans ${daysRemaining} jours`,
        icon: '📅',
        color: 'amber',
        createdAt: new Date(),
        expiresAt: expiryDate,
        metadata: {
            agentId,
            agentName,
            moduleCode,
            permitId,
            daysRemaining,
            actionRequired: 'Planifier session de recyclage',
            link: `/planning?agent=${agentId}&module=${moduleCode}`,
        },
        companyId,
    };
}

/**
 * Génère une alerte J-30 (critique)
 */
export function createJ30Alert(
    agentId: string,
    agentName: string,
    moduleCode: string,
    permitId: string,
    expiryDate: Date,
    companyId: string
): Alert {
    const daysRemaining = differenceInDays(expiryDate, new Date());

    return {
        id: `AL-J30-${permitId}-${Date.now()}`,
        source: 'TRAINING',
        priority: 'HIGH',
        status: 'NEW',
        title: '⚠️ URGENT: Expiration imminente',
        message: `${agentName} - ${moduleCode} expire dans ${daysRemaining} jours!`,
        icon: '⚠️',
        color: 'orange',
        createdAt: new Date(),
        expiresAt: expiryDate,
        metadata: {
            agentId,
            agentName,
            moduleCode,
            permitId,
            daysRemaining,
            actionRequired: 'PROGRAMMER FORMATION IMMÉDIATEMENT',
            link: `/planning?agent=${agentId}&module=${moduleCode}&urgent=true`,
        },
        companyId,
    };
}

/**
 * Génère une alerte J+1 (bloqué)
 */
export function createExpiredAlert(
    agentId: string,
    agentName: string,
    moduleCode: string,
    permitId: string,
    expiryDate: Date,
    companyId: string
): Alert {
    const daysExpired = Math.abs(differenceInDays(expiryDate, new Date()));

    return {
        id: `AL-EXP-${permitId}-${Date.now()}`,
        source: 'TRAINING',
        priority: 'CRITICAL',
        status: 'NEW',
        title: '🚨 ACCÈS BLOQUÉ',
        message: `${agentName} - ${moduleCode} expiré depuis ${daysExpired} jour(s)!`,
        icon: '🚨',
        color: 'red',
        createdAt: new Date(),
        metadata: {
            agentId,
            agentName,
            moduleCode,
            permitId,
            daysRemaining: -daysExpired,
            actionRequired: 'AGENT NON AUTORISÉ SUR SITE - Notifier Chef d\'équipe',
            link: `/permits?agent=${agentId}&status=blocked`,
        },
        companyId,
    };
}

/**
 * Génère une alerte Anti-Theft
 */
export function createAntiTheftAlert(
    type: string,
    value: number,
    standard: number,
    operatorId: string,
    operatorName: string,
    sectorId: string,
    companyId: string
): Alert {
    const deviation = ((value - standard) / standard) * 100;
    const isCritical = deviation >= 50;

    return {
        id: `AL-THEFT-${Date.now()}`,
        source: 'ASSETFORCE',
        priority: isCritical ? 'CRITICAL' : 'HIGH',
        status: 'NEW',
        title: isCritical ? '🚨 Consommation CRITIQUE' : '⚠️ Consommation suspecte',
        message: `${type}: ${value} (standard: ${standard}) - Déviation +${deviation.toFixed(0)}%`,
        icon: isCritical ? '🚨' : '⚠️',
        color: isCritical ? 'red' : 'orange',
        createdAt: new Date(),
        metadata: {
            agentId: operatorId,
            agentName: operatorName,
            impactAmount: (value - standard) * 1.5, // Estimation coût
            actionRequired: 'Enquête requise',
            link: `/watchtower/assetforce?sector=${sectorId}&flag=suspicious`,
        },
        companyId,
    };
}

/**
 * Génère une alerte HSE (incident)
 */
export function createHSEIncidentAlert(
    incidentId: string,
    type: string,
    severity: number,
    location: string,
    companyId: string
): Alert {
    const priority: AlertPriority = severity >= 4 ? 'CRITICAL' : severity >= 3 ? 'HIGH' : 'MEDIUM';

    return {
        id: `AL-HSE-${incidentId}`,
        source: 'HSE',
        priority,
        status: 'NEW',
        title: `🦺 Incident ${type}`,
        message: `Sévérité ${severity}/5 - ${location}`,
        icon: '🦺',
        color: severity >= 4 ? 'red' : severity >= 3 ? 'orange' : 'amber',
        createdAt: new Date(),
        metadata: {
            incidentId,
            actionRequired: severity >= 4 ? 'INTERVENTION IMMÉDIATE' : 'Investigation requise',
            link: `/hse/incidents/${incidentId}`,
        },
        companyId,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// ALERT MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════

/**
 * Filtre les alertes par priorité
 */
export function filterByPriority(alerts: Alert[], priority: AlertPriority): Alert[] {
    return alerts.filter(a => a.priority === priority);
}

/**
 * Filtre les alertes par source
 */
export function filterBySource(alerts: Alert[], source: AlertSource): Alert[] {
    return alerts.filter(a => a.source === source);
}

/**
 * Obtient les alertes non acquittées
 */
export function getUnacknowledged(alerts: Alert[]): Alert[] {
    return alerts.filter(a => a.status === 'NEW');
}

/**
 * Calcule le résumé des alertes
 */
export function calculateSummary(alerts: Alert[]): AlertSummary {
    return {
        total: alerts.length,
        critical: alerts.filter(a => a.priority === 'CRITICAL').length,
        high: alerts.filter(a => a.priority === 'HIGH').length,
        medium: alerts.filter(a => a.priority === 'MEDIUM').length,
        low: alerts.filter(a => a.priority === 'LOW').length,
        bySource: {
            TRAINING: alerts.filter(a => a.source === 'TRAINING').length,
            HSE: alerts.filter(a => a.source === 'HSE').length,
            ASSETFORCE: alerts.filter(a => a.source === 'ASSETFORCE').length,
            SYSTEM: alerts.filter(a => a.source === 'SYSTEM').length,
        },
        unacknowledged: alerts.filter(a => a.status === 'NEW').length,
    };
}

/**
 * Trie les alertes par priorité et date
 */
export function sortAlerts(alerts: Alert[]): Alert[] {
    const priorityOrder: Record<AlertPriority, number> = {
        CRITICAL: 0,
        HIGH: 1,
        MEDIUM: 2,
        LOW: 3,
    };

    return [...alerts].sort((a, b) => {
        // D'abord par priorité
        const pDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (pDiff !== 0) return pDiff;

        // Ensuite par date (plus récent en premier)
        return b.createdAt.getTime() - a.createdAt.getTime();
    });
}
