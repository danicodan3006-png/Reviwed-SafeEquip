import { useSession } from 'next-auth/react';
import type { SystemRole } from '@prisma/client';

export interface PermissionConfig {
    roles: SystemRole[];
    action: string;
}

// Role-based permissions mapping
const ROLE_PERMISSIONS: Record<SystemRole, string[]> = {
    SUPER_ADMIN: ['*'], // Full access

    DEPARTMENT_MANAGER: [
        'APPROVE_BUDGET',
        'VALIDATE_ANNUAL_PLAN',
        'APPROVE_TRAINING_PLAN',
        'VIEW_ALL_DEPARTMENT',
        'APPROVE_PERMIT_L2',
        'MANAGE_TEAM',
    ],

    HSE_OFFICER: [
        'RECORD_INCIDENT',
        'CONDUCT_INSPECTION',
        'ISSUE_SAFETY_ALERT',
        'APPROVE_JSA',
        'VIEW_HSE_REPORTS',
        'VALIDATE_RISK_ASSESSMENT',
    ],

    TECHNICAL_ENDORSER: [
        'TECHNICAL_ENDORSEMENT',
        'VERIFY_COMPETENCE',
        'VALIDATE_RISK_ASSESSMENT',
        'APPROVE_CRITICAL_PERMIT',
    ],

    COORDINATOR: [
        'SCHEDULE_OPERATIONS',
        'COORDINATE_TEAMS',
        'MANAGE_RESOURCES',
        'VIEW_PLANNING',
    ],

    SUPERVISOR: [
        'CREATE_PERMIT',
        'RECORD_ATTENDANCE',
        'VALIDATE_HANDOVER',
        'MANAGE_TEAM_MEMBERS',
        'APPROVE_PERMIT_L1',
    ],

    TRAINER: [
        'CREATE_SESSION',
        'RECORD_SCORES',
        'CERTIFY_COMPETENCE',
        'SCHEDULE_REFRESHER',
        'VIEW_TRAINING_PLANS',
    ],

    AREA_CONTROLLER: [
        'AREA_AUTHORIZATION',
        'SUSPEND_PERMIT',
        'CLOSE_PERMIT',
        'VIEW_SIMOPS',
        'MANAGE_ZONE',
    ],

    HR_MANAGER: [
        'CREATE_EMPLOYEE',
        'ASSIGN_ROLE',
        'TRANSFER_EMPLOYEE',
        'GENERATE_HR_REPORT',
        'VIEW_ALL_EMPLOYEES',
    ],

    DATA_CLERK: [
        'IMPORT_DATA',
        'RECORD_ENTRY',
        'UPDATE_RECORDS',
    ],

    OPERATOR: [
        'VIEW_OWN_PROFILE',
        'VIEW_OWN_CERTIFICATIONS',
        'VIEW_OWN_TRAININGS',
        'VIEW_ACTIVE_PERMITS',
    ],
};

export function usePermissions() {
    const { data: session } = useSession();
    const roles = session?.user?.roles || [];

    const hasRole = (role: SystemRole): boolean => {
        return roles.includes(role);
    };

    const hasAnyRole = (requiredRoles: SystemRole[]): boolean => {
        return requiredRoles.some(role => roles.includes(role));
    };

    const can = (action: string): boolean => {
        // Super admin has all permissions
        if (roles.includes('SUPER_ADMIN')) {
            return true;
        }

        // Check if any of user's roles grants the action
        return roles.some(role => {
            const permissions = ROLE_PERMISSIONS[role as SystemRole] || [];
            return permissions.includes('*') || permissions.includes(action);
        });
    };

    const getPrimaryRole = (): SystemRole | null => {
        if (roles.length === 0) return null;

        // Priority order
        const priorityOrder: SystemRole[] = [
            'SUPER_ADMIN',
            'DEPARTMENT_MANAGER',
            'HSE_OFFICER',
            'TECHNICAL_ENDORSER',
            'COORDINATOR',
            'SUPERVISOR',
            'TRAINER',
            'AREA_CONTROLLER',
            'HR_MANAGER',
            'DATA_CLERK',
            'OPERATOR',
        ];

        for (const role of priorityOrder) {
            if (roles.includes(role)) {
                return role;
            }
        }

        return roles[0] as SystemRole;
    };

    return {
        roles,
        hasRole,
        hasAnyRole,
        can,
        getPrimaryRole,
        isAuthenticated: !!session,
        user: session?.user,
    };
}
