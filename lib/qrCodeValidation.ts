// lib/qrCodeValidation.ts
// Système de validation QR Code avec blocage automatique
// Règle: Permis expiré = QR Code INVALIDE = Accès REFUSÉ

import { differenceInDays, format } from 'date-fns';
import {
    PermitRecord,
    calculateAlertLevel,
    isPermitValid,
    AlertLevel,
    TRAINING_PERMIT_MAPPING,
} from './policyEngine';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type QRScanResult = 'VALID' | 'EXPIRED' | 'INVALID' | 'BLOCKED' | 'NOT_FOUND';

export interface QRValidationResult {
    result: QRScanResult;
    permit: PermitRecord | null;
    alertLevel: AlertLevel;
    daysRemaining: number;
    canAccessSite: boolean;
    message: string;
    icon: string;
    color: string;
    timestamp: Date;
    scannedAt: string; // Location du scan
    scannedBy?: string; // ID du scanner (guard/HSE)
}

export interface ScanLog {
    id: string;
    permitId: string;
    agentId: string;
    result: QRScanResult;
    timestamp: Date;
    location: string;
    scannedBy: string;
    gpsCoords?: { lat: number; lng: number };
}

// ═══════════════════════════════════════════════════════════════════════
// QR CODE GENERATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère le contenu du QR code pour un permis
 * Format: SAFEQ|{permitId}|{agentId}|{moduleCode}|{expiryTimestamp}
 */
export function generateQRContent(permit: PermitRecord): string {
    const expiryTimestamp = permit.expiryDate.getTime();
    return `SAFEQ|${permit.id}|${permit.agentId}|${permit.moduleCode}|${expiryTimestamp}`;
}

/**
 * Parse le contenu d'un QR code
 */
export function parseQRContent(content: string): {
    valid: boolean;
    permitId?: string;
    agentId?: string;
    moduleCode?: string;
    expiryTimestamp?: number;
} {
    if (!content.startsWith('SAFEQ|')) {
        return { valid: false };
    }

    const parts = content.split('|');
    if (parts.length !== 5) {
        return { valid: false };
    }

    return {
        valid: true,
        permitId: parts[1],
        agentId: parts[2],
        moduleCode: parts[3],
        expiryTimestamp: parseInt(parts[4], 10),
    };
}

// ═══════════════════════════════════════════════════════════════════════
// CORE VALIDATION
// ═══════════════════════════════════════════════════════════════════════

/**
 * Valide un QR code et détermine l'accès
 * Règle: Permis expiré = Accès REFUSÉ
 */
