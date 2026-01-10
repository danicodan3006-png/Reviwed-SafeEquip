"use client";

// lib/useDynamicTargets.ts
// Hook React pour la gestion des Cibles Dynamiques
// CRUD targets + progression + leaderboard

import { useState, useCallback, useMemo } from 'react';
import { startOfMonth, endOfMonth } from 'date-fns';
import {
    Target,
    TargetProgress,
    TeamPerformance,
    MetricType,
    TargetPeriod,
    METRIC_CONFIG,
    TEAMS,
    createTarget,
    getActiveTarget,
    getTargetHistory,
    calculateProgress,
    generateLeaderboard,
    getStatusConfig,
} from './dynamicTargets';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const MOCK_TARGETS: Target[] = [
    {
        id: 'TGT-001',
        teamId: 'team-extraction-a',
        teamName: 'Extraction Alpha',
        metric: 'TONNAGE',
        value: 150000,
        unit: 't',
        period: 'MONTHLY',
        effectiveFrom: new Date('2026-01-01'),
        createdBy: 'MGR-001',
        createdAt: new Date('2026-01-01'),
        companyId: 'c1',
        version: 1,
    },
    {
        id: 'TGT-002',
        teamId: 'team-extraction-a',
        teamName: 'Extraction Alpha',
        metric: 'SAFETY_SCORE',
        value: 95,
        unit: '%',
        period: 'MONTHLY',
        effectiveFrom: new Date('2026-01-01'),
        createdBy: 'MGR-001',
        createdAt: new Date('2026-01-01'),
        companyId: 'c1',
        version: 1,
    },
    {
        id: 'TGT-003',
        teamId: 'team-maint-heavy',
        teamName: 'Maintenance Engins',
        metric: 'AVAILABILITY',
        value: 85,
        unit: '%',
        period: 'MONTHLY',
        effectiveFrom: new Date('2026-01-01'),
        createdBy: 'MGR-001',
        createdAt: new Date('2026-01-01'),
        companyId: 'c1',
        version: 1,
    },
    {
        id: 'TGT-004',
        teamId: 'team-maint-heavy',
        teamName: 'Maintenance Engins',
        metric: 'MTBF',
        value: 120,
        unit: 'h',
        period: 'MONTHLY',
        effectiveFrom: new Date('2026-01-01'),
        createdBy: 'MGR-001',
        createdAt: new Date('2026-01-01'),
        companyId: 'c1',
        version: 1,
    },
    {
        id: 'TGT-005',
        teamId: 'team-transport',
        teamName: 'Transport',
        metric: 'CYCLES',
        value: 4500,
        unit: '',
        period: 'MONTHLY',
        effectiveFrom: new Date('2026-01-01'),
        createdBy: 'MGR-001',
        createdAt: new Date('2026-01-01'),
        companyId: 'c1',
        version: 1,
    },
];

// Valeurs actuelles simulées
const MOCK_CURRENT_VALUES: Record<string, Record<MetricType, number>> = {
    'team-extraction-a': {
        TONNAGE: 98500,
        PRODUCTION_BCM: 68000,
        AVAILABILITY: 0,
        MTBF: 0,
        CYCLES: 0,
        FUEL_EFFICIENCY: 0,
        COST_PER_TON: 0,
        SAFETY_SCORE: 97,
    },
    'team-extraction-b': {
        TONNAGE: 87000,
        PRODUCTION_BCM: 60000,
        AVAILABILITY: 0,
        MTBF: 0,
        CYCLES: 0,
        FUEL_EFFICIENCY: 0,
        COST_PER_TON: 0,
        SAFETY_SCORE: 94,
    },
    'team-maint-heavy': {
        TONNAGE: 0,
        PRODUCTION_BCM: 0,
        AVAILABILITY: 88,
        MTBF: 135,
        CYCLES: 0,
        FUEL_EFFICIENCY: 0,
        COST_PER_TON: 0,
        SAFETY_SCORE: 100,
    },
    'team-transport': {
        TONNAGE: 0,
        PRODUCTION_BCM: 0,
        AVAILABILITY: 0,
        MTBF: 0,
        CYCLES: 2800,
        FUEL_EFFICIENCY: 0.75,
        COST_PER_TON: 0,
        SAFETY_SCORE: 96,
    },
};

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useDynamicTargets
// ═══════════════════════════════════════════════════════════════════════

interface UseDynamicTargetsOptions {
    companyId?: string;
}

