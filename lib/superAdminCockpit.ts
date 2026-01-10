// lib/superAdminCockpit.ts
// Cockpit Super Admin (Zeus) Multi-Tenant
// Vue globale de tous les tenants avec metrics et contrôles

import { TenantConfig, TENANTS, calculateTotalAnnualCost } from './tenantConfig';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type TenantHealthStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'INACTIVE';

export interface TenantMetrics {
    tenantId: string;
    tenantName: string;

    // Santé
    healthStatus: TenantHealthStatus;
    overallScore: number;

    // Utilisateurs
    totalUsers: number;
    activeAgents: number;
    licensesUsed: number;
    licensesAvailable: number;

    // Activité
    lastActivityAt: Date;
    dailyLogins: number;
    pendingActions: number;

    // Alertes
    criticalAlerts: number;
    warningAlerts: number;

    // Financier
    annualRevenue: number;
    paymentStatus: 'CURRENT' | 'OVERDUE' | 'SUSPENDED';
    nextBillingDate: Date;

    // Performance
    trainingComplianceRate: number;
    hseScore: number;
    environmentalScore: number;
}

export interface GlobalMetrics {
    totalTenants: number;
    healthyTenants: number;
    warningTenants: number;
    criticalTenants: number;

    totalUsers: number;
    totalAgents: number;
    totalRevenue: number;

    avgTrainingCompliance: number;
    avgHSEScore: number;

    pendingEscalations: number;
    criticalIssues: number;
}

export interface AuditLogEntry {
    id: string;
    timestamp: Date;
    action: string;
    adminId: string;
    adminName: string;
    tenantId: string;
    tenantName: string;
    details: string;
    ipAddress?: string;
}

// ═══════════════════════════════════════════════════════════════════════
// SUPER ADMIN ACCESS
// ═══════════════════════════════════════════════════════════════════════

export const SUPER_ADMIN_PIN = '0000'; // À changer en production!

export const SUPER_ADMIN_ROLES = ['ZEUS', 'OLYMPE'] as const;

export interface SuperAdminSession {
    adminId: string;
    adminName: string;
    role: typeof SUPER_ADMIN_ROLES[number];
    authenticatedAt: Date;
    expiresAt: Date;
    currentTenantId: string | null;
    isImpersonating: boolean;
}

/**
 * Vérifie le PIN Super Admin
 */
export function validateSuperAdminPin(pin: string): boolean {
    return pin === SUPER_ADMIN_PIN;
}

/**
 * Crée une session Super Admin
 */
