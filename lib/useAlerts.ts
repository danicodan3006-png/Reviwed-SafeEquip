"use client";

// lib/useAlerts.ts
// Hook React pour la gestion centralisée des alertes
// Agrège toutes les sources et fournit les actions

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    Alert,
    AlertSummary,
    AlertPriority,
    AlertSource,
    AlertStatus,
    PRIORITY_CONFIG,
    calculateSummary,
    sortAlerts,
    filterByPriority,
    filterBySource,
    getUnacknowledged,
    createJ90Alert,
    createJ30Alert,
    createExpiredAlert,
    createAntiTheftAlert,
    createHSEIncidentAlert,
} from './alertsSystem';

// ═══════════════════════════════════════════════════════════════════════
// MOCK ALERTS DATA
// ═══════════════════════════════════════════════════════════════════════

const MOCK_ALERTS: Alert[] = [
    // J+1 - Expiré (CRITICAL)
    {
        id: 'AL-EXP-001',
        source: 'TRAINING',
        priority: 'CRITICAL',
        status: 'NEW',
        title: '🚨 ACCÈS BLOQUÉ',
        message: 'Jean Mutombo - HSE-IND expiré depuis 5 jour(s)!',
        icon: '🚨',
        color: 'red',
        createdAt: new Date('2026-01-09T08:00:00'),
        metadata: {
            agentId: 'A002',
            agentName: 'Jean Mutombo',
            moduleCode: 'HSE-IND',
            permitId: 'PRM-A002-HSE-IND',
            daysRemaining: -5,
            actionRequired: 'AGENT NON AUTORISÉ SUR SITE',
            link: '/permits?agent=A002&status=blocked',
        },
        companyId: 'c1',
    },
    // J-30 - Critique (HIGH)
    {
        id: 'AL-J30-001',
        source: 'TRAINING',
        priority: 'HIGH',
        status: 'NEW',
        title: '⚠️ URGENT: Expiration imminente',
        message: 'Marie Kasongo - HSE-HAU expire dans 18 jours!',
        icon: '⚠️',
        color: 'orange',
        createdAt: new Date('2026-01-09T07:00:00'),
        metadata: {
            agentId: 'A003',
            agentName: 'Marie Kasongo',
            moduleCode: 'HSE-HAU',
            permitId: 'PRM-A003-HSE-HAU',
            daysRemaining: 18,
            actionRequired: 'PROGRAMMER FORMATION',
            link: '/planning?agent=A003',
        },
        companyId: 'c1',
    },
    // Anti-Theft (HIGH)
    {
        id: 'AL-THEFT-001',
        source: 'ASSETFORCE',
        priority: 'HIGH',
        status: 'NEW',
        title: '⚠️ Consommation suspecte',
        message: 'FUEL: 750L (standard: 500L) - Déviation +50%',
        icon: '⚠️',
        color: 'orange',
        createdAt: new Date('2026-01-09T06:30:00'),
        metadata: {
            agentId: 'OP-003',
            agentName: 'Pierre Kabongo',
            impactAmount: 375,
            actionRequired: 'Enquête requise',
            link: '/watchtower/assetforce',
        },
        companyId: 'c1',
    },
    // J-90 - Planification (MEDIUM)
    {
        id: 'AL-J90-001',
        source: 'TRAINING',
        priority: 'MEDIUM',
        status: 'ACKNOWLEDGED',
        title: '📅 Recyclage à planifier',
        message: 'Patrick Ilunga - HSE-CON expire dans 75 jours',
        icon: '📅',
        color: 'amber',
        createdAt: new Date('2026-01-08T10:00:00'),
        acknowledgedAt: new Date('2026-01-08T14:00:00'),
        acknowledgedBy: 'supervisor-01',
        metadata: {
            agentId: 'A004',
            agentName: 'Patrick Ilunga',
            moduleCode: 'HSE-CON',
            permitId: 'PRM-A004-HSE-CON',
            daysRemaining: 75,
            actionRequired: 'Planifier session',
            link: '/planning?agent=A004',
        },
        companyId: 'c1',
    },
    // HSE Incident (MEDIUM)
    {
        id: 'AL-HSE-001',
        source: 'HSE',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        title: '🦺 Incident Near Miss',
        message: 'Sévérité 2/5 - Zone A Extraction',
        icon: '🦺',
        color: 'amber',
        createdAt: new Date('2026-01-08T15:00:00'),
        metadata: {
            incidentId: 'INC-001',
            actionRequired: 'Investigation en cours',
            link: '/hse/incidents/INC-001',
        },
        companyId: 'c1',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useAlerts
// ═══════════════════════════════════════════════════════════════════════

interface UseAlertsOptions {
    companyId?: string;
    autoRefresh?: boolean;
    refreshInterval?: number; // ms
}

export function useAlerts(options: UseAlertsOptions = {}) {
    const { companyId = 'c1', autoRefresh = false, refreshInterval = 30000 } = options;

    const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
    const [selectedPriority, setSelectedPriority] = useState<AlertPriority | 'ALL'>('ALL');
    const [selectedSource, setSelectedSource] = useState<AlertSource | 'ALL'>('ALL');

    // Filtrer par company
    const companyAlerts = useMemo(() => {
        return alerts.filter(a => a.companyId === companyId);
    }, [alerts, companyId]);

    // Appliquer les filtres
    const filteredAlerts = useMemo(() => {
        let result = companyAlerts;

        if (selectedPriority !== 'ALL') {
            result = filterByPriority(result, selectedPriority);
        }

        if (selectedSource !== 'ALL') {
            result = filterBySource(result, selectedSource);
        }

        return sortAlerts(result);
    }, [companyAlerts, selectedPriority, selectedSource]);

    // Résumé
    const summary = useMemo(() => {
        return calculateSummary(companyAlerts);
    }, [companyAlerts]);

    // Alertes non acquittées
    const unacknowledgedAlerts = useMemo(() => {
        return getUnacknowledged(companyAlerts);
    }, [companyAlerts]);

    // Compteur critique pour badge
    const criticalCount = useMemo(() => {
        return companyAlerts.filter(a =>
            a.priority === 'CRITICAL' && a.status === 'NEW'
        ).length;
    }, [companyAlerts]);

    /**
     * Acquitter une alerte
     */
    const acknowledgeAlert = useCallback((alertId: string, userId: string) => {
        setAlerts(prev => prev.map(a => {
            if (a.id === alertId) {
                return {
                    ...a,
                    status: 'ACKNOWLEDGED' as AlertStatus,
                    acknowledgedAt: new Date(),
                    acknowledgedBy: userId,
                };
            }
            return a;
        }));
    }, []);

    /**
     * Marquer comme en cours
     */
    const markInProgress = useCallback((alertId: string) => {
        setAlerts(prev => prev.map(a => {
            if (a.id === alertId) {
                return { ...a, status: 'IN_PROGRESS' as AlertStatus };
            }
            return a;
        }));
    }, []);

    /**
     * Résoudre une alerte
     */
    const resolveAlert = useCallback((alertId: string, userId: string) => {
        setAlerts(prev => prev.map(a => {
            if (a.id === alertId) {
                return {
                    ...a,
                    status: 'RESOLVED' as AlertStatus,
                    resolvedAt: new Date(),
                    resolvedBy: userId,
                };
            }
            return a;
        }));
    }, []);

    /**
     * Rejeter une alerte
     */
    const dismissAlert = useCallback((alertId: string) => {
        setAlerts(prev => prev.map(a => {
            if (a.id === alertId) {
                return { ...a, status: 'DISMISSED' as AlertStatus };
            }
            return a;
        }));
    }, []);

    /**
     * Ajouter une nouvelle alerte
     */
    const addAlert = useCallback((alert: Alert) => {
        setAlerts(prev => [alert, ...prev]);
    }, []);

    /**
     * Créer alerte J-90
     */
    const createJ90 = useCallback((
        agentId: string,
        agentName: string,
        moduleCode: string,
        permitId: string,
        expiryDate: Date
    ) => {
        const alert = createJ90Alert(agentId, agentName, moduleCode, permitId, expiryDate, companyId);
        addAlert(alert);
        return alert;
    }, [companyId, addAlert]);

    /**
     * Créer alerte J-30
     */
    const createJ30 = useCallback((
        agentId: string,
        agentName: string,
        moduleCode: string,
        permitId: string,
        expiryDate: Date
    ) => {
        const alert = createJ30Alert(agentId, agentName, moduleCode, permitId, expiryDate, companyId);
        addAlert(alert);
        return alert;
    }, [companyId, addAlert]);

    /**
     * Créer alerte expirée
     */
    const createExpired = useCallback((
        agentId: string,
        agentName: string,
        moduleCode: string,
        permitId: string,
        expiryDate: Date
    ) => {
        const alert = createExpiredAlert(agentId, agentName, moduleCode, permitId, expiryDate, companyId);
        addAlert(alert);
        return alert;
    }, [companyId, addAlert]);

    return {
        // Data
        alerts: filteredAlerts,
        allAlerts: companyAlerts,
        unacknowledgedAlerts,
        summary,
        criticalCount,

        // Filters
        selectedPriority,
        setSelectedPriority,
        selectedSource,
        setSelectedSource,

        // Config
        priorityConfig: PRIORITY_CONFIG,

        // Actions
        acknowledgeAlert,
        markInProgress,
        resolveAlert,
        dismissAlert,
        addAlert,
        createJ90,
        createJ30,
        createExpired,
    };
}
