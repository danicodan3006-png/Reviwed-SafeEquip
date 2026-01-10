"use client";

// lib/useAntiTheft.ts
// Hook React pour le système Anti-Fraude
// Gestion des entrées de consommables et alertes

import { useState, useCallback, useMemo } from 'react';
import {
    processEntry,
    analyzeValue,
    analyzeTrend,
    generateAntiTheftReport,
    calculateTickerImpact,
    getThresholdConfig,
    ConsumableEntry,
    ConsumableType,
    AnomalyAlert,
    AnomalyFlag,
    CONSUMABLE_THRESHOLDS,
} from './antiTheftSystem';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const MOCK_ENTRIES: ConsumableEntry[] = [
    {
        id: 'CE-FUEL-1',
        type: 'FUEL',
        value: 520,
        unit: 'L',
        timestamp: new Date('2026-01-09T06:00:00'),
        shiftId: 'SHIFT-DAY-001',
        equipmentId: 'CAT-777-01',
        operatorId: 'OP-001',
        sectorId: 'ZONE-A',
        companyId: 'c1',
        anomalyFlag: 'NORMAL',
    },
    {
        id: 'CE-FUEL-2',
        type: 'FUEL',
        value: 750,
        unit: 'L',
        timestamp: new Date('2026-01-09T18:00:00'),
        shiftId: 'SHIFT-NIGHT-001',
        equipmentId: 'CAT-777-02',
        operatorId: 'OP-003',
        sectorId: 'ZONE-A',
        companyId: 'c1',
        anomalyFlag: 'SUSPICIOUS_HIGH',
        flaggedAt: new Date('2026-01-09T18:00:00'),
        flagReason: 'Déviation de +50% au-dessus du standard',
    },
    {
        id: 'CE-FUEL-3',
        type: 'FUEL',
        value: 890,
        unit: 'L',
        timestamp: new Date('2026-01-08T06:00:00'),
        shiftId: 'SHIFT-DAY-002',
        equipmentId: 'CAT-777-03',
        operatorId: 'OP-003',
        sectorId: 'ZONE-B',
        companyId: 'c1',
        anomalyFlag: 'CRITICAL',
        flaggedAt: new Date('2026-01-08T06:00:00'),
        flagReason: '⚠️ CRITIQUE: Déviation de +78%',
    },
];

const MOCK_ALERTS: AnomalyAlert[] = [];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useAntiTheft
// ═══════════════════════════════════════════════════════════════════════

export function useAntiTheft(companyId: string = 'c1') {
    const [entries, setEntries] = useState<ConsumableEntry[]>(MOCK_ENTRIES);
    const [alerts, setAlerts] = useState<AnomalyAlert[]>(MOCK_ALERTS);

    /**
     * Enregistre une nouvelle entrée de consommable
     * Règle: Ne JAMAIS bloquer, toujours enregistrer
     */
    const recordEntry = useCallback((
        type: ConsumableType,
        value: number,
        metadata: {
            shiftId: string;
            equipmentId: string;
            operatorId: string;
            sectorId: string;
            notes?: string;
        }
    ): { entry: ConsumableEntry; alert: AnomalyAlert | null } => {
        const result = processEntry(type, value, {
            ...metadata,
            companyId,
        });

        // Toujours enregistrer l'entrée (Règle Record & Alert)
        setEntries(prev => [result.entry, ...prev]);

        // Ajouter l'alerte si générée
        if (result.alert) {
            setAlerts(prev => [result.alert!, ...prev]);
        }

        return result;
    }, [companyId]);

    /**
     * Vérifie une valeur avant enregistrement (preview)
     */
    const previewValue = useCallback((type: ConsumableType, value: number) => {
        return analyzeValue(type, value);
    }, []);

    /**
     * Acquitte une alerte
     */
    const acknowledgeAlert = useCallback((alertId: string, userId: string) => {
        setAlerts(prev => prev.map(a => {
            if (a.id === alertId) {
                return {
                    ...a,
                    acknowledged: true,
                    acknowledgedBy: userId,
                    acknowledgedAt: new Date(),
                };
            }
            return a;
        }));
    }, []);

    /**
     * Marque une entrée comme examinée
     */
    const reviewEntry = useCallback((
        entryId: string,
        reviewerId: string,
        notes: string
    ) => {
        setEntries(prev => prev.map(e => {
            if (e.id === entryId) {
                return {
                    ...e,
                    reviewedBy: reviewerId,
                    reviewedAt: new Date(),
                    reviewNotes: notes,
                };
            }
            return e;
        }));
    }, []);

    /**
     * Obtient les entrées par type
     */
    const getEntriesByType = useCallback((type: ConsumableType) => {
        return entries.filter(e => e.type === type);
    }, [entries]);

    /**
     * Obtient les entrées suspectes
     */
    const getSuspiciousEntries = useCallback(() => {
        return entries.filter(e => e.anomalyFlag !== 'NORMAL');
    }, [entries]);

    /**
     * Obtient les alertes non acquittées
     */
    const unacknowledgedAlerts = useMemo(() => {
        return alerts.filter(a => !a.acknowledged);
    }, [alerts]);

    /**
     * Analyse des tendances par type
     */
    const getTrend = useCallback((type: ConsumableType, days: number = 30) => {
        return analyzeTrend(entries, type, days);
    }, [entries]);

    /**
     * Rapport anti-fraude global
     */
    const report = useMemo(() => {
        return generateAntiTheftReport(entries, alerts, companyId);
    }, [entries, alerts, companyId]);

    /**
     * Impacts pour le ticker financier
     */
    const tickerImpacts = useMemo(() => {
        return entries
            .filter(e => e.anomalyFlag !== 'NORMAL')
            .map(e => calculateTickerImpact(e))
            .filter(Boolean);
    }, [entries]);

    /**
     * Statistiques par flag
     */
    const statsByFlag = useMemo(() => {
        const stats: Record<AnomalyFlag, number> = {
            NORMAL: 0,
            SUSPICIOUS_HIGH: 0,
            SUSPICIOUS_LOW: 0,
            CRITICAL: 0,
        };
        entries.forEach(e => stats[e.anomalyFlag]++);
        return stats;
    }, [entries]);

    return {
        // Data
        entries,
        alerts,
        unacknowledgedAlerts,
        report,
        tickerImpacts,
        statsByFlag,

        // Configuration
        thresholds: CONSUMABLE_THRESHOLDS,
        getThresholdConfig,

        // Actions
        recordEntry,
        previewValue,
        acknowledgeAlert,
        reviewEntry,

        // Queries
        getEntriesByType,
        getSuspiciousEntries,
        getTrend,
    };
}
