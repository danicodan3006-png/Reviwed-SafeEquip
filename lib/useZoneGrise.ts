"use client";

// lib/useZoneGrise.ts
// Hook React pour gestion Zone Grise
// Validation superviseur, escalade, deadline 24h

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
    ZoneGriseCase,
    ValidationStatus,
    ValidationDecision,
    EscalationRequest,
    ZoneGriseStats,
    ZONE_GRISE_RULES,
    isInZoneGrise,
    createZoneGriseCase,
    processValidation,
    escalateCase,
    checkOverdue,
    shouldAutoEscalate,
    calculateStats,
    generateValidationNotification,
    getStatusConfig,
} from './zoneGriseValidation';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const now = new Date();
const MOCK_CASES: ZoneGriseCase[] = [
    {
        id: 'ZG-001',
        agentId: 'A005',
        agentName: 'Emmanuel Kabila',
        agentMatricule: 'EK-2024-001',
        moduleId: 'm1',
        moduleCode: 'HSE-IND',
        moduleName: 'Induction HSE',
        scoreTheorie: 78,
        scorePratique: 75,
        isZoneGrise: true,
        evaluationDate: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2h ago
        evaluatorId: 'TR-001',
        evaluatorName: 'Patrick Trainer',
        status: 'PENDING',
        deadline: new Date(now.getTime() + 22 * 60 * 60 * 1000), // 22h remaining
        isOverdue: false,
        companyId: 'c1',
        createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    },
    {
        id: 'ZG-002',
        agentId: 'A006',
        agentName: 'Marie Tshisekedi',
        agentMatricule: 'MT-2024-002',
        moduleId: 'm2',
        moduleCode: 'HSE-HAU',
        moduleName: 'Travail en Hauteur',
        scoreTheorie: 82,
        scorePratique: 72,
        isZoneGrise: true,
        evaluationDate: new Date(now.getTime() - 18 * 60 * 60 * 1000), // 18h ago
        evaluatorId: 'TR-002',
        evaluatorName: 'Jean Trainer',
        status: 'PENDING',
        deadline: new Date(now.getTime() + 6 * 60 * 60 * 1000), // 6h remaining - URGENT
        isOverdue: false,
        companyId: 'c1',
        createdAt: new Date(now.getTime() - 18 * 60 * 60 * 1000),
    },
    {
        id: 'ZG-003',
        agentId: 'A007',
        agentName: 'Joseph Lukaku',
        agentMatricule: 'JL-2024-003',
        moduleId: 'm1',
        moduleCode: 'HSE-IND',
        moduleName: 'Induction HSE',
        scoreTheorie: 75,
        scorePratique: 78,
        isZoneGrise: true,
        evaluationDate: new Date(now.getTime() - 48 * 60 * 60 * 1000), // 2 days ago
        evaluatorId: 'TR-001',
        evaluatorName: 'Patrick Trainer',
        status: 'APPROVED',
        supervisorId: 'SUP-001',
        supervisorName: 'Manager Ilunga',
        validationDate: new Date(now.getTime() - 44 * 60 * 60 * 1000),
        validationNotes: 'Bonne attitude, pratique supplémentaire recommandée',
        deadline: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        isOverdue: false,
        companyId: 'c1',
        createdAt: new Date(now.getTime() - 48 * 60 * 60 * 1000),
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useZoneGrise
// ═══════════════════════════════════════════════════════════════════════

interface UseZoneGriseOptions {
    companyId?: string;
    supervisorId?: string;
}

export function useZoneGrise(options: UseZoneGriseOptions = {}) {
    const { companyId = 'c1', supervisorId } = options;

    const [cases, setCases] = useState<ZoneGriseCase[]>(MOCK_CASES);
    const [selectedStatus, setSelectedStatus] = useState<ValidationStatus | 'ALL'>('ALL');

    // Vérifier les cas en retard périodiquement
    useEffect(() => {
        const interval = setInterval(() => {
            setCases(prev => prev.map(checkOverdue));
        }, 60000); // Toutes les minutes

        return () => clearInterval(interval);
    }, []);

    // Filtrer par company
    const companyCases = useMemo(() => {
        let filtered = cases.filter(c => c.companyId === companyId);
        if (selectedStatus !== 'ALL') {
            filtered = filtered.filter(c => c.status === selectedStatus);
        }
        return filtered;
    }, [cases, companyId, selectedStatus]);

    // Cas en attente
    const pendingCases = useMemo(() => {
        return companyCases.filter(c => c.status === 'PENDING');
    }, [companyCases]);

    // Cas urgents (< 4h)
    const urgentCases = useMemo(() => {
        const now = new Date();
        return pendingCases.filter(c => {
            const hoursRemaining = (c.deadline.getTime() - now.getTime()) / (1000 * 60 * 60);
            return hoursRemaining <= 4 && hoursRemaining > 0;
        });
    }, [pendingCases]);

    // Cas en retard
    const overdueCases = useMemo(() => {
        return companyCases.filter(c => c.isOverdue || c.status === 'EXPIRED');
    }, [companyCases]);

    // Statistiques
    const stats = useMemo((): ZoneGriseStats => {
        return calculateStats(companyCases);
    }, [companyCases]);

    /**
     * Crée un nouveau cas de zone grise
     */
    const createCase = useCallback((
        agentId: string,
        agentName: string,
        agentMatricule: string,
        moduleId: string,
        moduleCode: string,
        moduleName: string,
        scoreTheorie: number,
        scorePratique: number,
        evaluatorId: string,
        evaluatorName: string
    ): ZoneGriseCase | null => {
        const newCase = createZoneGriseCase(
            agentId, agentName, agentMatricule,
            moduleId, moduleCode, moduleName,
            scoreTheorie, scorePratique,
            evaluatorId, evaluatorName,
            companyId
        );

        if (newCase) {
            setCases(prev => [newCase, ...prev]);
        }

        return newCase;
    }, [companyId]);

    /**
     * Valide ou rejette un cas
     */
    const validate = useCallback((
        caseId: string,
        decision: ValidationDecision
    ): boolean => {
        if (!supervisorId) return false;

        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                return processValidation(c, supervisorId, 'Superviseur', decision);
            }
            return c;
        }));

        return true;
    }, [supervisorId]);

    /**
     * Approuve rapidement un cas
     */
    const quickApprove = useCallback((caseId: string, notes: string = 'Approuvé') => {
        return validate(caseId, { approved: true, notes });
    }, [validate]);

    /**
     * Rejette un cas
     */
    const reject = useCallback((caseId: string, notes: string) => {
        return validate(caseId, { approved: false, notes });
    }, [validate]);

    /**
     * Escalade un cas
     */
    const escalate = useCallback((caseId: string, reason: string) => {
        setCases(prev => prev.map(c => {
            if (c.id === caseId) {
                const currentLevel = c.escalationLevel || 'N1';
                const nextLevelIndex = ZONE_GRISE_RULES.ESCALATION_CHAIN.indexOf(currentLevel) + 1;
                const nextLevel = ZONE_GRISE_RULES.ESCALATION_CHAIN[nextLevelIndex] || 'DIRECTION';

                return escalateCase(c, {
                    caseId,
                    fromLevel: currentLevel,
                    toLevel: nextLevel,
                    reason,
                    urgency: 'NORMAL',
                });
            }
            return c;
        }));
    }, []);

    /**
     * Obtient un cas par ID
     */
    const getCase = useCallback((caseId: string) => {
        return cases.find(c => c.id === caseId) || null;
    }, [cases]);

    /**
     * Obtient les notifications pour le superviseur
     */
    const notifications = useMemo(() => {
        return pendingCases.map(generateValidationNotification);
    }, [pendingCases]);

    return {
        // Data
        cases: companyCases,
        pendingCases,
        urgentCases,
        overdueCases,
        stats,
        notifications,

        // Filters
        selectedStatus,
        setSelectedStatus,

        // Actions
        createCase,
        validate,
        quickApprove,
        reject,
        escalate,

        // Queries
        getCase,
        isInZoneGrise,

        // Config
        rules: ZONE_GRISE_RULES,
        getStatusConfig,
    };
}
