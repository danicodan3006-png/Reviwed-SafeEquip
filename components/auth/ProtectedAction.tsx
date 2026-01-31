import React from 'react';

/**
 * ProtectedAction Component
 * 
 * Wraps buttons/actions and only renders them if user has required permission.
 * Uses usePermissions hook for client-side permission checking.
 * 
 * Usage:
 * <ProtectedAction permission="users.create">
 *   <button>Create User</button>
 * </ProtectedAction>
 */

interface ProtectedActionProps {
    permission: string | string[];
    requireAll?: boolean;
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export function ProtectedAction({
    permission,
    requireAll = false,
    children,
    fallback = null,
}: ProtectedActionProps) {
    // This will be implemented when we import usePermissions
    // For now, we'll create a simple version
    const hasPermission = usePermissionCheck(permission, requireAll);

    if (!hasPermission) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}

/**
 * Hook to check permissions (client-side)
 * This should use the existing usePermissions hook
 */
function usePermissionCheck(
    permission: string | string[],
    requireAll: boolean
): boolean {
    // Import usePermissions dynamically to avoid circular dependencies
    // In real implementation, this would use the actual hook
    if (typeof window === 'undefined') {
        return true; // Server-side, always render (real check happens in API)
    }

    try {
        const sessionStr = localStorage.getItem('safeequip_session');
        if (!sessionStr) return false;

        const session = JSON.parse(sessionStr);
        const userPermissions = session.customRole?.rolePermissions?.map(
            (rp: any) => rp.permission.code
        ) || [];

        // Wildcard check
        if (userPermissions.includes('*')) return true;

        // Single permission
        if (typeof permission === 'string') {
            return checkPermission(userPermissions, permission);
        }

        // Multiple permissions
        if (requireAll) {
            return permission.every(perm => checkPermission(userPermissions, perm));
        } else {
            return permission.some(perm => checkPermission(userPermissions, perm));
        }
    } catch (error) {
        console.error('Error checking permission:', error);
        return false;
    }
}

function checkPermission(userPermissions: string[], required: string): boolean {
    // Exact match
    if (userPermissions.includes(required)) return true;

    // Wildcard match
    const category = required.split('.')[0];
    if (userPermissions.includes(`${category}.*`)) return true;

    return false;
}

/**
 * ProtectedButton Component
 * 
 * A button that is automatically disabled if user lacks permission.
 * Shows a tooltip explaining why it's disabled.
 */
interface ProtectedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    permission: string | string[];
    requireAll?: boolean;
    disabledMessage?: string;
}

export function ProtectedButton({
    permission,
    requireAll = false,
    disabledMessage = "Vous n'avez pas la permission nécessaire",
    children,
    disabled,
    ...props
}: ProtectedButtonProps) {
    const hasPermission = usePermissionCheck(permission, requireAll);

    return (
        <button
            {...props}
            disabled={disabled || !hasPermission}
            title={!hasPermission ? disabledMessage : props.title}
            style={{
                ...props.style,
                opacity: !hasPermission ? 0.5 : props.style?.opacity,
                cursor: !hasPermission ? 'not-allowed' : props.style?.cursor,
            }}
        >
            {children}
        </button>
    );
}
