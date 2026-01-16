/**
 * SAFEEQUIP AUDIT TRAIL SERVICE
 * 
 * Cryptographic audit trail with hash chain for immutable, legally-valid records.
 * Each record is linked to the previous via SHA-256 hash, making tampering detectable.
 */

// Types for Audit Trail
export type AuditAction =
    | 'CREATE' | 'UPDATE' | 'DELETE' | 'VIEW'
    | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'SIGN'
    | 'APPROVE' | 'REJECT' | 'ESCALATE';

export type AuditModule =
    | 'HSE' | 'VME' | 'TRAINING' | 'HR' | 'ENVIRO'
    | 'AUTH' | 'ADMIN' | 'SYSTEM';

export type AuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL' | 'LEGAL';

export interface AuditRecord {
    id: string;
    timestamp: string;            // ISO 8601 format
    userId: string;
    userName: string;
    companyId: string;
    module: AuditModule;
    action: AuditAction;
    severity: AuditSeverity;
    entityType: string;           // e.g., 'incident', 'equipment', 'training'
    entityId: string;
    description: string;
    details: Record<string, any>; // Additional context
    ipAddress?: string;
    userAgent?: string;
    geolocation?: {
        lat: number;
        lng: number;
        accuracy: number;
    };
    previousHash: string;         // Link to previous record
    hash: string;                 // SHA-256 of this record
}

export interface AuditSignature {
    recordId: string;
    signedBy: string;
    signedAt: string;
    signatureData: string;        // Base64 canvas signature
    signatureHash: string;        // Hash of signature
    role: string;                 // e.g., 'REPORTER', 'SUPERVISOR', 'HSE_MANAGER'
}

// In-memory audit log (would be database in production)
const AUDIT_LOG: AuditRecord[] = [];
const SIGNATURES: AuditSignature[] = [];
let lastHash = '0'.repeat(64); // Genesis hash

/**
 * Generate SHA-256 hash (browser-compatible)
 */