export function useDynamicTargets(options: UseDynamicTargetsOptions = {}) {
    const { companyId = 'c1' } = options;

    const [targets, setTargets] = useState<Target[]>(MOCK_TARGETS);
    const [currentValues, setCurrentValues] = useState(MOCK_CURRENT_VALUES);
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState<TargetPeriod>('MONTHLY');

    // Période actuelle
    const periodDates = useMemo(() => {
        const now = new Date();
        return {
            start: startOfMonth(now),
            end: endOfMonth(now),
        };
    }, []);

    // Filtrer par company
    const companyTargets = useMemo(() => {
        return targets.filter(t => t.companyId === companyId);
    }, [targets, companyId]);

    /**
     * Obtient la cible active pour une équipe/métrique
     */
    const getActive = useCallback((teamId: string, metric: MetricType) => {
        return getActiveTarget(companyTargets, teamId, metric);
    }, [companyTargets]);

    /**
     * Obtient l'historique d'une cible
     */
    const getHistory = useCallback((teamId: string, metric: MetricType) => {
        return getTargetHistory(companyTargets, teamId, metric);
    }, [companyTargets]);

    /**
     * Crée ou met à jour une cible (préserve l'historique)
     */
    const upsertTarget = useCallback((
        teamId: string,
        metric: MetricType,
        value: number,
        userId: string,
        notes?: string
    ) => {
        const team = TEAMS.find(t => t.id === teamId);
        if (!team) return null;

        // Fermer l'ancienne cible si elle existe
        const existingTarget = getActiveTarget(companyTargets, teamId, metric);

        if (existingTarget) {
            setTargets(prev => prev.map(t => {
                if (t.id === existingTarget.id) {
                    return { ...t, effectiveTo: new Date() };
                }
                return t;
            }));
        }

        // Créer la nouvelle cible
        const newTarget = createTarget(
            teamId,
            team.name,
            metric,
            value,
            selectedPeriod,
            userId,
            companyId,
            existingTarget?.id,
            notes
        );

        setTargets(prev => [...prev, newTarget]);

        return newTarget;
    }, [companyTargets, companyId, selectedPeriod]);

    /**
     * Met à jour une valeur actuelle (simulation)
     */
    const updateCurrentValue = useCallback((
        teamId: string,
        metric: MetricType,
        value: number
    ) => {
        setCurrentValues(prev => ({
            ...prev,
            [teamId]: {
                ...(prev[teamId] || {}),
                [metric]: value,
            },
        }));
    }, []);

    /**
     * Calcule la progression pour une équipe
     */
    const getTeamProgress = useCallback((teamId: string): TargetProgress[] => {
        const teamTargets = companyTargets.filter(t => t.teamId === teamId);
        const teamValues = currentValues[teamId] || {};

        const progresses: TargetProgress[] = [];
        const seenMetrics = new Set<MetricType>();

        for (const target of teamTargets) {
            if (seenMetrics.has(target.metric)) continue;

            const activeTarget = getActiveTarget(teamTargets, teamId, target.metric);
            if (activeTarget && teamValues[target.metric] !== undefined) {
                const progress = calculateProgress(
                    activeTarget,
                    teamValues[target.metric],
                    periodDates.start,
                    periodDates.end
                );
                progresses.push(progress);
                seenMetrics.add(target.metric);
            }
        }

        return progresses;
    }, [companyTargets, currentValues, periodDates]);

    /**
     * Leaderboard global
     */
    const leaderboard = useMemo((): TeamPerformance[] => {
        return generateLeaderboard(
            TEAMS,
            companyTargets,
            currentValues,
            periodDates.start,
            periodDates.end
        );
    }, [companyTargets, currentValues, periodDates]);

    /**
     * Top performer
     */
    const topPerformer = useMemo(() => {
        return leaderboard[0] || null;
    }, [leaderboard]);

    /**
     * Impact ticker total
     */
    const totalTickerImpact = useMemo(() => {
        return leaderboard.reduce((sum, t) => sum + t.tickerImpact, 0);
    }, [leaderboard]);

    return {
        // Data
        targets: companyTargets,
        currentValues,
        leaderboard,
        topPerformer,
        totalTickerImpact,

        // Selection
        selectedTeamId,
        setSelectedTeamId,
        selectedPeriod,
        setSelectedPeriod,

        // Period
        periodDates,

        // Actions
        upsertTarget,
        updateCurrentValue,

        // Queries
        getActive,
        getHistory,
        getTeamProgress,

        // Config
        teams: TEAMS,
        metricConfig: METRIC_CONFIG,
        getStatusConfig,
    };
}
