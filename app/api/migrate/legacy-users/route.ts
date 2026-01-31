import { NextRequest, NextResponse } from 'next/server';
import { requireDevelopmentMode } from '@/lib/permissions/seed-protection';
import { requirePermission, getUserIdFromCookie } from '@/lib/permissions/server-permissions';
import { migrateLegacyUsers, previewMigration } from '@/lib/migrations/migrate-legacy-users';

/**
 * POST /api/migrate/legacy-users
 * Migrate users from old UserRole system to new CustomRole system
 * 
 * PROTECTED: Development mode OR superadmin permission
 */
export async function POST(req: NextRequest) {
    // ========== DEVELOPMENT MODE CHECK ==========
    const devModeCheck = requireDevelopmentMode();

    // If not in dev mode, require superadmin permission
    if (devModeCheck) {
        const userId = getUserIdFromCookie(req);

        try {
            await requirePermission(userId, '*'); // Superadmin only
        } catch (error: any) {
            console.error('[API] Permission denied for migration:', userId);
            return NextResponse.json(
                { success: false, error: 'Migration requires development mode or superadmin permission' },
                { status: 403 }
            );
        }
    }

    // ========== ROUTE LOGIC ==========
    try {
        console.log('\n🚀 [API] Starting user migration...\n');

        const result = await migrateLegacyUsers();

        return NextResponse.json({
            success: true,
            result,
            message: `Migration complete: ${result.migrated} migrated, ${result.failed} failed, ${result.skipped} skipped`,
        });
    } catch (error) {
        console.error('❌ [API] Migration error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Migration failed',
            },
            { status: 500 }
        );
    }
}

/**
 * GET /api/migrate/legacy-users?preview=true
 * Preview what would be migrated (dry run)
 * 
 * PROTECTED: Development mode OR superadmin permission
 */
export async function GET(req: NextRequest) {
    // ========== DEVELOPMENT MODE CHECK ==========
    const devModeCheck = requireDevelopmentMode();

    // If not in dev mode, require superadmin permission
    if (devModeCheck) {
        const userId = getUserIdFromCookie(req);

        try {
            await requirePermission(userId, '*'); // Superadmin only
        } catch (error: any) {
            return NextResponse.json(
                { success: false, error: 'Migration preview requires development mode or superadmin permission' },
                { status: 403 }
            );
        }
    }

    // ========== ROUTE LOGIC ==========
    try {
        await previewMigration();

        return NextResponse.json({
            success: true,
            message: 'Preview logged to console',
        });
    } catch (error) {
        console.error('❌ [API] Preview error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Preview failed',
            },
            { status: 500 }
        );
    }
}
