/**
 * AUTHORIZATION - Helpers pour vérifier permissions utilisateur
 * Système centralisé de vérification d'autorisation
 */

import prisma from '@/lib/prisma';
import { DEFAULT_PERMISSION_MATRIX, matchesPermissionPattern } from './permission-matrix';
import { getAccessLevelNumber } from './access-levels';

/**
 * Récupérer toutes les permissions d'un utilisateur
 * Combine permissions par défaut du niveau d'accès + permissions custom du rôle
 */
export async function getUserPermissions(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            customRole: {
                include: {
                    permissions: true,
                },
            },
        },
    });

    if (!user?.customRole) {
        return [];
    }

    // Permissions de base du niveau d'accès
    const defaultPerms = DEFAULT_PERMISSION_MATRIX[user.customRole.accessLevel] || [];

    // Permissions custom du rôle
    const customPerms = user.customRole.permissions
        .filter((p) => p.isActive)
        .map((p) => p.code);

    // Combiner sans doublons
    return [...new Set([...defaultPerms, ...customPerms])];
}

/**
 * Vérifier si l'utilisateur a une permission spécifique
 */
export async function userHasPermission(
    userId: string,
    permission: string
): Promise<boolean> {
    const permissions = await getUserPermissions(userId);

    // Wildcard total
    if (permissions.includes('*')) return true;

    // Match direct
    if (permissions.includes(permission)) return true;

    // Match avec pattern (ex: "attendance.*" match "attendance.create")
    return permissions.some((p) => matchesPermissionPattern(permission, p));
}

/**
 * Vérifier si l'utilisateur a AU MOINS UNE des permissions listées
 */
export async function userHasAnyPermission(
    userId: string,
    permissions: string[]
): Promise<boolean> {
    for (const perm of permissions) {
        if (await userHasPermission(userId, perm)) {
            return true;
        }
    }
    return false;
}

/**
 * Vérifier si l'utilisateur a TOUTES les permissions listées
 */
export async function userHasAllPermissions(
    userId: string,
    permissions: string[]
): Promise<boolean> {
    for (const perm of permissions) {
        if (!(await userHasPermission(userId, perm))) {
            return false;
        }
    }
    return true;
}

/**
 * Vérifier permission ou lever une erreur
 * @throws Error si permission manquante
 */
export async function requirePermission(
    userId: string,
    permission: string,
    customMessage?: string
): Promise<void> {
    const hasPermission = await userHasPermission(userId, permission);

    if (!hasPermission) {
        throw new Error(
            customMessage || `Unauthorized: Missing permission "${permission}"`
        );
    }
}

/**
 * Vérifier si un utilisateur peut approuver un autre utilisateur
 * Basé sur la hiérarchie des niveaux d'accès
 */
export async function userCanApproveUser(
    approverId: string,
    targetUserId: string
): Promise<boolean> {
    const [approver, target] = await Promise.all([
        prisma.user.findUnique({
            where: { id: approverId },
            include: { customRole: true },
        }),
        prisma.user.findUnique({
            where: { id: targetUserId },
            include: { customRole: true },
        }),
    ]);

    if (!approver?.customRole || !target?.customRole) {
        return false;
    }

    // L'approbateur doit avoir un niveau hiérarchique supérieur
    return (
        getAccessLevelNumber(approver.customRole.accessLevel) >
        getAccessLevelNumber(target.customRole.accessLevel)
    );
}

/**
 * Obtenir le rôle custom d'un utilisateur avec ses permissions
 */
export async function getUserRole(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            customRole: {
                include: {
                    permissions: true,
                },
            },
        },
    });

    return user?.customRole || null;
}

/**
 * Vérifier si l'utilisateur est admin de sa company
 * (Niveau 1A ou 1B)
 */
export async function isCompanyAdmin(userId: string): Promise<boolean> {
    const role = await getUserRole(userId);

    if (!role) return false;

    return (
        role.accessLevel === 'LEVEL_1A' ||
        role.accessLevel === 'LEVEL_1B'
    );
}

/**
 * Filtrer une liste d'utilisateurs par permission
 * Retourne uniquement les users qui ont la permission spécifiée
 */
export async function filterUsersByPermission(
    userIds: string[],
    permission: string
): Promise<string[]> {
    const filtered: string[] = [];

    for (const userId of userIds) {
        if (await userHasPermission(userId, permission)) {
            filtered.push(userId);
        }
    }

    return filtered;
}

/**
 * Helper pour middleware Next.js API routes
 * Extrait userId de la session et vérifie permission
 */
export async function requirePermissionMiddleware(
    session: { userId?: string } | null,
    permission: string
): Promise<void> {
    if (!session?.userId) {
        throw new Error('Unauthorized: No active session');
    }

    await requirePermission(session.userId, permission);
}
