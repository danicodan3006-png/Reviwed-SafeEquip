import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * GET /api/permissions/list
 * Liste toutes les permissions système
 * 
 * Required permission: 'roles.view' (viewing permissions is part of roles management)
 */
export async function GET(request: Request) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(request);

    try {
        await requirePermission(userId, 'roles.view');
    } catch (error: any) {
        console.error('[API] Permission denied for roles.view (permissions list):', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get('category');

        const where = category && category !== 'all'
            ? { category }
            : {};

        const permissions = await prisma.permission.findMany({
            where,
            orderBy: [
                { category: 'asc' },
                { code: 'asc' },
            ],
        });

        // Group by category
        const grouped = permissions.reduce((acc, perm) => {
            if (!acc[perm.category]) {
                acc[perm.category] = [];
            }
            acc[perm.category].push(perm);
            return acc;
        }, {} as Record<string, typeof permissions>);

        return NextResponse.json({
            success: true,
            permissions,
            grouped,
            count: permissions.length,
        });
    } catch (error) {
        console.error('Error listing permissions:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}
