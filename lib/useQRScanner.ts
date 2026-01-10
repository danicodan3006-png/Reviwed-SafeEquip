"use client";

// lib/useQRScanner.ts
// Hook React pour le scanner QR et validation
// Interface pour points d'entrée et contrôle d'accès

import { useState, useCallback, useMemo } from 'react';
import {
    validateQRCode,
    validateAgentFullAccess,
    generateQRContent,
    parseQRContent,
    createScanLog,
    generateScanStats,
    QRValidationResult,
    ScanLog,
    QRScanResult,
} from './qrCodeValidation';
import { PermitRecord } from './policyEngine';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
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
        expiryDate: new Date('2026-02-01'), // Expire bientôt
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
        expiryDate: new Date('2025-12-10'), // Expiré!
        scores: { theorie: 72, pratique: 88 },
        qrCodeValid: true,
    },
    {
        id: 'PRM-A003-HSE-IND-1',
        agentId: 'A003',
        moduleId: 'm1',
        moduleCode: 'HSE-IND',
        status: 'COMPETENT',
        issuedDate: new Date('2025-08-01'),
        expiryDate: new Date('2026-08-01'),
        scores: { theorie: 90, pratique: 95 },
        qrCodeValid: false, // Désactivé manuellement
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useQRScanner
// ═══════════════════════════════════════════════════════════════════════

interface UseQRScannerOptions {
    location: string;
    scannerId?: string;
}

export function useQRScanner(options: UseQRScannerOptions) {
    const { location, scannerId } = options;

    const [permits] = useState<PermitRecord[]>(MOCK_PERMITS);
    const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
    const [lastResult, setLastResult] = useState<QRValidationResult | null>(null);
    const [isScanning, setIsScanning] = useState(false);

    /**
     * Scanne et valide un QR code
     */
    const scanQR = useCallback((qrContent: string): QRValidationResult => {
        setIsScanning(true);

        const result = validateQRCode(qrContent, permits, location, scannerId);
        setLastResult(result);

        // Logger le scan
        if (scannerId) {
            const log = createScanLog(result, location, scannerId);
            setScanLogs(prev => [log, ...prev]);
        }

        setIsScanning(false);
        return result;
    }, [permits, location, scannerId]);

    /**
     * Valide l'accès complet d'un agent (tous ses permis)
     */
    const validateAgent = useCallback((agentId: string) => {
        setIsScanning(true);

        const result = validateAgentFullAccess(agentId, permits, location, scannerId);

        setIsScanning(false);
        return result;
    }, [permits, location, scannerId]);

    /**
     * Génère un QR code pour un permis
     */
    const generateQR = useCallback((permitId: string): string | null => {
        const permit = permits.find(p => p.id === permitId);
        if (!permit) return null;
        return generateQRContent(permit);
    }, [permits]);

    /**
     * Efface le dernier résultat
     */
    const clearResult = useCallback(() => {
        setLastResult(null);
    }, []);

    /**
     * Statistiques de scan
     */
    const stats = useMemo(() => {
        return generateScanStats(scanLogs);
    }, [scanLogs]);

    /**
     * Logs récents (dernières 50 entrées)
     */
    const recentLogs = useMemo(() => {
        return scanLogs.slice(0, 50);
    }, [scanLogs]);

    /**
     * Compteurs par résultat
     */
    const resultCounts = useMemo(() => {
        const counts: Record<QRScanResult, number> = {
            VALID: 0,
            EXPIRED: 0,
            INVALID: 0,
            BLOCKED: 0,
            NOT_FOUND: 0,
        };
        scanLogs.forEach(log => counts[log.result]++);
        return counts;
    }, [scanLogs]);

    return {
        // State
        lastResult,
        isScanning,
        permits,
        scanLogs: recentLogs,
        stats,
        resultCounts,

        // Actions
        scanQR,
        validateAgent,
        generateQR,
        clearResult,

        // Helpers
        parseQRContent,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// RESULT DISPLAY HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getResultStyles(result: QRScanResult): {
    bgColor: string;
    textColor: string;
    borderColor: string;
    icon: string;
} {
    switch (result) {
        case 'VALID':
            return {
                bgColor: 'bg-emerald-500/20',
                textColor: 'text-emerald-400',
                borderColor: 'border-emerald-500',
                icon: '✅',
            };
        case 'BLOCKED':
        case 'EXPIRED':
            return {
                bgColor: 'bg-red-500/20',
                textColor: 'text-red-400',
                borderColor: 'border-red-500',
                icon: '🚫',
            };
        case 'INVALID':
        case 'NOT_FOUND':
            return {
                bgColor: 'bg-slate-500/20',
                textColor: 'text-slate-400',
                borderColor: 'border-slate-500',
                icon: '❓',
            };
        default:
            return {
                bgColor: 'bg-slate-500/20',
                textColor: 'text-slate-400',
                borderColor: 'border-slate-500',
                icon: '❓',
            };
    }
}
