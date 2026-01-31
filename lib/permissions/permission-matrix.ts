/**
 * PERMISSION MATRIX - Matrice de permissions par défaut par niveau d'accès
 * Définit les permissions de base accordées à chaque niveau
 */

import { AccessLevel } from '@prisma/client';

/**
 * Matrice de permissions par défaut
 * Format: "module.action" (ex: "attendance.create", "handover.approve")
 */
export const DEFAULT_PERMISSION_MATRIX: Record<AccessLevel, string[]> = {
    // ========== NIVEAU 1: EXÉCUTIF ==========
    LEVEL_1A: ['*'], // Super Admin - Toutes permissions

    LEVEL_1B: [
        'dashboard.*',
        'reports.*',
        'analytics.*',
        'settings.view',
        'settings.manage',
        'company.view',
        'escalation.view',
    ],

    // ========== NIVEAU 2: DIRECTION ==========
    LEVEL_2A: [
        'dashboard.view',
        'reports.view',
        'reports.export',
        'analytics.view',

        // Attendance & Handover
        'attendance.view',
        'attendance.approve',
        'handover.view',
        'handover.validate',

        // Training & HR
        'training.view',
        'training.plan',
        'training.budget',
        'agent.view',
        'agent.manage',
        'team.view',
        'team.manage',

        // Incidents & Safety
        'incident.view',
        'incident.resolve',
        'checklist.view',

        // Settings
        'settings.view',
    ],

    LEVEL_2B: [
        'dashboard.view',
        'reports.view',

        'attendance.view',
        'handover.view',
        'training.view',
        'incident.view',
        'team.view',
        'agent.view',
    ],

    // ========== NIVEAU 3: MANAGEMENT ==========
    LEVEL_3A: [
        'dashboard.view',

        // Attendance & Handover
        'attendance.view',
        'attendance.create',
        'attendance.edit',
        'handover.view',
        'handover.submit',
        'handover.edit',

        // Training
        'training.view',
        'training.schedule',

        // Incidents
        'incident.view',
        'incident.investigate',
        'incident.report',

        // Teams
        'team.view',
    ],

    LEVEL_3B: [
        'dashboard.view',

        'attendance.view',
        'handover.view',
        'training.view',
        'incident.view',
        'team.view',
    ],

    // ========== NIVEAU 4: SUPERVISION TERRAIN ==========
    LEVEL_4A: [
        'dashboard.view',

        // Attendance & Handover (Core Supervisor Functions)
        'attendance.view',
        'attendance.create',
        'handover.view',
        'handover.create',
        'handover.submit',

        // Incidents & Safety
        'incident.view',
        'incident.report',
        'checklist.view',
        'checklist.complete',

        // Escalations
        'escalation.create',
        'escalation.view',

        // Training (view only)
        'training.view',
    ],

    LEVEL_4B: [
        'dashboard.view',

        'attendance.view',
        'handover.view',
        'handover.create',
        'checklist.view',
        'checklist.complete',
        'incident.view',
    ],

    // ========== NIVEAU 5: TECHNIQUE ==========
    LEVEL_5A: [
        'dashboard.view',

        // Training (Deliver)
        'training.view',
        'training.deliver',
        'training.assist',

        // Permits & Endorsements
        'permit.view',
        'permit.request',
        'permit.endorse',

        // Inspections
        'inspection.view',
        'inspection.conduct',
        'vme.inspect',

        // Checklists
        'checklist.view',
        'checklist.validate',
    ],

    LEVEL_5B: [
        'dashboard.view',

        'training.view',
        'training.assist',
        'permit.view',
        'inspection.view',
        'checklist.view',
    ],

    // ========== NIVEAU 6: OPÉRATIONNEL ==========
    LEVEL_6A: [
        'dashboard.view',

        // Basic operational permissions
        'attendance.view',
        'handover.view',
        'training.view',
        'training.receive',
        'checklist.view',
        'checklist.complete',
        'permit.view',
    ],

    LEVEL_6B: [
        'dashboard.view',

        // Minimal permissions
        'attendance.view',
        'training.view',
        'training.receive',
    ],
};

/**
 * Catégories de permissions avec descriptions
 */
export const PERMISSION_CATEGORIES = {
    ATTENDANCE: {
        name: 'Pointage Digital',
        permissions: [
            'attendance.view',
            'attendance.create',
            'attendance.edit',
            'attendance.approve',
        ],
    },
    HANDOVER: {
        name: 'Handovers',
        permissions: [
            'handover.view',
            'handover.create',
            'handover.submit',
            'handover.edit',
            'handover.validate',
        ],
    },
    TRAINING: {
        name: 'Formation',
        permissions: [
            'training.view',
            'training.receive',
            'training.assist',
            'training.deliver',
            'training.schedule',
            'training.plan',
            'training.budget',
        ],
    },
    INCIDENT: {
        name: 'Incidents HSE',
        permissions: [
            'incident.view',
            'incident.report',
            'incident.investigate',
            'incident.resolve',
        ],
    },
    PERMIT: {
        name: 'Permis de Travail',
        permissions: [
            'permit.view',
            'permit.request',
            'permit.endorse',
            'permit.approve',
        ],
    },
    TEAM: {
        name: 'Gestion Équipes',
        permissions: [
            'team.view',
            'team.manage',
            'agent.view',
            'agent.manage',
        ],
    },
    CHECKLIST: {
        name: 'Checklists',
        permissions: [
            'checklist.view',
            'checklist.complete',
            'checklist.validate',
        ],
    },
    INSPECTION: {
        name: 'Inspections',
        permissions: [
            'inspection.view',
            'inspection.conduct',
            'vme.inspect',
        ],
    },
    REPORTS: {
        name: 'Rapports',
        permissions: [
            'reports.view',
            'reports.export',
            'analytics.view',
            'dashboard.view',
        ],
    },
    SETTINGS: {
        name: 'Paramètres',
        permissions: [
            'settings.view',
            'settings.manage',
            'company.view',
        ],
    },
    ESCALATION: {
        name: 'Escalades',
        permissions: [
            'escalation.view',
            'escalation.create',
        ],
    },
};

/**
 * Obtenir toutes les permissions d'un niveau (y compris wildcards expandus)
 */
export function getPermissionsForLevel(level: AccessLevel): string[] {
    const permissions = DEFAULT_PERMISSION_MATRIX[level] || [];

    // Si wildcard total, retourner toutes les permissions
    if (permissions.includes('*')) {
        return getAllPermissions();
    }

    // Expand wildcards partiels (ex: "dashboard.*")
    const expanded: string[] = [];
    for (const perm of permissions) {
        if (perm.endsWith('.*')) {
            const prefix = perm.slice(0, -2);
            const matchingPerms = getAllPermissions().filter(p =>
                p.startsWith(prefix + '.')
            );
            expanded.push(...matchingPerms);
        } else {
            expanded.push(perm);
        }
    }

    return [...new Set(expanded)];
}

/**
 * Obtenir toutes les permissions définies dans le système
 */
export function getAllPermissions(): string[] {
    const allPerms: string[] = [];
    for (const category of Object.values(PERMISSION_CATEGORIES)) {
        allPerms.push(...category.permissions);
    }
    return [...new Set(allPerms)];
}

/**
 * Vérifier si une permission correspond à un pattern
 */
export function matchesPermissionPattern(
    permission: string,
    pattern: string
): boolean {
    if (pattern === '*') return true;
    if (pattern.endsWith('.*')) {
        const prefix = pattern.slice(0, -2);
        return permission.startsWith(prefix + '.');
    }
    return permission === pattern;
}
