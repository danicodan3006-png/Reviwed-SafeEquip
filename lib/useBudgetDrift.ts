"use client";

// lib/useBudgetDrift.ts
// Hook React pour la gestion des alertes de dérive budgétaire
// Monitoring temps réel + alertes + analyse tendances

import { useState, useCallback, useMemo } from 'date-fns';
import { startOfMonth, endOfMonth, startOfQuarter, endOfQuarter, startOfYear, endOfYear } from 'date-fns';
import {
    BudgetLine,
    BudgetCategory,
    DriftAlert,
    BudgetSummary,
    DriftLevel,
    CATEGORY_CONFIG,
    DRIFT_THRESHOLDS,
    calculateDriftLevel,
    generateDriftAlert,
    calculateBudgetSummary,
    getAllDriftAlerts,
    analyzeBudgetTrend,
    getDriftLevelConfig,
} from './budgetDriftAlert';

// Fix: import useState from react
import { useState as useReactState, useCallback as useReactCallback, useMemo as useReactMemo } from 'react';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const now = new Date();
const monthStart = startOfMonth(now);
const monthEnd = endOfMonth(now);

const MOCK_BUDGET_LINES: BudgetLine[] = [
    {
        id: 'BL-001',
        category: 'TRAINING_INTERNAL',
        name: 'Formations HSE Internes',
        allocatedBudget: 50000,
        spentAmount: 32000,
        commitedAmount: 8000,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
    {
        id: 'BL-002',
        category: 'TRAINING_EXTERNAL',
        name: 'Formations Spécialisées Externes',
        allocatedBudget: 25000,
        spentAmount: 22000,
        commitedAmount: 5000,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
    {
        id: 'BL-003',
        category: 'CERTIFICATIONS',
        name: 'Certifications & Licences',
        allocatedBudget: 15000,
        spentAmount: 8500,
        commitedAmount: 2000,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
    {
        id: 'BL-004',
        category: 'TRAINERS_SALARY',
        name: 'Salaires Formateurs',
        allocatedBudget: 35000,
        spentAmount: 28000,
        commitedAmount: 0,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
    {
        id: 'BL-005',
        category: 'MATERIALS',
        name: 'Matériel Pédagogique',
        allocatedBudget: 8000,
        spentAmount: 4200,
        commitedAmount: 1500,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
    {
        id: 'BL-006',
        category: 'TRAVEL',
        name: 'Déplacements Formation',
        allocatedBudget: 12000,
        spentAmount: 9800,
        commitedAmount: 3500,
        currency: 'USD',
        period: 'MONTHLY',
        companyId: 'c1',
        periodStart: monthStart,
        periodEnd: monthEnd,
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useBudgetDrift
// ═══════════════════════════════════════════════════════════════════════

interface UseBudgetDriftOptions {
    companyId?: string;
}

export function useBudgetDrift(options: UseBudgetDriftOptions = {}) {
    const { companyId = 'c1' } = options;

    const [budgetLines, setBudgetLines] = useReactState<BudgetLine[]>(MOCK_BUDGET_LINES);
    const [selectedCategory, setSelectedCategory] = useReactState<BudgetCategory | 'ALL'>('ALL');

    // Filtrer par company
    const companyBudgets = useReactMemo(() => {
        let filtered = budgetLines.filter(b => b.companyId === companyId);
        if (selectedCategory !== 'ALL') {
            filtered = filtered.filter(b => b.category === selectedCategory);
        }
        return filtered;
    }, [budgetLines, companyId, selectedCategory]);

    // Résumé global
    const summary = useReactMemo((): BudgetSummary => {
        return calculateBudgetSummary(companyBudgets);
    }, [companyBudgets]);

    // Toutes les alertes
    const alerts = useReactMemo((): DriftAlert[] => {
        return getAllDriftAlerts(companyBudgets);
    }, [companyBudgets]);

    // Alertes critiques
    const criticalAlerts = useReactMemo(() => {
        return alerts.filter(a => a.level === 'CRITICAL');
    }, [alerts]);

    // Par catégorie avec niveau de dérive
    const categorySummaries = useReactMemo(() => {
        return companyBudgets.map(line => {
            const drift = calculateDriftLevel(line);
            const config = CATEGORY_CONFIG[line.category];
            return {
                ...line,
                ...drift,
                config,
            };
        });
    }, [companyBudgets]);

    /**
     * Met à jour une dépense
     */
    const recordExpense = useReactCallback((
        budgetLineId: string,
        amount: number,
        type: 'SPENT' | 'COMMITED'
    ) => {
        setBudgetLines(prev => prev.map(b => {
            if (b.id === budgetLineId) {
                return {
                    ...b,
                    [type === 'SPENT' ? 'spentAmount' : 'commitedAmount']:
                        b[type === 'SPENT' ? 'spentAmount' : 'commitedAmount'] + amount,
                };
            }
            return b;
        }));
    }, []);

    /**
     * Convertit un engagement en dépense réelle
     */
    const convertCommitmentToSpent = useReactCallback((
        budgetLineId: string,
        amount: number
    ) => {
        setBudgetLines(prev => prev.map(b => {
            if (b.id === budgetLineId) {
                const actualAmount = Math.min(amount, b.commitedAmount);
                return {
                    ...b,
                    spentAmount: b.spentAmount + actualAmount,
                    commitedAmount: b.commitedAmount - actualAmount,
                };
            }
            return b;
        }));
    }, []);

    /**
     * Ajuste le budget alloué (rallonge ou réduction)
     */
    const adjustBudget = useReactCallback((
        budgetLineId: string,
        newAmount: number,
        reason: string
    ) => {
        setBudgetLines(prev => prev.map(b => {
            if (b.id === budgetLineId) {
                return { ...b, allocatedBudget: newAmount };
            }
            return b;
        }));
        // TODO: Logger l'ajustement avec la raison
    }, []);

    /**
     * Obtient une ligne budgétaire par ID
     */
    const getBudgetLine = useReactCallback((id: string) => {
        return budgetLines.find(b => b.id === id) || null;
    }, [budgetLines]);

    /**
     * Obtient les lignes par catégorie
     */
    const getByCategory = useReactCallback((category: BudgetCategory) => {
        return companyBudgets.filter(b => b.category === category);
    }, [companyBudgets]);

    /**
     * Impact ticker (économies ou dépassements)
     */
    const tickerImpact = useReactMemo(() => {
        const projected = summary.projectedEndOfPeriod;
        const allocated = summary.totalAllocated;
        const impact = allocated - projected;

        return {
            amount: Math.abs(impact),
            isPositive: impact >= 0,
            description: impact >= 0
                ? `Économie potentielle: $${Math.abs(impact).toLocaleString()}`
                : `Dépassement projeté: $${Math.abs(impact).toLocaleString()}`,
        };
    }, [summary]);

    return {
        // Data
        budgetLines: companyBudgets,
        summary,
        alerts,
        criticalAlerts,
        categorySummaries,
        tickerImpact,

        // Filters
        selectedCategory,
        setSelectedCategory,

        // Actions
        recordExpense,
        convertCommitmentToSpent,
        adjustBudget,

        // Queries
        getBudgetLine,
        getByCategory,

        // Config
        categories: CATEGORY_CONFIG,
        thresholds: DRIFT_THRESHOLDS,
        getDriftLevelConfig,
    };
}
