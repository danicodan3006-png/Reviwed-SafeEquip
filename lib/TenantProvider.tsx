"use client";

// lib/TenantProvider.tsx
// Contexte React global pour la gestion Multi-Tenant
// Fournit le tenant actif, ses licences, et les fonctions de switching

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
    TenantConfig,
    LicenseType,
    getTenantConfig,
    getAllTenants,
    getContractors,
    getLicenseFeatures,
    canAccess,
    calculateTenantLicenseCost,
    calculateAgentFees,
    calculateTotalAnnualCost,
    LICENSE_FEATURES,
    LICENSE_PRICING,
    ADDITIONAL_FEES,
} from './tenantConfig';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

type AccessModule = keyof typeof LICENSE_FEATURES.ADMIN.canAccess;

interface TenantContextValue {
    // Current tenant
    currentTenant: TenantConfig | null;
    isLoading: boolean;

    // License-based access
    userLicense: LicenseType | null;
    canAccessModule: (module: AccessModule) => boolean;

    // Costs
    licenseCost: number;
    agentFees: number;
    totalAnnualCost: number;

    // Super Admin
    isSuperAdmin: boolean;
    allTenants: TenantConfig[];
    contractors: TenantConfig[];

    // Actions
    switchTenant: (tenantId: string) => void;
    setUserLicense: (license: LicenseType) => void;
    refreshTenant: () => void;
}

const TenantContext = createContext<TenantContextValue>({
    currentTenant: null,
    isLoading: true,
    userLicense: null,
    canAccessModule: () => false,
    licenseCost: 0,
    agentFees: 0,
    totalAnnualCost: 0,
    isSuperAdmin: false,
    allTenants: [],
    contractors: [],
    switchTenant: () => { },
    setUserLicense: () => { },
    refreshTenant: () => { },
});

// ═══════════════════════════════════════════════════════════════════════
// PROVIDER
// ═══════════════════════════════════════════════════════════════════════

const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
const SESSION_KEY = 'safeequip_session';
const OVERRIDE_KEY = 'safeequip_admin_override_company';
const LICENSE_KEY = 'safeequip_user_license';

