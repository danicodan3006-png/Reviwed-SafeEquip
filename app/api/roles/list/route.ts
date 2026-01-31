import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { AccessLevel } from '@prisma/client';

/**
 * GET /api/roles/list?companyId=xxx
 * List all roles for a company
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get('companyId');

        if (!companyId) {
            return NextResponse.json(
                { success: false, error: 'Company ID required' },
                { status: 400 }
            );
        }

        const roles = await prisma.customRole.findMany({
            where: {
                companyId,
            },
            include: {
                _count: {
                    select: {
                        users: true,
                    },
                },
                rolePermissions: {
                    include: {
                        permission: true,
                    },
                },
            },
            orderBy: [
                { isDefault: 'desc' }, // Default roles first
                { accessLevel: 'asc' }, // Then by access level
            ],
        });

        return NextResponse.json({
            success: true,
            roles,
        });
    } catch (error) {
        console.error('Error listing roles:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to list roles' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/roles/list
 * Create a new custom role
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { title, description, accessLevel, permissionIds, companyId } = body;

        if (!title || !accessLevel || !companyId) {
            return NextResponse.json(
                { success: false, error: 'Title, access level, and company ID are required' },
                { status: 400 }
            );
        }

        // Validate access level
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

        // Create the role
        const role = await prisma.customRole.create({
            data: {
                title,
                description: description || null,
                accessLevel,
                companyId,
                isDefault: false,
                // If permissions are provided, connect them
                ...(permissionIds && permissionIds.length > 0 && {
                    rolePermissions: {
                        create: permissionIds.map((permissionId: string) => ({
                            permissionId,
                        })),
                    },
                }),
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
            role,
            message: `Rôle "${title}" créé avec succès`,
        });
    } catch (error) {
        console.error('Error creating role:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create role' },
            { status: 500 }
        );
    }
}
