"use client";

// lib/useMasterCaution.ts
// Hook React pour Master Caution
// Monitoring score global et alertes critiques

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    MasterCautionStatus,
    MasterCautionAlert,
    ScoreComponent,
    ScoreCategory,
    CautionLevel,
    CAUTION_THRESHOLDS,
    CATEGORY_WEIGHTS,
    calculateGlobalScore,
    getCautionLevel,
    isMasterCautionTriggered,
    createMasterCautionStatus,
    getCautionLevelConfig,
    getMasterCautionMessage,
} from './masterCaution';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const MOCK_STATUSES: MasterCautionStatus[] = [
    {
        id: 'MCS-TEAM-extraction-a',
        entityType: 'TEAM',
        entityId: 'extraction-a',
        entityName: 'Extraction Alpha',
        globalScore: 78,
        cautionLevel: 'YELLOW',
        components: [
            { category: 'TRAINING', value: 82, weight: 25, trend: 'UP', lastUpdate: new Date() },
            { category: 'HSE', value: 75, weight: 30, trend: 'STABLE', lastUpdate: new Date() },
            { category: 'PERFORMANCE', value: 85, weight: 20, trend: 'UP', lastUpdate: new Date() },
            { category: 'COMPLIANCE', value: 70, weight: 15, trend: 'DOWN', lastUpdate: new Date() },
            { category: 'ENVIRONMENTAL', value: 72, weight: 10, trend: 'STABLE', lastUpdate: new Date() },
        ],
        activeAlerts: [],
        previousScore: 75,
        scoreTrend: 'IMPROVING',
        companyId: 'c1',
        lastCalculated: new Date(),
    },
    {
        id: 'MCS-TEAM-maintenance',
        entityType: 'TEAM',
        entityId: 'maintenance',
        entityName: 'Maintenance Engins',
        globalScore: 55,
        cautionLevel: 'CRITICAL',
        components: [
            { category: 'TRAINING', value: 65, weight: 25, trend: 'DOWN', lastUpdate: new Date() },
            { category: 'HSE', value: 48, weight: 30, trend: 'DOWN', lastUpdate: new Date() },
            { category: 'PERFORMANCE', value: 60, weight: 20, trend: 'STABLE', lastUpdate: new Date() },
            { category: 'COMPLIANCE', value: 55, weight: 15, trend: 'DOWN', lastUpdate: new Date() },
            { category: 'ENVIRONMENTAL', value: 50, weight: 10, trend: 'DOWN', lastUpdate: new Date() },
        ],
        activeAlerts: [
            {
                id: 'MC-HSE-1',
                level: 'CRITICAL',
                category: 'HSE',
                score: 48,
                threshold: 50,
                message: '🦺 HSE: Score critique 48%',
                recommendation: 'Renforcer les contrôles sécurité',
                createdAt: new Date(),
            },
        ],
        previousScore: 62,
        scoreTrend: 'DECLINING',
        companyId: 'c1',
        lastCalculated: new Date(),
    },
    {
        id: 'MCS-COMPANY-c1',
        entityType: 'COMPANY',
        entityId: 'c1',
        entityName: 'MMG Kinsevere',
        globalScore: 72,
        cautionLevel: 'YELLOW',
        components: [
            { category: 'TRAINING', value: 78, weight: 25, trend: 'UP', lastUpdate: new Date() },
            { category: 'HSE', value: 68, weight: 30, trend: 'STABLE', lastUpdate: new Date() },
            { category: 'PERFORMANCE', value: 75, weight: 20, trend: 'UP', lastUpdate: new Date() },
            { category: 'COMPLIANCE', value: 72, weight: 15, trend: 'STABLE', lastUpdate: new Date() },
            { category: 'ENVIRONMENTAL', value: 70, weight: 10, trend: 'UP', lastUpdate: new Date() },
        ],
        activeAlerts: [],
        previousScore: 70,
        scoreTrend: 'IMPROVING',
        companyId: 'c1',
        lastCalculated: new Date(),
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useMasterCaution
// ═══════════════════════════════════════════════════════════════════════

interface UseMasterCautionOptions {
    companyId?: string;
    autoRefresh?: boolean;
}

export function useMasterCaution(options: UseMasterCautionOptions = {}) {
    const { companyId = 'c1', autoRefresh = true } = options;

    const [statuses, setStatuses] = useState<MasterCautionStatus[]>(MOCK_STATUSES);
    const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<Set<string>>(new Set());

    // Filtrer par company
    const companyStatuses = useMemo(() => {
        return statuses.filter(s => s.companyId === companyId);
    }, [statuses, companyId]);

    // Statuts en Master Caution (< 60%)
    const criticalStatuses = useMemo(() => {
        return companyStatuses.filter(s => isMasterCautionTriggered(s.globalScore));
    }, [companyStatuses]);

    // Statut global de la company
    const companyStatus = useMemo(() => {
        return companyStatuses.find(s => s.entityType === 'COMPANY');
    }, [companyStatuses]);

    // Y a-t-il un Master Caution actif?
    const hasMasterCaution = useMemo(() => {
        return criticalStatuses.length > 0;
    }, [criticalStatuses]);

    // Toutes les alertes actives non acquittées
    const activeAlerts = useMemo(() => {
        return companyStatuses
            .flatMap(s => s.activeAlerts)
            .filter(a => !acknowledgedAlerts.has(a.id));
    }, [companyStatuses, acknowledgedAlerts]);

    // Message Master Caution principal
    const masterCautionMessage = useMemo(() => {
        if (criticalStatuses.length === 0) return null;
        const worst = criticalStatuses.sort((a, b) => a.globalScore - b.globalScore)[0];
        return getMasterCautionMessage(worst);
    }, [criticalStatuses]);

    /**
     * Met à jour les scores d'une entité
     */
    const updateScores = useCallback((
        entityId: string,
        entityType: MasterCautionStatus['entityType'],
        newComponents: Partial<Record<ScoreCategory, number>>
    ) => {
        setStatuses(prev => prev.map(s => {
            if (s.entityId === entityId && s.entityType === entityType) {
                const updatedComponents = s.components.map(c => {
                    if (newComponents[c.category] !== undefined) {
                        const newValue = newComponents[c.category]!;
                        const trend = newValue > c.value ? 'UP' : newValue < c.value ? 'DOWN' : 'STABLE';
                        return { ...c, value: newValue, trend: trend as 'UP' | 'DOWN' | 'STABLE', lastUpdate: new Date() };
                    }
                    return c;
                });

                return createMasterCautionStatus(
                    entityType,
                    entityId,
                    s.entityName,
                    updatedComponents,
                    s.globalScore,
                    s.companyId
                );
            }
            return s;
        }));
    }, []);

    /**
     * Acquitte une alerte
     */
    const acknowledgeAlert = useCallback((alertId: string, userId: string) => {
        setAcknowledgedAlerts(prev => new Set([...prev, alertId]));
    }, []);

    /**
     * Obtient le statut d'une entité
     */
    const getStatus = useCallback((entityId: string, entityType: MasterCautionStatus['entityType']) => {
        return statuses.find(s => s.entityId === entityId && s.entityType === entityType) || null;
    }, [statuses]);

    /**
     * Simule une dégradation (pour test)
     */
    const simulateDegradation = useCallback((entityId: string, category: ScoreCategory, drop: number) => {
        setStatuses(prev => prev.map(s => {
            if (s.entityId === entityId) {
                const updatedComponents = s.components.map(c => {
                    if (c.category === category) {
                        return { ...c, value: Math.max(0, c.value - drop), trend: 'DOWN' as const, lastUpdate: new Date() };
                    }
                    return c;
                });

                return createMasterCautionStatus(
                    s.entityType,
                    entityId,
                    s.entityName,
                    updatedComponents,
                    s.globalScore,
                    s.companyId
                );
            }
            return s;
        }));
    }, []);

    return {
        // Data
        statuses: companyStatuses,
        criticalStatuses,
        companyStatus,
        activeAlerts,

        // Flags
        hasMasterCaution,
        masterCautionMessage,

        // Actions
        updateScores,
        acknowledgeAlert,
        simulateDegradation,

        // Queries
        getStatus,

        // Config
        thresholds: CAUTION_THRESHOLDS,
        categoryWeights: CATEGORY_WEIGHTS,
        getCautionLevelConfig,
        isMasterCautionTriggered,
    };
}
