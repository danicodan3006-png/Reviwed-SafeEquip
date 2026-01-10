"use client";

// lib/usePolicyEngine.ts
// Hook React pour utiliser le Policy Engine
// Gestion des évaluations, permis et alertes

import { useState, useCallback, useMemo } from 'react';
import {
    evaluateCompetency,
    generatePermit,
    calculateAlertLevel,
    isPermitValid,
    isQRCodeValid,
    getPermitsRequiringAction,
    generateAlertReport,
    canAccessSite,
    getPermitForTraining,
    TrainingScore,
    PermitRecord,
    EvaluationResult,
    AlertLevel,
    POLICY_THRESHOLDS,
    TRAINING_PERMIT_MAPPING,
} from './policyEngine';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA (à remplacer par API/Database)
// ═══════════════════════════════════════════════════════════════════════

const MOCK_PERMITS: PermitRecord[] = [
    {
        id: 'PRM-A001-HSE-IND-1',
        agentId: 'A001',
        moduleId: 'm1',
        moduleCode: 'HSE-IND',
        status: 'COMPETENT',
        issuedDate: new Date('2025-06-15'),
        expiryDate: new Date('2026-06-15'),
        scores: { theorie: 85, pratique: 92 },
        qrCodeValid: true,
    },
    {
        id: 'PRM-A001-HSE-HAU-1',
        agentId: 'A001',
        moduleId: 'm2',
        moduleCode: 'HSE-HAU',
        status: 'COMPETENT',
        issuedDate: new Date('2025-10-01'),
        expiryDate: new Date('2026-02-01'), // Expire bientôt (J-30)
        scores: { theorie: 78, pratique: 85 },
        qrCodeValid: true,
    },
    {
        id: 'PRM-A002-HSE-IND-1',
        agentId: 'A002',
        moduleId: 'm1',
        moduleCode: 'HSE-IND',
        status: 'COMPETENT',
        issuedDate: new Date('2025-01-10'),
        expiryDate: new Date('2025-12-10'), // Expiré
        scores: { theorie: 72, pratique: 88 },
        qrCodeValid: false, // QR invalide car expiré
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: usePolicyEngine
// ═══════════════════════════════════════════════════════════════════════

export function usePolicyEngine() {
    const [permits, setPermits] = useState<PermitRecord[]>(MOCK_PERMITS);
    const [pendingEvaluations, setPendingEvaluations] = useState<Array<TrainingScore & { evaluation: EvaluationResult }>>([]);

    /**
     * Évalue les scores et retourne le résultat
     */
    const evaluate = useCallback((score: TrainingScore): EvaluationResult => {
        const result = evaluateCompetency(score);

        // Ajouter aux évaluations en attente si zone grise
        if (result.requiresSupervisorValidation) {
            setPendingEvaluations(prev => [...prev, { ...score, evaluation: result }]);
        }

        return result;
    }, []);

    /**
     * Génère un permis après évaluation réussie
     */
    const issuePermit = useCallback((
        score: TrainingScore,
        supervisorValidation?: { validatedBy: string; comment?: string }
    ): PermitRecord | null => {
        const permit = generatePermit(score, supervisorValidation);

        if (permit) {
            setPermits(prev => [...prev, permit]);

            // Retirer des évaluations en attente
            setPendingEvaluations(prev =>
                prev.filter(e => !(e.agentId === score.agentId && e.moduleId === score.moduleId))
            );
        }

        return permit;
    }, []);

    /**
     * Valide une évaluation en zone grise (par superviseur)
     */
    const validatePendingEvaluation = useCallback((
        agentId: string,
        moduleId: string,
        supervisorId: string,
        approved: boolean,
        comment?: string
    ): PermitRecord | null => {
        const pending = pendingEvaluations.find(
            e => e.agentId === agentId && e.moduleId === moduleId
        );

        if (!pending) return null;

        if (!approved) {
            // Rejeté par superviseur
            setPendingEvaluations(prev =>
                prev.filter(e => !(e.agentId === agentId && e.moduleId === moduleId))
            );
            return null;
        }

        // Approuvé - générer le permis
        return issuePermit(pending, { validatedBy: supervisorId, comment });
    }, [pendingEvaluations, issuePermit]);

    /**
     * Obtient les permis d'un agent
     */
    const getAgentPermits = useCallback((agentId: string): PermitRecord[] => {
        return permits.filter(p => p.agentId === agentId);
    }, [permits]);

    /**
     * Vérifie l'accès site d'un agent
     */
    const checkSiteAccess = useCallback((agentId: string) => {
        const agentPermits = getAgentPermits(agentId);
        return canAccessSite(agentPermits);
    }, [getAgentPermits]);

    /**
     * Obtient le rapport d'alertes global
     */
    const alertReport = useMemo(() => {
        return generateAlertReport(permits);
    }, [permits]);

    /**
     * Obtient les permis par niveau d'alerte
     */
    const permitsByAlert = useMemo(() => {
        return getPermitsRequiringAction(permits);
    }, [permits]);

    /**
     * Scanne un QR code et vérifie la validité
     */
    const scanQRCode = useCallback((permitId: string): {
        valid: boolean;
        permit: PermitRecord | null;
        message: string;
    } => {
        const permit = permits.find(p => p.id === permitId);

        if (!permit) {
            return { valid: false, permit: null, message: 'Permis non trouvé' };
        }

        const isValid = isQRCodeValid(permit);
        const alertLevel = calculateAlertLevel(permit.expiryDate);

        if (!isValid) {
            return {
                valid: false,
                permit,
                message: alertLevel === 'EXPIRED'
                    ? '⛔ ACCÈS REFUSÉ - Permis expiré'
                    : '⛔ ACCÈS REFUSÉ - QR Code invalide',
            };
        }

        return {
            valid: true,
            permit,
            message: '✅ Accès autorisé',
        };
    }, [permits]);

    return {
        // Data
        permits,
        pendingEvaluations,
        alertReport,
        permitsByAlert,

        // Thresholds
        thresholds: POLICY_THRESHOLDS,
        trainingPermitMapping: TRAINING_PERMIT_MAPPING,

        // Actions
        evaluate,
        issuePermit,
        validatePendingEvaluation,
        getAgentPermits,
        checkSiteAccess,
        scanQRCode,

        // Helpers
        getPermitForTraining,
        calculateAlertLevel,
        isPermitValid,
        isQRCodeValid,
    };
}