export function validateQRCode(
    qrContent: string,
    permits: PermitRecord[],
    scanLocation: string,
    scannedBy?: string
): QRValidationResult {
    const now = new Date();
    const parsed = parseQRContent(qrContent);

    // QR invalide (format incorrect)
    if (!parsed.valid) {
        return {
            result: 'INVALID',
            permit: null,
            alertLevel: 'EXPIRED',
            daysRemaining: 0,
            canAccessSite: false,
            message: '⛔ QR CODE INVALIDE - Format non reconnu',
            icon: '❌',
            color: 'red',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // Recherche du permis
    const permit = permits.find(p => p.id === parsed.permitId);

    if (!permit) {
        return {
            result: 'NOT_FOUND',
            permit: null,
            alertLevel: 'EXPIRED',
            daysRemaining: 0,
            canAccessSite: false,
            message: '⛔ PERMIS NON TROUVÉ - Contacter l\'administration',
            icon: '❓',
            color: 'red',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // Vérification de la date d'expiration
    const alertLevel = calculateAlertLevel(permit.expiryDate, now);
    const daysRemaining = differenceInDays(permit.expiryDate, now);

    // BLOQUÉ - Permis expiré
    if (alertLevel === 'EXPIRED') {
        return {
            result: 'BLOCKED',
            permit,
            alertLevel: 'BLOCKED',
            daysRemaining: daysRemaining,
            canAccessSite: false,
            message: `⛔ ACCÈS REFUSÉ - Permis expiré depuis ${Math.abs(daysRemaining)} jour(s)`,
            icon: '🚫',
            color: 'red',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // Vérification du QR code activé
    if (!permit.qrCodeValid) {
        return {
            result: 'BLOCKED',
            permit,
            alertLevel: 'BLOCKED',
            daysRemaining,
            canAccessSite: false,
            message: '⛔ QR CODE DÉSACTIVÉ - Permis suspendu ou annulé',
            icon: '🔒',
            color: 'red',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // VALIDE avec alertes potentielles
    const permitInfo = TRAINING_PERMIT_MAPPING[permit.moduleCode];
    const permitName = permitInfo?.permitName || permit.moduleCode;

    // J-30: Critique mais accès autorisé
    if (alertLevel === 'J30') {
        return {
            result: 'VALID',
            permit,
            alertLevel,
            daysRemaining,
            canAccessSite: true,
            message: `⚠️ ACCÈS AUTORISÉ - ${permitName} expire dans ${daysRemaining}j - RECYCLAGE URGENT!`,
            icon: '⚠️',
            color: 'orange',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // J-90: Planification requise
    if (alertLevel === 'J90') {
        return {
            result: 'VALID',
            permit,
            alertLevel,
            daysRemaining,
            canAccessSite: true,
            message: `✅ ACCÈS AUTORISÉ - ${permitName} valide (${daysRemaining}j restants - Planifier recyclage)`,
            icon: '✅',
            color: 'yellow',
            timestamp: now,
            scannedAt: scanLocation,
            scannedBy,
        };
    }

    // OK: Tout est bon
    return {
        result: 'VALID',
        permit,
        alertLevel: 'OK',
        daysRemaining,
        canAccessSite: true,
        message: `✅ ACCÈS AUTORISÉ - ${permitName} valide jusqu'au ${format(permit.expiryDate, 'dd/MM/yyyy')}`,
        icon: '✅',
        color: 'green',
        timestamp: now,
        scannedAt: scanLocation,
        scannedBy,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// BATCH VALIDATION (Scanner de point d'entrée)
// ═══════════════════════════════════════════════════════════════════════

/**
 * Valide tous les permis d'un agent pour accès site complet
 */
export function validateAgentFullAccess(
    agentId: string,
    permits: PermitRecord[],
    scanLocation: string,
    scannedBy?: string
): {
    canAccessSite: boolean;
    validPermits: QRValidationResult[];
    blockedPermits: QRValidationResult[];
    summary: string;
} {
    const agentPermits = permits.filter(p => p.agentId === agentId);

    if (agentPermits.length === 0) {
        return {
            canAccessSite: false,
            validPermits: [],
            blockedPermits: [],
            summary: '⛔ Aucun permis trouvé pour cet agent',
        };
    }

    const results = agentPermits.map(permit =>
        validateQRCode(generateQRContent(permit), permits, scanLocation, scannedBy)
    );

    const validPermits = results.filter(r => r.canAccessSite);
    const blockedPermits = results.filter(r => !r.canAccessSite);

    // Vérifier les permis critiques (HSE-IND minimum requis)
    const criticalCodes = ['HSE-IND', 'HSE-HAU', 'HSE-CON'];
    const hasCriticalBlocked = blockedPermits.some(r =>
        r.permit && criticalCodes.includes(r.permit.moduleCode)
    );

    const canAccessSite = blockedPermits.length === 0 || !hasCriticalBlocked;

    let summary = '';
    if (blockedPermits.length === 0) {
        summary = `✅ Tous les permis valides (${validPermits.length})`;
    } else if (canAccessSite) {
        summary = `⚠️ ${blockedPermits.length} permis expiré(s) (non-critiques) - Accès limité`;
    } else {
        summary = `⛔ ACCÈS REFUSÉ - ${blockedPermits.length} permis critique(s) expiré(s)`;
    }

    return { canAccessSite, validPermits, blockedPermits, summary };
}

// ═══════════════════════════════════════════════════════════════════════
// SCAN LOGGING
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée un log de scan pour traçabilité
 */
export function createScanLog(
    result: QRValidationResult,
    location: string,
    scannedBy: string,
    gpsCoords?: { lat: number; lng: number }
): ScanLog {
    return {
        id: `SCAN-${Date.now()}`,
        permitId: result.permit?.id || 'UNKNOWN',
        agentId: result.permit?.agentId || 'UNKNOWN',
        result: result.result,
        timestamp: new Date(),
        location,
        scannedBy,
        gpsCoords,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// STATISTICS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Génère les statistiques de scan pour un point d'entrée
 */
export function generateScanStats(logs: ScanLog[]): {
    totalScans: number;
    validScans: number;
    blockedScans: number;
    invalidScans: number;
    accessRate: number;
    byHour: Record<number, number>;
} {
    const totalScans = logs.length;
    const validScans = logs.filter(l => l.result === 'VALID').length;
    const blockedScans = logs.filter(l => l.result === 'BLOCKED' || l.result === 'EXPIRED').length;
    const invalidScans = logs.filter(l => l.result === 'INVALID' || l.result === 'NOT_FOUND').length;

    const accessRate = totalScans > 0 ? (validScans / totalScans) * 100 : 0;

    // Statistiques par heure
    const byHour: Record<number, number> = {};
    logs.forEach(log => {
        const hour = log.timestamp.getHours();
        byHour[hour] = (byHour[hour] || 0) + 1;
    });

    return { totalScans, validScans, blockedScans, invalidScans, accessRate, byHour };
}
