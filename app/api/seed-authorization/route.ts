import { NextResponse } from 'next/server';
import { seedDefaultPermissions } from '@/lib/seed/seed-default-permissions';
import { seedDefaultRolesForAllCompanies } from '@/lib/seed/seed-default-roles';
import { requireDevelopmentMode } from '@/lib/permissions/seed-protection';

/**
 * POST /api/seed-authorization
 * Seed permissions et rôles pour le système d'autorisation
 * 
 * PROTECTED: Development mode only
 */
export async function POST(request: Request) {
    // ========== DEVELOPMENT MODE CHECK ==========
    const modeCheck = requireDevelopmentMode();
    if (modeCheck) return modeCheck;

    // ========== ROUTE LOGIC ==========
    try {
        const body = await request.json();
        const { action } = body;

        if (action === 'permissions') {
            // Seed permissions seulement
            const result = await seedDefaultPermissions();
            return NextResponse.json(result);
        }

        if (action === 'roles') {
            // Seed rôles pour toutes les companies
            const result = await seedDefaultRolesForAllCompanies();
            return NextResponse.json(result);
        }

        if (action === 'all') {
            // Seed permissions ET rôles
            console.log('🚀 Starting authorization system seed...\n');

            const permResult = await seedDefaultPermissions();
            console.log('');
            const rolesResult = await seedDefaultRolesForAllCompanies();

            return NextResponse.json({
                success: true,
                permissions: permResult,
                roles: rolesResult,
            });
        }

        return NextResponse.json(
            { success: false, error: 'Invalid action. Use: permissions, roles, or all' },
            { status: 400 }
        );
    } catch (error) {
        console.error('❌ Seed authorization error:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}

/**
 * GET /api/seed-authorization
 * Vérifier l'état du seed authorization
 * 
 * PROTECTED: Development mode only
 */
export async function GET() {
    // ========== DEVELOPMENT MODE CHECK ==========
    const modeCheck = requireDevelopmentMode();
    if (modeCheck) return modeCheck;

    // ========== ROUTE LOGIC ==========
    try {
        const prisma = (await import('@/lib/prisma')).default;

        const permissionsCount = await prisma.permission.count();
        const rolesCount = await prisma.customRole.count();
        const companiesCount = await prisma.company.count();

        return NextResponse.json({
            success: true,
            status: {
                permissions: permissionsCount,
                roles: rolesCount,
                companies: companiesCount,
                isSeeded: permissionsCount > 0 && rolesCount > 0,
            },
        });
    } catch (error) {
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}
