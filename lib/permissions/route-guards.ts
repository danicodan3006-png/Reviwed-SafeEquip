/**
 * Route Guards - Permission-based Route Protection
 * 
 * This module defines which routes require which permissions.
 * Used by middleware to enforce access control.
 */

export type RoutePermission = {
    path: string;
    permission: string | string[]; // Single permission or any of multiple
    requireAll?: boolean; // If true with array, require ALL permissions
};

/**
 * Route Permission Map
 * 
 * Maps application routes to required permissions.
 * Supports:
 * - Single permission: 'users.view'
 * - Any permission (OR): ['users.view', 'users.create']
 * - All permissions (AND): ['users.view', 'users.create'] + requireAll: true
 */
export const ROUTE_PERMISSIONS: RoutePermission[] = [
    // ========== Settings Routes ==========
    {
        path: '/settings',
        permission: 'company.view_settings',
    },
    {
        path: '/settings/roles',
        permission: 'roles.view',
    },

    // ========== User Management ==========
    {
        path: '/users',
        permission: 'users.view',
    },
    {
        path: '/users/create',
        permission: 'users.create',
    },
    {
        path: '/users/edit',
        permission: 'users.update',
    },

    // ========== Attendance ==========
    {
        path: '/attendance',
        permission: 'attendance.view',
    },
    {
        path: '/attendance/report',
        permission: ['attendance.view', 'attendance.export'],
    },

    // ========== Training ==========
    {
        path: '/training',
        permission: 'training.view',
    },
    {
        path: '/training/create',
        permission: 'training.create',
    },
    {
        path: '/training/certifications',
        permission: 'training.certify',
    },

    // ========== VME (Vehicle/Equipment) ==========
    {
        path: '/vme',
        permission: 'vme.view',
    },
    {
        path: '/vme/create',
        permission: 'vme.create',
    },
    {
        path: '/vme/maintenance',
        permission: 'vme.maintain',
    },

    // ========== Permit to Work ==========
    {
        path: '/permit',
        permission: 'permit.view',
    },
    {
        path: '/permit/create',
        permission: 'permit.create',
    },
    {
        path: '/permit/approve',
        permission: 'permit.approve',
    },
    {
        path: '/permit/close',
        permission: 'permit.close',
    },

    // ========== Incidents ==========
    {
        path: '/incidents',
        permission: 'incident.view',
    },
    {
        path: '/incidents/create',
        permission: 'incident.create',
    },
    {
        path: '/incidents/investigate',
        permission: 'incident.investigate',
    },

    // ========== Reports ==========
    {
        path: '/reports',
        permission: 'reports.view',
    },
    {
        path: '/reports/generate',
        permission: 'reports.generate',
    },
    {
        path: '/reports/export',
        permission: 'reports.export',
    },

    // ========== Resources ==========
    {
        path: '/resources',
        permission: 'users.view', // Resources typically need users.view
    },

    // ========== Dashboard (accessible to all authenticated users) ==========
    // Dashboard has no permission requirement - all logged-in users can access
];

/**
 * Public routes that don't require authentication
 */
export const PUBLIC_ROUTES = [
    '/',
    '/login',
    '/register',
    '/setup',
    '/test-login',
    '/prince', // Prince of Cockpit - testing access
    '/auth/login',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/auth/error',
    '/api/auth',
];

/**
 * Check if a route requires permission
 * 
 * @param pathname - The route pathname to check
 * @returns The permission requirement or null if public/no requirement
 */
export function getRoutePermission(pathname: string): RoutePermission | null {
    // Check if public route
    if (PUBLIC_ROUTES.some(route => pathname.startsWith(route))) {
        return null;
    }

    // Find exact or prefix match
    const match = ROUTE_PERMISSIONS.find(route => {
        if (pathname === route.path) return true;
        if (pathname.startsWith(route.path + '/')) return true;
        return false;
    });

    return match || null;
}

/**
 * Check if user has required permission(s) for a route
 * 
 * @param userPermissions - User's permission codes array
 * @param routePermission - Required permission(s)
 * @param requireAll - If true, require ALL permissions (AND logic)
 * @returns true if user has access, false otherwise
 */
export function hasRouteAccess(
    userPermissions: string[],
    routePermission: string | string[],
    requireAll: boolean = false
): boolean {
    // Wildcard permission grants everything
    if (userPermissions.includes('*')) {
        return true;
    }

    // Single permission check
    if (typeof routePermission === 'string') {
        return checkPermission(userPermissions, routePermission);
    }

    // Multiple permissions
    if (requireAll) {
        // AND logic - must have ALL permissions
        return routePermission.every(perm => checkPermission(userPermissions, perm));
    } else {
        // OR logic - must have ANY permission
        return routePermission.some(perm => checkPermission(userPermissions, perm));
    }
}

/**
 * Check if user has a specific permission (supports wildcards)
 * 
 * Examples:
 * - checkPermission(['attendance.*'], 'attendance.view') => true
 * - checkPermission(['users.view'], 'users.create') => false
 * - checkPermission(['*'], 'anything') => true
 */
function checkPermission(userPermissions: string[], required: string): boolean {
    // Exact match
    if (userPermissions.includes(required)) {
        return true;
    }

    // Wildcard match (e.g., 'attendance.*' matches 'attendance.view')
    const category = required.split('.')[0];
    if (userPermissions.includes(`${category}.*`)) {
        return true;
    }

    return false;
}

/**
 * Get user permissions from CustomRole
 * 
 * This should be called in middleware/API routes with the user's session
 */
export function getUserPermissions(customRole: any): string[] {
    if (!customRole) return [];

    // If role has wildcard (LEVEL_1A typically), grant all
    if (customRole.accessLevel === 'LEVEL_1A') {
        return ['*'];
    }

    // Extract permission codes from rolePermissions
    const permissions = customRole.rolePermissions?.map(
        (rp: any) => rp.permission.code
    ) || [];

    return permissions;
}
