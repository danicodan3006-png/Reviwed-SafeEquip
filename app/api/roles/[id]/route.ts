import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { AccessLevel } from '@prisma/client';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';

/**
 * GET /api/roles/[id]
 * Obtenir un rôle spécifique
 * 
 * Required permission: 'roles.view'
 */
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(request);

    try {
        await requirePermission(userId, 'roles.view');
    } catch (error: any) {
        console.error('[API] Permission denied for roles.view:', userId);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: error.message.includes('Unauthorized') ? 401 : 403 }
        );
    }

    // ========== ROUTE LOGIC ==========
    try {
        const role = await prisma.customRole.findUnique({
            where: { id: params.id },
            include: {
                rolePermissions: {
                    include: {
                        permission: true,
                    },
                },
                company: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                users: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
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

        return NextResponse.json({
            success: true,
            role,
        });
    } catch (error) {
        console.error('Error fetching role:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/roles/[id]
 * Mettre à jour un rôle
 * 
 * Required permission: 'roles.update'
 */
export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(request);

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
        const body = await request.json();
        const { title, description, accessLevel, permissionIds } = body;

        // Check if role exists
        const existing = await prisma.customRole.findUnique({
            where: { id: params.id },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, error: 'Role not found' },
                { status: 404 }
            );
        }

        // Cannot modify default system roles (optional security)
        if (existing.isDefault && title && title !== existing.title) {
            return NextResponse.json(
                { success: false, error: 'Cannot rename default system roles' },
                { status: 403 }
            );
        }

        // Update role
        const role = await prisma.customRole.update({
            where: { id: params.id },
            data: {
                title: title || existing.title,
                description: description !== undefined ? description : existing.description,
                accessLevel: (accessLevel as AccessLevel) || existing.accessLevel,
                permissions: permissionIds
                    ? {
                        set: [], // Clear existing
                        connect: permissionIds.map((id: string) => ({ id })),
                    }
                    : undefined,
            },
            include: {
                permissions: true,
            },
        });

        return NextResponse.json({
            success: true,
            role,
        });
    } catch (error) {
        console.error('Error updating role:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/roles/[id]
 * Supprimer un rôle (si aucun user n'est assigné)
 * 
 * Required permission: 'roles.delete'
 */
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    // ========== PERMISSION CHECK ==========
    const userId = getUserIdFromCookie(request);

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
        // Check if role exists and has users
        const role = await prisma.customRole.findUnique({
            where: { id: params.id },
            include: {
                _count: {
                    select: { users: true },
                },
            },
        });

        if (!role) {
            return NextResponse.json(
                { success: false, error: 'Role not found' },
                { status: 404 }
            );
        }

        // Cannot delete if users are assigned
        if (role._count.users > 0) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Cannot delete role: ${role._count.users} user(s) assigned`,
                },
                { status: 409 }
            );
        }

        // Cannot delete default roles (optional security)
        if (role.isDefault) {
            return NextResponse.json(
                { success: false, error: 'Cannot delete default system role' },
                { status: 403 }
            );
        }

        // Delete role
        await prisma.customRole.delete({
            where: { id: params.id },
        });

        return NextResponse.json({
            success: true,
            message: 'Role deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting role:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}
