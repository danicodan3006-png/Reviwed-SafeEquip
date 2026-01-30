import { ReactNode } from 'react';
import { usePermissions } from '@/hooks/usePermissions';
import type { SystemRole } from '@prisma/client';

interface RoleGateProps {
    children: ReactNode;
    allowedRoles: SystemRole[];
    fallback?: ReactNode;
}

/**
 * RoleGate Component
 * 
 * Conditionally renders children based on user roles.
 * Only renders if user has at least one of the allowed roles.
 * 
 * @example
 * <RoleGate allowedRoles={['SUPERVISOR', 'DEPARTMENT_MANAGER']}>
 *   <CreatePermitButton />
 * </RoleGate>
 */
export function RoleGate({ children, allowedRoles, fallback = null }: RoleGateProps) {
    const { hasAnyRole } = usePermissions();

    if (!hasAnyRole(allowedRoles)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}

interface PermissionGateProps {
    children: ReactNode;
    action: string;
    fallback?: ReactNode;
}

/**
 * PermissionGate Component
 * 
 * Conditionally renders children based on user permissions.
 * Only renders if user can perform the specified action.
 * 
 * @example
 * <PermissionGate action="APPROVE_PERMIT_L2">
 *   <ApproveButton />
 * </PermissionGate>
 */
export function PermissionGate({ children, action, fallback = null }: PermissionGateProps) {
    const { can } = usePermissions();

    if (!can(action)) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}
