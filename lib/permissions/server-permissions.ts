/**
 * Server-Side Permission Validation
 * 
 * Use this in API routes to validate user permissions before performing operations.
 * This is the REAL security layer - client-side checks are just for UX.
 */

import { prisma } from '@/lib/prisma';

/**
 * Check if a user has a specific permission
 * 
 * @param userId - The user's ID
 * @param requiredPermission - The permission code to check (e.g., 'users.create')
 * @returns true if user has permission, false otherwise
 */
export async function userHasPermission(
    userId: string,
    requiredPermission: string
): Promise<boolean> {
    try {
        // Fetch user with their custom role and permissions
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                customRole: {
                    include: {
                        rolePermissions: {
                            include: {
                                permission: true,
                            },
                        },
                    },
                },
            },
        });

        if (!user || !user.customRole) {
            return false;
        }

        // Extract permission codes
        const userPermissions = user.customRole.rolePermissions.map(
            rp => rp.permission.code
        );

        // Wildcard permission grants everything
        if (userPermissions.includes('*')) {
            return true;
        }

        // Check exact permission
        if (userPermissions.includes(requiredPermission)) {
            return true;
        }

        // Check wildcard category (e.g., 'users.*' matches 'users.create')
        const category = requiredPermission.split('.')[0];
        if (userPermissions.includes(`${category}.*`)) {
            return true;
        }

        return false;
    } catch (error) {
        console.error('Error checking user permission:', error);
        return false;
    }
}

/**
 * Check if a user has ANY of the specified permissions
 * 
 * @param userId - The user's ID
 * @param requiredPermissions - Array of permission codes
 * @returns true if user has at least one permission, false otherwise
 */
export async function userHasAnyPermission(
    userId: string,
    requiredPermissions: string[]
): Promise<boolean> {
    for (const permission of requiredPermissions) {
        if (await userHasPermission(userId, permission)) {
            return true;
        }
    }
    return false;
}

/**
 * Check if a user has ALL of the specified permissions
 * 
 * @param userId - The user's ID
 * @param requiredPermissions - Array of permission codes
 * @returns true if user has all permissions, false otherwise
 */
export async function userHasAllPermissions(
    userId: string,
    requiredPermissions: string[]
): Promise<boolean> {
    for (const permission of requiredPermissions) {
        if (!(await userHasPermission(userId, permission))) {
            return false;
        }
    }
    return true;
}

/**
 * Require permission in API route
 * 
 * Usage in API route:
 * ```ts
 * export async function POST(req: Request) {
 *   const userId = await getUserIdFromSession(req);
 *   await requirePermission(userId, 'users.create');
 *   
 *   // Rest of your code...
 * }
 * ```
 * 
 * Throws error with 403 status if permission is denied
 */
export async function requirePermission(
    userId: string | null,
    requiredPermission: string
): Promise<void> {
    if (!userId) {
        throw new Error('Unauthorized: No user ID provided');
    }

    const hasPermission = await userHasPermission(userId, requiredPermission);

    if (!hasPermission) {
        throw new Error(`Forbidden: Missing permission '${requiredPermission}'`);
    }
}

/**
 * Get user ID from session/request
 * 
 * Extracts user ID from cookies or session storage.
 * Currently uses simple cookie-based approach for compatibility with /test-login.
 * 
 * TODO: Migrate to JWT tokens in httpOnly cookies for production
 */
export function getUserIdFromCookie(req: Request): string | null {
    try {
        const cookieHeader = req.headers.get('cookie');
        if (!cookieHeader) return null;

        // Parse safeequip_user_id cookie (set by /test-login)
        const match = cookieHeader.match(/safeequip_user_id=([^;]+)/);
        if (match && match[1]) {
            return decodeURIComponent(match[1]);
        }

        return null;
    } catch (error) {
        console.error('Error getting user ID from cookie:', error);
        return null;
    }
}

/**
 * Get user ID from JWT (Future implementation)
 * 
 * For production, use this instead of cookies.
 * Requires JWT_SECRET env var and jwt library.
 */
export function getUserIdFromJWT(req: Request): string | null {
    try {
        const authHeader = req.headers.get('authorization');
        if (!authHeader?.startsWith('Bearer ')) return null;

        // const token = authHeader.substring(7);
        // const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        // return decoded.userId;

        // TODO: Implement JWT verification
        return null;
    } catch (error) {
        console.error('Error getting user ID from JWT:', error);
        return null;
    }
}

/**
 * Alias for current implementation (uses cookies)
 * Change this to getUserIdFromJWT when ready for JWT migration
 */
export const getUserIdFromSession = getUserIdFromCookie;