export function createSuperAdminSession(
    adminId: string,
    adminName: string,
    role: typeof SUPER_ADMIN_ROLES[number]
): SuperAdminSession {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4h session

    return {
        adminId,
        adminName,
        role,
        authenticatedAt: now,
        expiresAt,
        currentTenantId: null,
        isImpersonating: false,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TENANT METRICS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Calcule la santé d'un tenant
 */
export function calculateTenantHealth(metrics: Partial<TenantMetrics>): TenantHealthStatus {
    const { overallScore = 100, criticalAlerts = 0, paymentStatus = 'CURRENT' } = metrics;

    if (paymentStatus === 'SUSPENDED') return 'INACTIVE';
    if (criticalAlerts > 0 || overallScore < 50) return 'CRITICAL';
    if (overallScore < 70 || paymentStatus === 'OVERDUE') return 'WARNING';
    return 'HEALTHY';
}

/**
 * Génère les métriques d'un tenant
 */
export function generateTenantMetrics(tenant: TenantConfig): TenantMetrics {
    // Simuler les données (à remplacer par vraies données)
    const totalLicenses = tenant.licenses.admin + tenant.licenses.manager +
        tenant.licenses.instructeur + tenant.licenses.dataClerk;
    const licensesUsed = Math.floor(totalLicenses * 0.8); // 80% utilisées

    const metrics: TenantMetrics = {
        tenantId: tenant.id,
        tenantName: tenant.name,
        healthStatus: 'HEALTHY',
        overallScore: 75 + Math.random() * 20,
        totalUsers: totalLicenses,
        activeAgents: tenant.agentCount,
        licensesUsed,
        licensesAvailable: totalLicenses - licensesUsed,
        lastActivityAt: new Date(),
        dailyLogins: Math.floor(totalLicenses * 0.6),
        pendingActions: Math.floor(Math.random() * 10),
        criticalAlerts: Math.floor(Math.random() * 3),
        warningAlerts: Math.floor(Math.random() * 8),
        annualRevenue: calculateTotalAnnualCost(tenant),
        paymentStatus: tenant.subscription.status === 'active' ? 'CURRENT' : 'OVERDUE',
        nextBillingDate: new Date(tenant.subscription.nextBillingDate),
        trainingComplianceRate: 70 + Math.random() * 25,
        hseScore: 65 + Math.random() * 30,
        environmentalScore: 70 + Math.random() * 25,
    };

    metrics.healthStatus = calculateTenantHealth(metrics);

    return metrics;
}

/**
 * Calcule les métriques globales
 */
export function calculateGlobalMetrics(tenantMetrics: TenantMetrics[]): GlobalMetrics {
    const totalTenants = tenantMetrics.length;
    const healthyTenants = tenantMetrics.filter(t => t.healthStatus === 'HEALTHY').length;
    const warningTenants = tenantMetrics.filter(t => t.healthStatus === 'WARNING').length;
    const criticalTenants = tenantMetrics.filter(t => t.healthStatus === 'CRITICAL').length;

    const totalUsers = tenantMetrics.reduce((sum, t) => sum + t.totalUsers, 0);
    const totalAgents = tenantMetrics.reduce((sum, t) => sum + t.activeAgents, 0);
    const totalRevenue = tenantMetrics.reduce((sum, t) => sum + t.annualRevenue, 0);

    const avgTrainingCompliance = tenantMetrics.reduce((sum, t) => sum + t.trainingComplianceRate, 0) / totalTenants;
    const avgHSEScore = tenantMetrics.reduce((sum, t) => sum + t.hseScore, 0) / totalTenants;

    const pendingEscalations = tenantMetrics.reduce((sum, t) => sum + t.pendingActions, 0);
    const criticalIssues = tenantMetrics.reduce((sum, t) => sum + t.criticalAlerts, 0);

    return {
        totalTenants,
        healthyTenants,
        warningTenants,
        criticalTenants,
        totalUsers,
        totalAgents,
        totalRevenue,
        avgTrainingCompliance,
        avgHSEScore,
        pendingEscalations,
        criticalIssues,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// AUDIT LOGGING
// ═══════════════════════════════════════════════════════════════════════

/**
 * Crée une entrée de log d'audit
 */
export function createAuditLog(
    action: string,
    adminId: string,
    adminName: string,
    tenantId: string,
    tenantName: string,
    details: string
): AuditLogEntry {
    return {
        id: `AUDIT-${Date.now()}`,
        timestamp: new Date(),
        action,
        adminId,
        adminName,
        tenantId,
        tenantName,
        details,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// TENANT ACTIONS
// ═══════════════════════════════════════════════════════════════════════

export type TenantAction =
    | 'VIEW'
    | 'IMPERSONATE'
    | 'SUSPEND'
    | 'ACTIVATE'
    | 'ADJUST_LICENSES'
    | 'EXTEND_TRIAL'
    | 'RESET_PASSWORD'
    | 'EXPORT_DATA';

export const TENANT_ACTIONS: Record<TenantAction, {
    label: string;
    icon: string;
    requiresConfirmation: boolean;
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
}> = {
    VIEW: { label: 'Voir détails', icon: '👁️', requiresConfirmation: false, severity: 'LOW' },
    IMPERSONATE: { label: 'Se connecter comme', icon: '🎭', requiresConfirmation: true, severity: 'MEDIUM' },
    SUSPEND: { label: 'Suspendre', icon: '⏸️', requiresConfirmation: true, severity: 'HIGH' },
    ACTIVATE: { label: 'Activer', icon: '▶️', requiresConfirmation: true, severity: 'MEDIUM' },
    ADJUST_LICENSES: { label: 'Ajuster licences', icon: '🔧', requiresConfirmation: true, severity: 'MEDIUM' },
    EXTEND_TRIAL: { label: 'Prolonger essai', icon: '⏰', requiresConfirmation: true, severity: 'LOW' },
    RESET_PASSWORD: { label: 'Reset mot de passe', icon: '🔑', requiresConfirmation: true, severity: 'MEDIUM' },
    EXPORT_DATA: { label: 'Exporter données', icon: '📤', requiresConfirmation: false, severity: 'LOW' },
};

// ═══════════════════════════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getHealthStatusConfig(status: TenantHealthStatus): {
    label: string;
    color: string;
    bgColor: string;
    icon: string;
} {
    switch (status) {
        case 'HEALTHY':
            return { label: 'Sain', color: 'text-emerald-400', bgColor: 'bg-emerald-500/20', icon: '✅' };
        case 'WARNING':
            return { label: 'Attention', color: 'text-amber-400', bgColor: 'bg-amber-500/20', icon: '⚠️' };
        case 'CRITICAL':
            return { label: 'Critique', color: 'text-red-400', bgColor: 'bg-red-500/20', icon: '🚨' };
        case 'INACTIVE':
            return { label: 'Inactif', color: 'text-slate-400', bgColor: 'bg-slate-500/20', icon: '⏸️' };
    }
}
