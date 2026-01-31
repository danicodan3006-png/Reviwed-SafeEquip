import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AccessLevel } from '@prisma/client';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * PUT /api/roles/update
 * Update an existing custom role
 * 
 * Required permission: 'roles.update'
 */
export async function PUT(req: NextRequest) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(req);

    try {
        await requirePermission(userId, 'roles.update');
    } catch (error: any) {
        console.error('[API] Permission denied for roles.update:', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const body = await req.json();
        const { id, title, description, accessLevel, permissionIds } = body;

        if (!id) {
            return NextResponse.json(
                { success: false, error: 'Role ID required' },
                { status: 400 }
            );
        }

        // Check if role exists and is not default
        const existingRole = await prisma.customRole.findUnique({
            where: { id },
        });

        if (!existingRole) {
            return NextResponse.json(
                { success: false, error: 'Role not found' },
                { status: 404 }
            );
        }

        if (existingRole.isDefault) {
            return NextResponse.json(
                { success: false, error: 'Cannot modify default roles' },
                { status: 403 }
            );
        }

        // Validate access level if provided
        if (accessLevel) {
            const validLevels: AccessLevel[] = [
                'LEVEL_1A', 'LEVEL_1B', 'LEVEL_2A', 'LEVEL_2B',
                'LEVEL_3A', 'LEVEL_3B', 'LEVEL_4A', 'LEVEL_4B',
                'LEVEL_5A', 'LEVEL_5B', 'LEVEL_6A', 'LEVEL_6B',
            ];

            if (!validLevels.includes(accessLevel)) {
                return NextResponse.json(
                    { success: false, error: 'Invalid access level' },
                    { status: 400 }
                );
            }
        }

        // Update role permissions if provided
        if (permissionIds !== undefined) {
            // Delete existing permissions
            await prisma.rolePermission.deleteMany({
                where: { customRoleId: id },
            });

            // Create new permissions
            if (permissionIds.length > 0) {
                await prisma.rolePermission.createMany({
                    data: permissionIds.map((permissionId: string) => ({
                        customRoleId: id,
                        permissionId,
                    })),
                });
            }
        }

        // Update the role
        const updatedRole = await prisma.customRole.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(description !== undefined && { description }),
                ...(accessLevel && { accessLevel }),
            },
            include: {
                rolePermissions: {
                    include: {
                        permission: true,
                    },
                },
                _count: {
                    select: {
                        users: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            role: updatedRole,
            message: `Rôle "${updatedRole.title}" mis à jour avec succès`,
        });
    } catch (error) {
        console.error('Error updating role:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to update role' },
            { status: 500 }
        );
    }
}
