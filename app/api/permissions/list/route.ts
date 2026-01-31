import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/permissions/list
 * Liste toutes les permissions système
 */
export async function GET(request: Request) {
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
