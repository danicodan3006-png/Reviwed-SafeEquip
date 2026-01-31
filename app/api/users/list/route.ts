import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * GET /api/users/list?companyId=xxx
 * List all users for a company
 * 
 * Required permission: 'users.view'
 */
export async function GET(req: NextRequest) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(req);

    try {
        await requirePermission(userId, 'users.view');
    } catch (error: any) {
        console.error('[API] Permission denied for users.view:', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get('companyId');

        if (!companyId) {
            return NextResponse.json(
                { success: false, error: 'Company ID required' },
                { status: 400 }
            );
        }

        // Get all users for the company
        const users = await prisma.user.findMany({
            where: {
                companyId,
                isActive: true,
            },
            include: {
                customRole: {
                    select: {
                        id: true,
                        title: true,
                        accessLevel: true,
                        description: true,
                    },
                },
            },
            orderBy: [
                { customRole: { accessLevel: 'asc' } },
                { lastName: 'asc' },
            ],
        });

        // Format response (exclude sensitive data)
        const formattedUsers = users.map(user => ({
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            avatar: user.avatar,
            customRole: user.customRole,
            customRoleId: user.customRoleId,
            emailVerified: user.emailVerified,
            lastLogin: user.lastLogin,
            createdAt: user.createdAt,
        }));

        return NextResponse.json({
            success: true,
            users: formattedUsers,
            count: formattedUsers.length,
        });
    } catch (error) {
        console.error('Error listing users:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to list users' },
            { status: 500 }
        );
    }
}
