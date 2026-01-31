import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * POST /api/users/[id]/assign-role
 * Assign a CustomRole to a user
 * 
 * Required permission: 'users.manage'
 */
export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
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
        const { customRoleId } = body;
        const targetUserId = params.id;

        if (!customRoleId) {
            return NextResponse.json(
                { success: false, error: 'Custom role ID required' },
                { status: 400 }
            );
        }

        // Get target user
        const targetUser = await prisma.user.findUnique({
            where: { id: targetUserId },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                companyId: true,
            },
        });

        if (!targetUser) {
            return NextResponse.json(
                { success: false, error: 'User not found' },
                { status: 404 }
            );
        }

        // Get role and verify it belongs to same company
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

        // Company isolation check
        if (role.companyId !== targetUser.companyId) {
            return NextResponse.json(
                { success: false, error: 'Role does not belong to user company' },
                { status: 403 }
            );
        }

        // Assign role to user
        const updatedUser = await prisma.user.update({
            where: { id: targetUserId },
            data: {
                customRoleId: customRoleId,
            },
            include: {
                customRole: {
                    select: {
                        id: true,
                        title: true,
                        accessLevel: true,
                    },
                },
            },
        });

        console.log(`✅ Role assigned: ${role.title} → ${targetUser.firstName} ${targetUser.lastName}`);

        return NextResponse.json({
            success: true,
            user: {
                id: updatedUser.id,
                email: updatedUser.email,
                firstName: updatedUser.firstName,
                lastName: updatedUser.lastName,
                customRole: updatedUser.customRole,
            },
            message: `Role "${role.title}" assigned to ${targetUser.firstName} ${targetUser.lastName}`,
        });
    } catch (error) {
        console.error('Error assigning role:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to assign role' },
            { status: 500 }
        );
    }
}
