"use client";

// lib/useHandover.ts
// Hook React pour la gestion des Handovers
// Template dynamique + validation + historique

import { useState, useCallback, useMemo } from 'react';
import {
    HandoverData,
    TeamType,
    HandoverStatus,
    TEAM_TEMPLATES,
    SECTORS,
    calculatePerformanceScore,
    calculateTickerImpact,
    validateHandover,
    getSector,
    getTeamTemplate,
    groupFieldsByCategory,
} from './handoverSystem';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const MOCK_HANDOVERS: HandoverData[] = [
    {
        id: 'HO-001',
        shiftId: 'SHIFT-DAY-001',
        teamType: 'EXTRACTION',
        sectorId: 's1',
        sectorName: 'Zone A - Fosse Nord',
        supervisorId: 'SUP-001',
        supervisorName: 'Patrick Ilunga',
        shiftDate: new Date('2026-01-09'),
        shiftType: 'DAY',
        status: 'VALIDATED',
        companyId: 'c1',
        data: {
            tonnage: 5200,
            production: 3600,
            wasteRemoved: 8500,
            blastHoles: 45,
            equipmentHours: 22,
            breakdowns: 1,
            safetyIncidents: 0,
            remarks: 'Production excellente, pas d\'incident',
        },
        performanceScore: 92,
        tickerImpact: 10000,
        validatedBy: 'MGR-001',
        validatedAt: new Date('2026-01-09T18:30:00'),
        createdAt: new Date('2026-01-09T18:00:00'),
        updatedAt: new Date('2026-01-09T18:30:00'),
    },
    {
        id: 'HO-002',
        shiftId: 'SHIFT-NIGHT-001',
        teamType: 'MAINTENANCE',
        sectorId: 's5',
        sectorName: 'Atelier Central',
        supervisorId: 'SUP-002',
        supervisorName: 'Jean Mutombo',
        shiftDate: new Date('2026-01-09'),
        shiftType: 'NIGHT',
        status: 'SUBMITTED',
        companyId: 'c1',
        data: {
            availability: 88,
            mtbf: 135,
            mttr: 3.5,
            pmCompleted: 8,
            pmPending: 2,
            breakdownsFixed: 5,
            sparesUsed: 8500,
            remarks: 'Bonne disponibilité, 2 PM reportées',
        },
        performanceScore: 85,
        tickerImpact: 1500,
        createdAt: new Date('2026-01-10T06:00:00'),
        updatedAt: new Date('2026-01-10T06:00:00'),
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useHandover
// ═══════════════════════════════════════════════════════════════════════

interface UseHandoverOptions {
    companyId?: string;
}

export function useHandover(options: UseHandoverOptions = {}) {
    const { companyId = 'c1' } = options;

    const [handovers, setHandovers] = useState<HandoverData[]>(MOCK_HANDOVERS);
    const [draftData, setDraftData] = useState<Record<string, number | string | boolean>>({});
    const [selectedTeamType, setSelectedTeamType] = useState<TeamType>('EXTRACTION');
    const [selectedSectorId, setSelectedSectorId] = useState<string>('');

    // Filtrer par company
    const companyHandovers = useMemo(() => {
        return handovers.filter(h => h.companyId === companyId);
    }, [handovers, companyId]);

    // Template actuel
    const currentTemplate = useMemo(() => {
        return getTeamTemplate(selectedTeamType);
    }, [selectedTeamType]);

    // Champs groupés par catégorie
    const fieldsByCategory = useMemo(() => {
        return groupFieldsByCategory(currentTemplate.fields);
    }, [currentTemplate]);

    // Secteur sélectionné
    const selectedSector = useMemo(() => {
        return getSector(selectedSectorId);
    }, [selectedSectorId]);

    /**
     * Met à jour un champ du draft
     */
    const updateDraftField = useCallback((key: string, value: number | string | boolean) => {
        setDraftData(prev => ({ ...prev, [key]: value }));
    }, []);

    /**
     * Calcule le score de performance en temps réel
     */
    const livePerformance = useMemo(() => {
        if (Object.keys(draftData).length === 0) return null;
        return calculatePerformanceScore(selectedTeamType, draftData);
    }, [selectedTeamType, draftData]);

    /**
     * Calcule l'impact ticker en temps réel
     */
    const liveTickerImpact = useMemo(() => {
        if (Object.keys(draftData).length === 0) return null;
        // Targets from template
        const targets: Record<string, number> = {};
        currentTemplate.fields.forEach(f => {
            if (f.target) targets[f.key] = f.target;
        });
        return calculateTickerImpact(selectedTeamType, draftData, targets);
    }, [selectedTeamType, draftData, currentTemplate]);

    /**
     * Valide le draft actuel
     */
    const validateDraft = useCallback(() => {
        return validateHandover({
            teamType: selectedTeamType,
            sectorId: selectedSectorId,
            data: draftData,
        });
    }, [selectedTeamType, selectedSectorId, draftData]);

    /**
     * Soumet un nouveau handover
     */
    const submitHandover = useCallback((
        supervisorId: string,
        supervisorName: string,
        shiftType: 'DAY' | 'NIGHT'
    ): { success: boolean; handover?: HandoverData; errors?: string[] } => {
        const validation = validateDraft();

        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        const sector = getSector(selectedSectorId);
        const performance = calculatePerformanceScore(selectedTeamType, draftData);
        const targets: Record<string, number> = {};
        currentTemplate.fields.forEach(f => {
            if (f.target) targets[f.key] = f.target;
        });
        const ticker = calculateTickerImpact(selectedTeamType, draftData, targets);

        const newHandover: HandoverData = {
            id: `HO-${Date.now()}`,
            shiftId: `SHIFT-${shiftType}-${Date.now()}`,
            teamType: selectedTeamType,
            sectorId: selectedSectorId,
            sectorName: sector?.name || '',
            supervisorId,
            supervisorName,
            shiftDate: new Date(),
            shiftType,
            status: 'SUBMITTED',
            companyId,
            data: { ...draftData },
            performanceScore: performance.score,
            tickerImpact: ticker.amount,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        setHandovers(prev => [newHandover, ...prev]);
        setDraftData({}); // Reset draft

        return { success: true, handover: newHandover };
    }, [selectedTeamType, selectedSectorId, draftData, companyId, currentTemplate, validateDraft]);

    /**
     * Valide un handover (manager)
     */
    const validateHandoverById = useCallback((
        handoverId: string,
        validatorId: string
    ) => {
        setHandovers(prev => prev.map(h => {
            if (h.id === handoverId) {
                return {
                    ...h,
                    status: 'VALIDATED' as HandoverStatus,
                    validatedBy: validatorId,
                    validatedAt: new Date(),
                    updatedAt: new Date(),
                };
            }
            return h;
        }));
    }, []);

    /**
     * Rejette un handover
     */
    const rejectHandover = useCallback((
        handoverId: string,
        reason: string
    ) => {
        setHandovers(prev => prev.map(h => {
            if (h.id === handoverId) {
                return {
                    ...h,
                    status: 'REJECTED' as HandoverStatus,
                    rejectionReason: reason,
                    updatedAt: new Date(),
                };
            }
            return h;
        }));
    }, []);

    /**
     * Obtient les handovers par statut
     */
    const getByStatus = useCallback((status: HandoverStatus) => {
        return companyHandovers.filter(h => h.status === status);
    }, [companyHandovers]);

    /**
     * Obtient les handovers par secteur
     */
    const getBySector = useCallback((sectorId: string) => {
        return companyHandovers.filter(h => h.sectorId === sectorId);
    }, [companyHandovers]);

    /**
     * Reset le draft pour un nouveau handover
     */
    const resetDraft = useCallback(() => {
        setDraftData({});
        setSelectedSectorId('');
    }, []);

    return {
        // Data
        handovers: companyHandovers,
        draftData,

        // Template
        selectedTeamType,
        setSelectedTeamType,
        currentTemplate,
        fieldsByCategory,

        // Sector
        selectedSectorId,
        setSelectedSectorId,
        selectedSector,
        sectors: SECTORS,

        // Live calculations
        livePerformance,
        liveTickerImpact,

        // Actions
        updateDraftField,
        validateDraft,
        submitHandover,
        validateHandoverById,
        rejectHandover,
        resetDraft,

        // Queries
        getByStatus,
        getBySector,

        // Config
        teamTemplates: TEAM_TEMPLATES,
    };
}
