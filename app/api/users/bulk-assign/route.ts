import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * POST /api/users/bulk-assign
 * Assign the same role to multiple users
 * 
 * Required permission: 'users.manage'
 */
export async function POST(req: NextRequest) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(req);

    try {
        await requirePermission(userId, 'users.manage');
    } catch (error: any) {
        console.error('[API] Permission denied for users.manage:', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const body = await req.json();
        const { userIds, customRoleId } = body;

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return NextResponse.json(
                { success: false, error: 'User IDs array required' },
                { status: 400 }
            );
        }

        if (!customRoleId) {
            return NextResponse.json(
                { success: false, error: 'Custom role ID required' },
                { status: 400 }
            );
        }

        // Get role
        const role = await prisma.customRole.findUnique({
            where: { id: customRoleId },
            select: {
                id: true,
                title: true,
                accessLevel: true,
                companyId: true,
            },
        });

        if (!role) {
            return NextResponse.json(
                { success: false, error: 'Role not found' },
                { status: 404 }
            );
        }

        // Get all target users (verify they exist and belong to same company)
        const targetUsers = await prisma.user.findMany({
            where: {
                id: { in: userIds },
                companyId: role.companyId, // Company isolation
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
            },
        });

        if (targetUsers.length === 0) {
            return NextResponse.json(
                { success: false, error: 'No valid users found in this company' },
                { status: 404 }
            );
        }

        // Bulk update
        const results = [];
        let assigned = 0;
        let failed = 0;

        for (const user of targetUsers) {
            try {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { customRoleId: customRoleId },
                });

                results.push({
                    userId: user.id,
                    email: user.email,
                    success: true,
                });
                assigned++;

                console.log(`✅ ${role.title} → ${user.firstName} ${user.lastName}`);
            } catch (error) {
                results.push({
                    userId: user.id,
                    email: user.email,
                    success: false,
                    error: String(error),
                });
                failed++;
            }
        }

        console.log(`\n✅ Bulk assignment complete: ${assigned} assigned, ${failed} failed`);

        return NextResponse.json({
            success: true,
            role: {
                id: role.id,
                title: role.title,
            },
            assigned,
            failed,
            total: userIds.length,
            found: targetUsers.length,
            results,
            message: `Assigned "${role.title}" to ${assigned} user(s)`,
        });
    } catch (error) {
        console.error('Error bulk assigning roles:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to bulk assign roles' },
            { status: 500 }
        );
    }
}
