/**
 * usePermissions Hook
 * 
 * Client-side hook to check user permissions based on their CustomRole.
 * Reads from localStorage session and provides permission checking utilities.
 */

import { useState, useEffect } from 'react';
import { AccessLevel } from '@prisma/client';

interface CustomRole {
    id: string;
    title: string;
    accessLevel: AccessLevel;
}

interface Session {
    email: string;
    name: string;
    companyId: string;
    companyName: string;
    customRole?: CustomRole;
    accessLevel?: AccessLevel;
    loggedInAt: string;
}

interface PermissionHook {
    session: Session | null;
    isLoading: boolean;
    hasPermission: (permission: string) => boolean;
    hasAnyPermission: (permissions: string[]) => boolean;
    hasAllPermissions: (permissions: string[]) => boolean;
    isLevel: (level: AccessLevel) => boolean;
    isLevelOrHigher: (level: AccessLevel) => boolean;
    userRole: string | null;
    userName: string | null;
    companyName: string | null;
}

// Access level hierarchy (higher index = higher access)
const ACCESS_HIERARCHY: AccessLevel[] = [
    'LEVEL_6B', // 0 - Lowest
    'LEVEL_6A', // 1
    'LEVEL_5B', // 2
    'LEVEL_5A', // 3
    'LEVEL_4B', // 4
    'LEVEL_4A', // 5
    'LEVEL_3B', // 6
    'LEVEL_3A', // 7
    'LEVEL_2B', // 8
    'LEVEL_2A', // 9
    'LEVEL_1B', // 10
    'LEVEL_1A', // 11 - Highest
];

// Permission matrix - which permissions each level has
const PERMISSION_MATRIX: Record<AccessLevel, string[]> = {
    LEVEL_1A: ['*'], // All permissions
    LEVEL_1B: [
        'attendance.*', 'users.view', 'users.create', 'users.update', 'training.*',
        'vme.*', 'permit.*', 'incident.*', 'reports.*', 'company.view_settings'
    ],
    LEVEL_2A: [
        'attendance.*', 'users.view', 'users.create', 'users.update', 'training.*',
        'vme.*', 'permit.view', 'permit.request', 'permit.approve', 'incident.*', 'reports.hse', 'reports.training'
    ],
    LEVEL_2B: [
        'attendance.view', 'attendance.create', 'attendance.export', 'users.view', 'users.create',
        'training.*', 'vme.view', 'vme.create', 'vme.update', 'vme.inspect',
        'permit.view', 'permit.request', 'permit.approve', 'incident.*', 'reports.hse'
    ],
    LEVEL_3A: [
        'attendance.view', 'attendance.create', 'attendance.export', 'users.view',
        'training.view', 'training.create', 'training.update', 'training.assign', 'training.validate',
        'vme.view', 'vme.create', 'vme.update', 'vme.inspect',
        'permit.view', 'permit.request', 'permit.approve', 'incident.view', 'incident.create', 'incident.investigate'
    ],
    LEVEL_3B: [
        'attendance.view', 'attendance.create', 'users.view',
        'training.view', 'training.create', 'training.assign', 'training.validate',
        'vme.view', 'vme.create', 'vme.inspect',
        'permit.view', 'permit.request', 'incident.view', 'incident.create'
    ],
    LEVEL_4A: [
        'attendance.view', 'attendance.create', 'attendance.export', 'users.view',
        'training.view', 'training.create', 'training.update', 'training.assign', 'training.validate',
        'vme.view', 'vme.create', 'vme.update', 'vme.inspect',
        'permit.view', 'permit.request', 'permit.approve',
        'incident.view', 'incident.create', 'incident.investigate',
        'reports.hse', 'reports.training'
    ],
    LEVEL_4B: [
        'attendance.view', 'attendance.create', 'users.view',
        'training.view', 'training.create', 'training.assign',
        'vme.view', 'vme.create', 'vme.inspect',
        'permit.view', 'permit.request', 'incident.view', 'incident.create'
    ],
    LEVEL_5A: [
        'attendance.view', 'attendance.create',
        'training.view', 'training.create',
        'vme.view', 'vme.create', 'vme.update', 'vme.inspect',
        'permit.view', 'permit.request', 'incident.view', 'incident.create'
    ],
    LEVEL_5B: [
        'attendance.view', 'attendance.create',
        'training.view', 'training.create',
        'vme.view', 'vme.create', 'vme.update', 'vme.inspect',
        'permit.view', 'permit.request', 'incident.view', 'incident.create'
    ],
    LEVEL_6A: [
        'attendance.view', 'attendance.create',
        'training.view',
        'vme.view',
        'permit.view', 'incident.view', 'incident.create'
    ],
    LEVEL_6B: [
        'attendance.view',
        'training.view',
        'vme.view',
        'incident.view'
    ],
};

export function usePermissions(): PermissionHook {
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load session from localStorage
        const loadSession = () => {
            try {
                const sessionStr = localStorage.getItem('safeequip_session');
                if (sessionStr) {
                    const parsed = JSON.parse(sessionStr);
                    setSession(parsed);
                }
            } catch (error) {
                console.error('Error loading session:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadSession();

        // Listen for storage changes (for multi-tab sync)
        window.addEventListener('storage', loadSession);
        return () => window.removeEventListener('storage', loadSession);
    }, []);

    const getUserAccessLevel = (): AccessLevel | null => {
        // Super Admin (Zeus) always has LEVEL_1A
        if (session?.email === 'dank@opticampustech.com' || (session as any)?.isSuperAdmin) {
            return 'LEVEL_1A';
        }
        return session?.customRole?.accessLevel || session?.accessLevel || null;
    };

    const hasPermission = (permission: string): boolean => {
        const accessLevel = getUserAccessLevel();
        if (!accessLevel) return false;

        const userPermissions = PERMISSION_MATRIX[accessLevel] || [];

        // Check for wildcard (all permissions)
        if (userPermissions.includes('*')) return true;

        // Check for exact match
        if (userPermissions.includes(permission)) return true;

        // Check for wildcard category (e.g., 'attendance.*')
        const category = permission.split('.')[0];
        if (userPermissions.includes(`${category}.*`)) return true;

        return false;
    };

    const hasAnyPermission = (permissions: string[]): boolean => {
        return permissions.some(p => hasPermission(p));
    };

    const hasAllPermissions = (permissions: string[]): boolean => {
        return permissions.every(p => hasPermission(p));
    };

    const isLevel = (level: AccessLevel): boolean => {
        const userLevel = getUserAccessLevel();
        return userLevel === level;
    };

    const isLevelOrHigher = (level: AccessLevel): boolean => {
        const userLevel = getUserAccessLevel();
        if (!userLevel) return false;

        const userIndex = ACCESS_HIERARCHY.indexOf(userLevel);
        const requiredIndex = ACCESS_HIERARCHY.indexOf(level);

        return userIndex >= requiredIndex;
    };

    return {
        session,
        isLoading,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        isLevel,
        isLevelOrHigher,
        userRole: session?.customRole?.title || null,
        userName: session?.name || null,
        companyName: session?.companyName || null,
    };
}
