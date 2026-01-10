"use client";

// lib/useSuperAdmin.ts
// Hook React pour Super Admin Cockpit
// Gestion multi-tenant, switching, impersonation

import { useState, useCallback, useMemo } from 'react';
import { TenantConfig, TENANTS } from './tenantConfig';
import {
    TenantMetrics,
    GlobalMetrics,
    SuperAdminSession,
    AuditLogEntry,
    TenantAction,
    SUPER_ADMIN_ROLES,
    TENANT_ACTIONS,
    validateSuperAdminPin,
    createSuperAdminSession,
    generateTenantMetrics,
    calculateGlobalMetrics,
    createAuditLog,
    getHealthStatusConfig,
} from './superAdminCockpit';

// ═══════════════════════════════════════════════════════════════════════
// HOOK: useSuperAdmin
// ═══════════════════════════════════════════════════════════════════════

export function useSuperAdmin() {
    const [session, setSession] = useState<SuperAdminSession | null>(null);
    const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
    const [selectedTenantId, setSelectedTenantId] = useState<string | null>(null);

    // Vérifier si authentifié
    const isAuthenticated = useMemo(() => {
        if (!session) return false;
        return new Date() < session.expiresAt;
    }, [session]);

    // Métriques de tous les tenants
    const tenantMetrics = useMemo((): TenantMetrics[] => {
        return TENANTS.map(generateTenantMetrics);
    }, []);

    // Métriques globales
    const globalMetrics = useMemo((): GlobalMetrics => {
        return calculateGlobalMetrics(tenantMetrics);
    }, [tenantMetrics]);

    // Tenant sélectionné
    const selectedTenant = useMemo(() => {
        if (!selectedTenantId) return null;
        return TENANTS.find(t => t.id === selectedTenantId) || null;
    }, [selectedTenantId]);

    // Métriques du tenant sélectionné
    const selectedTenantMetrics = useMemo(() => {
        if (!selectedTenantId) return null;
        return tenantMetrics.find(m => m.tenantId === selectedTenantId) || null;
    }, [selectedTenantId, tenantMetrics]);

    /**
     * Authentification Super Admin
     */
    const authenticate = useCallback((pin: string): boolean => {
        if (!validateSuperAdminPin(pin)) {
            return false;
        }

        const newSession = createSuperAdminSession('ZEUS-001', 'Zeus Master', 'ZEUS');
        setSession(newSession);

        // Log l'authentification
        const log = createAuditLog(
            'AUTHENTICATE',
            'ZEUS-001',
            'Zeus Master',
            'SYSTEM',
            'SafeEquip',
            'Super Admin authenticated'
        );
        setAuditLogs(prev => [log, ...prev]);

        return true;
    }, []);

    /**
     * Déconnexion
     */
    const logout = useCallback(() => {
        if (session) {
            const log = createAuditLog(
                'LOGOUT',
                session.adminId,
                session.adminName,
                'SYSTEM',
                'SafeEquip',
                'Super Admin logged out'
            );
            setAuditLogs(prev => [log, ...prev]);
        }
        setSession(null);
        setSelectedTenantId(null);
    }, [session]);

    /**
     * Sélectionne un tenant
     */
    const selectTenant = useCallback((tenantId: string) => {
        setSelectedTenantId(tenantId);

        if (session) {
            const tenant = TENANTS.find(t => t.id === tenantId);
            const log = createAuditLog(
                'VIEW',
                session.adminId,
                session.adminName,
                tenantId,
                tenant?.name || 'Unknown',
                'Viewed tenant details'
            );
            setAuditLogs(prev => [log, ...prev]);
        }
    }, [session]);

    /**
     * Impersonation - Se connecter en tant qu'utilisateur du tenant
     */
    const impersonate = useCallback((tenantId: string): boolean => {
        if (!session) return false;

        const tenant = TENANTS.find(t => t.id === tenantId);
        if (!tenant) return false;

        setSession(prev => prev ? {
            ...prev,
            currentTenantId: tenantId,
            isImpersonating: true,
        } : null);

        const log = createAuditLog(
            'IMPERSONATE',
            session.adminId,
            session.adminName,
            tenantId,
            tenant.name,
            `Started impersonation session for ${tenant.name}`
        );
        setAuditLogs(prev => [log, ...prev]);

        return true;
    }, [session]);

    /**
     * Arrête l'impersonation
     */
    const stopImpersonation = useCallback(() => {
        if (!session || !session.isImpersonating) return;

        const tenant = TENANTS.find(t => t.id === session.currentTenantId);

        const log = createAuditLog(
            'STOP_IMPERSONATE',
            session.adminId,
            session.adminName,
            session.currentTenantId || '',
            tenant?.name || 'Unknown',
            'Stopped impersonation session'
        );
        setAuditLogs(prev => [log, ...prev]);

        setSession(prev => prev ? {
            ...prev,
            currentTenantId: null,
            isImpersonating: false,
        } : null);
    }, [session]);

    /**
     * Exécute une action sur un tenant
     */
    const executeTenantAction = useCallback((
        tenantId: string,
        action: TenantAction,
        details?: string
    ): boolean => {
        if (!session) return false;

        const tenant = TENANTS.find(t => t.id === tenantId);
        if (!tenant) return false;

        const log = createAuditLog(
            action,
            session.adminId,
            session.adminName,
            tenantId,
            tenant.name,
            details || `Executed action: ${action}`
        );
        setAuditLogs(prev => [log, ...prev]);

        // TODO: Implémenter les vraies actions

        return true;
    }, [session]);

    /**
     * Recherche de tenants
     */
    const searchTenants = useCallback((query: string): TenantMetrics[] => {
        const q = query.toLowerCase();
        return tenantMetrics.filter(t =>
            t.tenantName.toLowerCase().includes(q) ||
            t.tenantId.toLowerCase().includes(q)
        );
    }, [tenantMetrics]);

    /**
     * Filtrer par statut de santé
     */
    const filterByHealth = useCallback((status: TenantMetrics['healthStatus'] | 'ALL') => {
        if (status === 'ALL') return tenantMetrics;
        return tenantMetrics.filter(t => t.healthStatus === status);
    }, [tenantMetrics]);

    return {
        // Auth
        session,
        isAuthenticated,
        authenticate,
        logout,

        // Data
        tenants: TENANTS,
        tenantMetrics,
        globalMetrics,
        auditLogs,

        // Selection
        selectedTenantId,
        selectedTenant,
        selectedTenantMetrics,
        selectTenant,

        // Impersonation
        impersonate,
        stopImpersonation,

        // Actions
        executeTenantAction,

        // Search & Filter
        searchTenants,
        filterByHealth,

        // Config
        tenantActions: TENANT_ACTIONS,
        getHealthStatusConfig,
    };
}