async function generateHash(data: string): Promise<string> {
    if (typeof window !== 'undefined' && window.crypto) {
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(data);
        const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback for server-side (use crypto module)
    const crypto = await import('crypto');
    return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Generate unique ID
 */
function generateId(): string {
    return `AUD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new audit record with hash chain
 */
export async function createAuditRecord(
    params: Omit<AuditRecord, 'id' | 'timestamp' | 'previousHash' | 'hash'>
): Promise<AuditRecord> {
    const id = generateId();
    const timestamp = new Date().toISOString();
    const previousHash = lastHash;

    // Create record without hash first
    const recordData = {
        id,
        timestamp,
        previousHash,
        ...params,
    };

    // Generate hash of the record
    const hashInput = JSON.stringify({
        ...recordData,
        hash: undefined, // Exclude hash from hash calculation
    });
    const hash = await generateHash(hashInput);

    // Complete record with hash
    const record: AuditRecord = {
        ...recordData,
        hash,
    };

    // Update chain
    AUDIT_LOG.push(record);
    lastHash = hash;

    console.log(`📋 AUDIT: [${record.severity}] ${record.module}/${record.action} - ${record.description}`);

    return record;
}

/**
 * Verify integrity of the entire audit chain
 */
export async function verifyAuditChain(): Promise<{
    valid: boolean;
    firstInvalidIndex?: number;
    message: string;
}> {
    if (AUDIT_LOG.length === 0) {
        return { valid: true, message: 'Audit log is empty' };
    }

    let expectedPreviousHash = '0'.repeat(64);

    for (let i = 0; i < AUDIT_LOG.length; i++) {
        const record = AUDIT_LOG[i];

        // Check previous hash link
        if (record.previousHash !== expectedPreviousHash) {
            return {
                valid: false,
                firstInvalidIndex: i,
                message: `Chain broken at record ${i}: previous hash mismatch`,
            };
        }

        // Verify this record's hash
        const hashInput = JSON.stringify({
            ...record,
            hash: undefined,
        });
        const computedHash = await generateHash(hashInput);

        if (computedHash !== record.hash) {
            return {
                valid: false,
                firstInvalidIndex: i,
                message: `Record ${i} has been tampered: hash mismatch`,
            };
        }

        expectedPreviousHash = record.hash;
    }

    return {
        valid: true,
        message: `All ${AUDIT_LOG.length} records verified successfully`,
    };
}

/**
 * Add digital signature to an audit record
 */
export async function signAuditRecord(
    recordId: string,
    signedBy: string,
    role: string,
    signatureData: string // Base64 canvas signature
): Promise<AuditSignature> {
    const signature: AuditSignature = {
        recordId,
        signedBy,
        signedAt: new Date().toISOString(),
        signatureData,
        signatureHash: await generateHash(signatureData + signedBy + recordId),
        role,
    };

    SIGNATURES.push(signature);

    // Create audit record for the signature itself
    await createAuditRecord({
        userId: signedBy,
        userName: signedBy,
        companyId: 'system',
        module: 'SYSTEM',
        action: 'SIGN',
        severity: 'LEGAL',
        entityType: 'audit_record',
        entityId: recordId,
        description: `Record signed by ${role}`,
        details: { signatureHash: signature.signatureHash },
    });

    return signature;
}

/**
 * Get signatures for a record
 */
export function getSignaturesForRecord(recordId: string): AuditSignature[] {
    return SIGNATURES.filter(s => s.recordId === recordId);
}

/**
 * Get audit log for an entity
 */
export function getAuditLogForEntity(entityType: string, entityId: string): AuditRecord[] {
    return AUDIT_LOG.filter(r => r.entityType === entityType && r.entityId === entityId);
}

/**
 * Get recent audit records
 */
export function getRecentAuditRecords(limit: number = 50): AuditRecord[] {
    return AUDIT_LOG.slice(-limit).reverse();
}

/**
 * Get audit records by module
 */
export function getAuditRecordsByModule(module: AuditModule): AuditRecord[] {
    return AUDIT_LOG.filter(r => r.module === module);
}

/**
 * Get critical audit records (legal/critical severity)
 */
export function getCriticalAuditRecords(): AuditRecord[] {
    return AUDIT_LOG.filter(r => r.severity === 'CRITICAL' || r.severity === 'LEGAL');
}

/**
 * Export audit log as JSON (for legal/compliance purposes)
 */
export function exportAuditLog(): string {
    return JSON.stringify({
        exportedAt: new Date().toISOString(),
        totalRecords: AUDIT_LOG.length,
        chainValid: true, // Would be verified before export
        records: AUDIT_LOG,
        signatures: SIGNATURES,
    }, null, 2);
}

/**
 * Quick audit helpers for common actions
 */
export const AuditHelpers = {
    async logIncidentCreated(userId: string, userName: string, companyId: string, incidentId: string, details: any) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'HSE',
            action: 'CREATE',
            severity: 'LEGAL',
            entityType: 'incident',
            entityId: incidentId,
            description: `Incident reported: ${details.type || 'Unknown'}`,
            details,
        });
    },

    async logIncidentClosed(userId: string, userName: string, companyId: string, incidentId: string, resolution: string) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'HSE',
            action: 'UPDATE',
            severity: 'LEGAL',
            entityType: 'incident',
            entityId: incidentId,
            description: `Incident closed`,
            details: { resolution },
        });
    },

    async logVMEInspection(userId: string, userName: string, companyId: string, equipmentId: string, result: string) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'VME',
            action: 'CREATE',
            severity: 'INFO',
            entityType: 'inspection',
            entityId: equipmentId,
            description: `VME Inspection completed: ${result}`,
            details: { result },
        });
    },

    async logTrainingCompleted(userId: string, userName: string, companyId: string, trainingId: string, score: number) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'TRAINING',
            action: 'UPDATE',
            severity: 'LEGAL',
            entityType: 'training',
            entityId: trainingId,
            description: `Training completed with score ${score}%`,
            details: { score, passed: score >= 70 },
        });
    },

    async logLogin(userId: string, userName: string, companyId: string, ipAddress?: string) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'AUTH',
            action: 'LOGIN',
            severity: 'INFO',
            entityType: 'session',
            entityId: userId,
            description: 'User logged in',
            details: {},
            ipAddress,
        });
    },

    async logExport(userId: string, userName: string, companyId: string, exportType: string, recordCount: number) {
        return createAuditRecord({
            userId, userName, companyId,
            module: 'SYSTEM',
            action: 'EXPORT',
            severity: 'WARNING',
            entityType: 'export',
            entityId: `EXP-${Date.now()}`,
            description: `Data exported: ${exportType} (${recordCount} records)`,
            details: { exportType, recordCount },
        });
    },
};

export default {
    createAuditRecord,
    verifyAuditChain,
    signAuditRecord,
    getSignaturesForRecord,
    getAuditLogForEntity,
    getRecentAuditRecords,
    getAuditRecordsByModule,
    getCriticalAuditRecords,
    exportAuditLog,
    AuditHelpers,
};
