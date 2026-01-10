"use client";

// lib/useFinancialTicker.ts
// Hook React pour Bandeau Ticker Financier
// Temps réel avec impacts agrégés de tous les modules

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    FinancialImpact,
    ImpactSource,
    TickerItem,
    FinancialSummary,
    SOURCE_CONFIG,
    IMPACT_PRESETS,
    createFinancialImpact,
    impactToTickerItem,
    calculateFinancialSummary,
    generateTickerItems,
    generateNetImpactTicker,
    formatAmount,
    getImpactTypeConfig,
} from './financialTicker';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const now = new Date();
const MOCK_IMPACTS: FinancialImpact[] = [
    {
        id: 'FI-001',
        source: 'PRODUCTION',
        type: 'GAIN',
        amount: 125000,
        currency: 'USD',
        description: '+500t vs cible journalière',
        timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        period: 'DAILY',
        companyId: 'c1',
    },
    {
        id: 'FI-002',
        source: 'ANTI_THEFT',
        type: 'LOSS',
        amount: 4500,
        currency: 'USD',
        description: 'Déviation fuel CAT-992 suspecte',
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        period: 'REALTIME',
        companyId: 'c1',
        metadata: { equipmentId: 'CAT-992' },
    },
    {
        id: 'FI-003',
        source: 'MAINTENANCE',
        type: 'SAVING',
        amount: 8500,
        currency: 'USD',
        description: 'PM preventive vs breakdown',
        timestamp: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        period: 'DAILY',
        companyId: 'c1',
    },
    {
        id: 'FI-004',
        source: 'TRAINING',
        type: 'COST',
        amount: 12000,
        currency: 'USD',
        description: 'Sessions recyclage HSE-HAU',
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        period: 'DAILY',
        companyId: 'c1',
    },
    {
        id: 'FI-005',
        source: 'HSE_INCIDENT',
        type: 'LOSS',
        amount: 2500,
        currency: 'USD',
        description: 'Near Miss Zone B - Investigation',
        timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000),
        period: 'REALTIME',
        companyId: 'c1',
        metadata: { incidentId: 'INC-042' },
    },
    {
        id: 'FI-006',
        source: 'ENERGY',
        type: 'SAVING',
        amount: 3200,
        currency: 'USD',
        description: 'Optimisation shift nuit',
        timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000),
        period: 'DAILY',
        companyId: 'c1',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useFinancialTicker
// ═══════════════════════════════════════════════════════════════════════

interface UseFinancialTickerOptions {
    companyId?: string;
    scrollSpeed?: number; // ms entre chaque item
    autoRefresh?: boolean;
}

export function useFinancialTicker(options: UseFinancialTickerOptions = {}) {
    const { companyId = 'c1', scrollSpeed = 5000, autoRefresh = true } = options;

    const [impacts, setImpacts] = useState<FinancialImpact[]>(MOCK_IMPACTS);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Filtrer par company
    const companyImpacts = useMemo(() => {
        return impacts
            .filter(i => i.companyId === companyId)
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }, [impacts, companyId]);

    // Résumé financier
    const summary = useMemo((): FinancialSummary => {
        return calculateFinancialSummary(companyImpacts);
    }, [companyImpacts]);

    // Items du ticker
    const tickerItems = useMemo((): TickerItem[] => {
        const items = generateTickerItems(companyImpacts);
        const netItem = generateNetImpactTicker(summary);
        return [netItem, ...items];
    }, [companyImpacts, summary]);

    // Item actuel
    const currentItem = useMemo(() => {
        if (tickerItems.length === 0) return null;
        return tickerItems[currentIndex % tickerItems.length];
    }, [tickerItems, currentIndex]);

    // Auto-scroll
    useEffect(() => {
        if (isPaused || tickerItems.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % tickerItems.length);
        }, scrollSpeed);

        return () => clearInterval(interval);
    }, [isPaused, tickerItems.length, scrollSpeed]);

    /**
     * Ajoute un nouvel impact
     */
    const addImpact = useCallback((impact: Omit<FinancialImpact, 'id' | 'timestamp'>) => {
        const newImpact: FinancialImpact = {
            ...impact,
            id: `FI-${Date.now()}`,
            timestamp: new Date(),
        };
        setImpacts(prev => [newImpact, ...prev]);
    }, []);

    /**
     * Utilise un preset d'impact
     */
    const usePreset = useCallback(<K extends keyof typeof IMPACT_PRESETS>(
        preset: K,
        ...args: Parameters<typeof IMPACT_PRESETS[K]>
    ) => {
        const impact = (IMPACT_PRESETS[preset] as (...args: never[]) => FinancialImpact)(...args);
        setImpacts(prev => [impact, ...prev]);
        return impact;
    }, []);

    /**
     * Pause/Resume le défilement
     */
    const togglePause = useCallback(() => {
        setIsPaused(prev => !prev);
    }, []);

    /**
     * Aller à l'item suivant/précédent
     */
    const next = useCallback(() => {
        setCurrentIndex(prev => (prev + 1) % tickerItems.length);
    }, [tickerItems.length]);

    const previous = useCallback(() => {
        setCurrentIndex(prev => (prev - 1 + tickerItems.length) % tickerItems.length);
    }, [tickerItems.length]);

    /**
     * Filtrer par source
     */
    const getBySource = useCallback((source: ImpactSource) => {
        return companyImpacts.filter(i => i.source === source);
    }, [companyImpacts]);

    /**
     * Top pertes
     */
    const topLosses = useMemo(() => {
        return companyImpacts
            .filter(i => i.type === 'LOSS' || i.type === 'COST')
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
    }, [companyImpacts]);

    /**
     * Top gains
     */
    const topGains = useMemo(() => {
        return companyImpacts
            .filter(i => i.type === 'GAIN' || i.type === 'SAVING')
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);
    }, [companyImpacts]);

    return {
        // Ticker
        tickerItems,
        currentItem,
        currentIndex,
        isPaused,

        // Data
        impacts: companyImpacts,
        summary,
        topLosses,
        topGains,

        // Actions
        addImpact,
        usePreset,
        togglePause,
        next,
        previous,

        // Queries
        getBySource,

        // Helpers
        formatAmount,

        // Config
        sourceConfig: SOURCE_CONFIG,
        getImpactTypeConfig,
        presets: IMPACT_PRESETS,
    };
}
