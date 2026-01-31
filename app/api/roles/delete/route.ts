import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * DELETE /api/roles/delete
 * Delete a custom role (only non-default roles can be deleted)
 * 
 * Required permission: 'roles.delete'
 */
export async function DELETE(req: NextRequest) {
    // ========== PERMISSION CHECK ===========
    const userId = getUserIdFromCookie(req);

    try {
        await requirePermission(userId, 'roles.delete');
    } catch (error: any) {
        console.error('[API] Permission denied for roles.delete:', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const body = await req.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Role ID required' },
                { status: 400 }
            );
        }

        // Check if role exists
        const role = await prisma.customRole.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        users: true,
                    },
                },
            },
        });

        if (!role) {
            return NextResponse.json(
                { success: false, error: 'Role not found' },
                { status: 404 }
            );
        }

        // Prevent deletion of default roles
        if (role.isDefault) {
            return NextResponse.json(
                { success: false, error: 'Cannot delete default roles' },
                { status: 403 }
            );
        }

        // Check if role has users assigned
        if (role._count.users > 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Cannot delete role with ${role._count.users} assigned user(s). Please reassign them first.`,
                },
                { status: 409 }
            );
        }

        // Delete role permissions first
        await prisma.rolePermission.deleteMany({
            where: { customRoleId: id },
        });

        // Delete the role
        await prisma.customRole.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: `Rôle "${role.title}" supprimé avec succès`,
        });
    } catch (error) {
        console.error('Error deleting role:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete role' },
            { status: 500 }
        );
    }
}