export function TenantProvider({ children }: { children: React.ReactNode }) {
    const [currentTenant, setCurrentTenant] = useState<TenantConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSuperAdmin, setIsSuperAdmin] = useState(false);
    const [allTenants, setAllTenants] = useState<TenantConfig[]>([]);
    const [contractors, setContractors] = useState<TenantConfig[]>([]);
    const [userLicense, setUserLicenseState] = useState<LicenseType | null>(null);

    // Load tenant on mount
    const loadTenant = useCallback(async () => {
        if (typeof window === 'undefined') return;

        const session = localStorage.getItem(SESSION_KEY);
        if (!session) {
            setIsLoading(false);
            return;
        }

        try {
            const userData = JSON.parse(session);
            const isAdmin = userData.email === SUPER_ADMIN_EMAIL || userData.isSuperAdmin === true;
            setIsSuperAdmin(isAdmin);

            // Get active company ID
            let activeCompanyId = userData.companyId;
            if (isAdmin) {
                const override = localStorage.getItem(OVERRIDE_KEY);
                if (override) activeCompanyId = override;

                // Fetch companies from database for super admin
                try {
                    const response = await fetch('/api/companies');
                    const data = await response.json();
                    if (data.success && data.tenants) {
                        setAllTenants(data.tenants);
                    } else {
                        // Fallback to static config
                        setAllTenants(getAllTenants());
                    }
                } catch (fetchError) {
                    console.error('Error fetching companies from API:', fetchError);
                    setAllTenants(getAllTenants());
                }

                // Super Admin has ADMIN license by default
                setUserLicenseState('ADMIN');
            } else {
                // Load user's license from storage or default to INSTRUCTEUR
                const storedLicense = localStorage.getItem(LICENSE_KEY) as LicenseType | null;
                setUserLicenseState(storedLicense || 'INSTRUCTEUR');
            }

            // Load tenant config - try from fetched tenants first, then static
            let tenant: TenantConfig | null = null;

            // For super admin, look in the fetched tenants
            if (isAdmin && allTenants.length > 0) {
                tenant = allTenants.find(t => t.id === activeCompanyId) || null;
            }

            // Fallback to static config
            if (!tenant) {
                tenant = getTenantConfig(activeCompanyId);
            }

            // If still no tenant but we have a companyId, create a minimal config
            if (!tenant && activeCompanyId) {
                try {
                    const response = await fetch('/api/companies');
                    const data = await response.json();
                    if (data.success && data.tenants) {
                        tenant = data.tenants.find((t: TenantConfig) => t.id === activeCompanyId) || null;
                    }
                } catch (e) {
                    console.error('Error fetching tenant:', e);
                }
            }

            setCurrentTenant(tenant);

            // Load contractors if INTERNAL tenant
            if (tenant?.type === 'INTERNAL') {
                setContractors(getContractors(tenant.id));
            }

        } catch (e) {
            console.error('Error loading tenant:', e);
        }

        setIsLoading(false);
    }, [allTenants]);

    useEffect(() => {
        loadTenant();

        // Listen for storage changes (Super Admin switching)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === OVERRIDE_KEY || e.key === SESSION_KEY) {
                loadTenant();
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [loadTenant]);

    // Switch tenant (Super Admin only)
    const switchTenant = useCallback((tenantId: string) => {
        if (!isSuperAdmin) {
            console.warn('Only Super Admin can switch tenants');
            return;
        }

        localStorage.setItem(OVERRIDE_KEY, tenantId);

        // Trigger storage event for other tabs
        window.dispatchEvent(new StorageEvent('storage', {
            key: OVERRIDE_KEY,
            newValue: tenantId,
        }));

        loadTenant();
    }, [isSuperAdmin, loadTenant]);

    // Set user license
    const setUserLicense = useCallback((license: LicenseType) => {
        localStorage.setItem(LICENSE_KEY, license);
        setUserLicenseState(license);
    }, []);

    // Check if user can access a module
    const canAccessModule = useCallback((module: AccessModule): boolean => {
        if (!userLicense) return false;
        if (isSuperAdmin) return true; // Super Admin can access everything
        return canAccess(userLicense, module);
    }, [userLicense, isSuperAdmin]);

    // Calculate costs
    const licenseCost = currentTenant ? calculateTenantLicenseCost(currentTenant.id) : 0;
    const agentFees = currentTenant ? calculateAgentFees(currentTenant.id) : 0;
    const totalAnnualCost = currentTenant ? calculateTotalAnnualCost(currentTenant.id) : 0;

    const value: TenantContextValue = {
        currentTenant,
        isLoading,
        userLicense,
        canAccessModule,
        licenseCost,
        agentFees,
        totalAnnualCost,
        isSuperAdmin,
        allTenants,
        contractors,
        switchTenant,
        setUserLicense,
        refreshTenant: loadTenant,
    };

    return (
        <TenantContext.Provider value={value}>
            {children}
        </TenantContext.Provider>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// HOOK
// ═══════════════════════════════════════════════════════════════════════

export function useTenant() {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
}

// ═══════════════════════════════════════════════════════════════════════
// ACCESS GATE COMPONENT
// ═══════════════════════════════════════════════════════════════════════

interface AccessGateProps {
    module: keyof typeof LICENSE_FEATURES.ADMIN.canAccess;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export function AccessGate({ module, children, fallback = null }: AccessGateProps) {
    const { canAccessModule } = useTenant();

    if (!canAccessModule(module)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}

// ═══════════════════════════════════════════════════════════════════════
// LICENSE UPGRADE PROMPT
// ═══════════════════════════════════════════════════════════════════════

interface LicenseUpgradeProps {
    requiredLicense: LicenseType;
    module: string;
}

export function LicenseUpgradePrompt({ requiredLicense, module }: LicenseUpgradeProps) {
    const licenseInfo = LICENSE_PRICING[requiredLicense];

    return (
        <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-2xl p-6 text-center">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="text-lg font-black text-slate-800 mb-2">
                Accès {licenseInfo.name} Requis
            </h3>
            <p className="text-sm text-slate-500 mb-4">
                Le module <span className="font-bold">{module}</span> nécessite une licence{' '}
                <span className="font-bold text-amber-600">{licenseInfo.name}</span> ({licenseInfo.icon}).
            </p>
            <div className="text-2xl font-black text-slate-800 mb-4">
                ${licenseInfo.pricePerYear}<span className="text-sm font-normal text-slate-500">/an</span>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm uppercase rounded-xl hover:shadow-lg transition">
                Contacter Admin
            </button>
        </div>
    );
}

// Re-export for convenience
export { LICENSE_PRICING, LICENSE_FEATURES, ADDITIONAL_FEES };
export type { LicenseType, AccessModule };
