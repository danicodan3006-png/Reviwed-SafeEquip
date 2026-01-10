"use client";

// lib/useEnviroGuard.ts
// Hook React pour Enviro-Guard
// Monitoring environnemental temps réel

import { useState, useCallback, useMemo } from 'react';
import {
    EnvironmentalReading,
    EnvironmentalMetric,
    EnviroTrigger,
    EnviroReport,
    ComplianceStatus,
    ENVIRONMENTAL_LIMITS,
    METRIC_CONFIG,
    checkCompliance,
    generateTrigger,
    analyzeTrend,
    generateEnviroReport,
    getComplianceConfig,
} from './enviroGuard';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const now = new Date();
const MOCK_READINGS: EnvironmentalReading[] = [
    { id: 'R001', metric: 'AIR_EMISSIONS', value: 125, unit: 'mg/m³', location: 'Stack A', timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000), companyId: 'c1' },
    { id: 'R002', metric: 'AIR_EMISSIONS', value: 142, unit: 'mg/m³', location: 'Stack A', timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000), companyId: 'c1' },
    { id: 'R003', metric: 'WATER_DISCHARGE', value: 35, unit: 'mg/L', location: 'Outlet 1', timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000), companyId: 'c1' },
    { id: 'R004', metric: 'WATER_USAGE', value: 4200, unit: 'm³', location: 'Site', timestamp: now, companyId: 'c1' },
    { id: 'R005', metric: 'ENERGY_USAGE', value: 45000, unit: 'kWh', location: 'Site', timestamp: now, companyId: 'c1' },
    { id: 'R006', metric: 'DUST_LEVEL', value: 8.5, unit: 'mg/m³', location: 'Pit Area', timestamp: now, companyId: 'c1' },
    { id: 'R007', metric: 'NOISE_LEVEL', value: 78, unit: 'dB', location: 'Processing', timestamp: now, companyId: 'c1' },
];

const MOCK_TRIGGERS: EnviroTrigger[] = [
    {
        id: 'ENV-AIR-001',
        type: 'THRESHOLD',
        metric: 'AIR_EMISSIONS',
        condition: 'Émissions Air > 80% limite',
        threshold: 150,
        currentValue: 142,
        status: 'WARNING',
        triggeredAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        message: '⚠️ Attention: 95% de la limite atteint',
        actions: ['Surveiller de près', 'Préparer mesures correctives'],
        acknowledged: false,
        companyId: 'c1',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useEnviroGuard
// ═══════════════════════════════════════════════════════════════════════

interface UseEnviroGuardOptions {
    companyId?: string;
}

export function useEnviroGuard(options: UseEnviroGuardOptions = {}) {
    const { companyId = 'c1' } = options;

    const [readings, setReadings] = useState<EnvironmentalReading[]>(MOCK_READINGS);
    const [triggers, setTriggers] = useState<EnviroTrigger[]>(MOCK_TRIGGERS);
    const [selectedMetric, setSelectedMetric] = useState<EnvironmentalMetric | 'ALL'>('ALL');

    // Filtrer par company
    const companyReadings = useMemo(() => {
        let filtered = readings.filter(r => r.companyId === companyId);
        if (selectedMetric !== 'ALL') {
            filtered = filtered.filter(r => r.metric === selectedMetric);
        }
        return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }, [readings, companyId, selectedMetric]);

    // Triggers actifs
    const activeTriggers = useMemo(() => {
        return triggers.filter(t => t.companyId === companyId && !t.acknowledged);
    }, [triggers, companyId]);

    // Conformité globale
    const complianceStatus = useMemo(() => {
        const latestByMetric = new Map<EnvironmentalMetric, EnvironmentalReading>();

        for (const reading of companyReadings) {
            if (!latestByMetric.has(reading.metric)) {
                latestByMetric.set(reading.metric, reading);
            }
        }

        const statuses: { metric: EnvironmentalMetric; status: ComplianceStatus; percentage: number }[] = [];

        for (const [metric, reading] of latestByMetric) {
            const compliance = checkCompliance(metric, reading.value);
            statuses.push({ metric, status: compliance.status, percentage: compliance.percentage });
        }

        // Statut global = le pire
        let overall: ComplianceStatus = 'COMPLIANT';
        for (const s of statuses) {
            if (s.status === 'CRITICAL') { overall = 'CRITICAL'; break; }
            if (s.status === 'NON_COMPLIANT' && overall !== 'CRITICAL') overall = 'NON_COMPLIANT';
            if (s.status === 'WARNING' && overall === 'COMPLIANT') overall = 'WARNING';
        }

        return { overall, details: statuses };
    }, [companyReadings]);

    // Rapport courant
    const currentReport = useMemo((): EnviroReport => {
        return generateEnviroReport(companyReadings, activeTriggers, 'Aujourd\'hui');
    }, [companyReadings, activeTriggers]);

    /**
     * Enregistre une nouvelle lecture
     */
    const recordReading = useCallback((
        metric: EnvironmentalMetric,
        value: number,
        location: string,
        sensorId?: string
    ): { reading: EnvironmentalReading; trigger: EnviroTrigger | null } => {
        const limit = ENVIRONMENTAL_LIMITS.find(l => l.metric === metric);

        const reading: EnvironmentalReading = {
            id: `R-${Date.now()}`,
            metric,
            value,
            unit: limit?.unit || '',
            location,
            sensorId,
            timestamp: new Date(),
            companyId,
        };

        setReadings(prev => [reading, ...prev]);

        // Générer trigger si nécessaire
        const trigger = generateTrigger(reading);
        if (trigger) {
            setTriggers(prev => [trigger, ...prev]);
        }

        return { reading, trigger };
    }, [companyId]);

    /**
     * Acquitte un trigger
     */
    const acknowledgeTrigger = useCallback((triggerId: string, userId: string) => {
        setTriggers(prev => prev.map(t => {
            if (t.id === triggerId) {
                return {
                    ...t,
                    acknowledged: true,
                    acknowledgedBy: userId,
                    acknowledgedAt: new Date(),
                };
            }
            return t;
        }));
    }, []);

    /**
     * Obtient les lectures par métrique
     */
    const getByMetric = useCallback((metric: EnvironmentalMetric) => {
        return companyReadings.filter(r => r.metric === metric);
    }, [companyReadings]);

    /**
     * Obtient la tendance pour une métrique
     */
    const getTrend = useCallback((metric: EnvironmentalMetric) => {
        return analyzeTrend(companyReadings, metric);
    }, [companyReadings]);

    /**
     * Vérifie la conformité d'une valeur
     */
    const checkValue = useCallback((metric: EnvironmentalMetric, value: number) => {
        return checkCompliance(metric, value);
    }, []);

    return {
        // Data
        readings: companyReadings,
        triggers: activeTriggers,
        complianceStatus,
        report: currentReport,

        // Filters
        selectedMetric,
        setSelectedMetric,

        // Actions
        recordReading,
        acknowledgeTrigger,

        // Queries
        getByMetric,
        getTrend,
        checkValue,

        // Config
        limits: ENVIRONMENTAL_LIMITS,
        metricConfig: METRIC_CONFIG,
        getComplianceConfig,
    };
}
