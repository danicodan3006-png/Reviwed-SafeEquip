// lib/useCurrentUser.ts
// Hook pour obtenir l'utilisateur actuellement connecté et son companyId (Multi-Tenancy)
// Supporte le Super Admin override pour le switcher multi-tenant

"use client";

import { useEffect, useState } from 'react';

export interface CurrentUser {
    email: string;
    name: string;
    companyId: string;
    companyName: string;
    loggedInAt: string;
}

// Super Admin email constant
const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';

export function useCurrentUser() {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeCompanyId, setActiveCompanyId] = useState<string | null>(null);

    useEffect(() => {
        const session = localStorage.getItem('safeequip_session');
        if (session) {
            try {
                const userData = JSON.parse(session);
                setUser(userData);

                // Vérifier si Super Admin avec override
                if (userData.email === SUPER_ADMIN_EMAIL) {
                    const override = localStorage.getItem('safeequip_admin_override_company');
                    setActiveCompanyId(override || userData.companyId);
                } else {
                    setActiveCompanyId(userData.companyId);
                }
            } catch (e) {
                setUser(null);
                setActiveCompanyId(null);
            }
        }
        setIsLoading(false);
    }, []);

    // Écouter les changements de l'override (pour rafraîchir quand le Super Admin change de société)
    useEffect(() => {
        const handleStorageChange = () => {
            if (user?.email === SUPER_ADMIN_EMAIL) {
                const override = localStorage.getItem('safeequip_admin_override_company');
                setActiveCompanyId(override || user.companyId);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [user]);

    const isSuperAdmin = user?.email === SUPER_ADMIN_EMAIL;

    return {
        user,
        isLoading,
        companyId: activeCompanyId,
        isSuperAdmin
    };
}

// Fonction utilitaire pour filtrer les données par tenant
export function filterByTenant<T extends { companyId?: string }>(
    data: T[],
    userCompanyId: string | null
): T[] {
    if (!userCompanyId) return [];
    return data.filter(item => item.companyId === userCompanyId);
}

// Fonction pour injecter le companyId lors de la création
export function injectTenantId<T>(data: T, companyId: string): T & { companyId: string } {
    return { ...data, companyId };
}

// Obtenir le companyId actif (avec support Super Admin override)
export function getCurrentCompanyId(): string | null {
    if (typeof window === 'undefined') return null;

    const session = localStorage.getItem('safeequip_session');
    if (!session) return null;

    try {
        const userData = JSON.parse(session);

        // Vérifier Super Admin override
        if (userData.email === SUPER_ADMIN_EMAIL) {
            const override = localStorage.getItem('safeequip_admin_override_company');
            return override || userData.companyId || null;
        }

        return userData.companyId || null;
    } catch (e) {
        return null;
    }
}
