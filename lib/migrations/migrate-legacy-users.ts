import { prisma } from '@/lib/prisma';
import { AccessLevel } from '@prisma/client';

/**
 * Migration Script: Convert Legacy Users to CustomRole System
 * 
 * This script migrates users from the old UserRole system to the new CustomRole system.
 * It maps legacy roles to AccessLevel and assigns appropriate CustomRoles.
 */

// Mapping legacy SystemRole enum to AccessLevel
const LEGACY_ROLE_TO_ACCESS_LEVEL: Record<string, AccessLevel> = {
    // Executive/Admin
    'SUPER_ADMIN': 'LEVEL_1A',
    'ADMIN': 'LEVEL_1B',

    // Management
    'DEPARTMENT_MANAGER': 'LEVEL_2A',
    'SERVICE_MANAGER': 'LEVEL_2B',
    'SECTION_CHIEF': 'LEVEL_3A',
    'COORDINATOR': 'LEVEL_3B',

    // Supervision
    'SUPERVISOR': 'LEVEL_4A',
    'SUPERVISOR_JUNIOR': 'LEVEL_4B',

    // Technical
    'TRAINER': 'LEVEL_5A',
    'TECHNICAL_ENDORSER': 'LEVEL_5A',
    'SPECIALIST': 'LEVEL_5A',
    'TECHNICIAN': 'LEVEL_5B',

    // Operational
    'OPERATOR': 'LEVEL_6A',
    'DATA_CLERK': 'LEVEL_6B',
    'ASSISTANT': 'LEVEL_6B',
    'TRAINEE': 'LEVEL_6B',
};

// Default role titles for each access level
const ACCESS_LEVEL_DEFAULT_TITLES: Record<AccessLevel, string> = {
    'LEVEL_1A': 'Directeur Général',
    'LEVEL_1B': 'Directeur de Site',
    'LEVEL_2A': 'Chef de Département',
    'LEVEL_2B': 'Responsable Service',
    'LEVEL_3A': 'Chef de Section',
    'LEVEL_3B': 'Coordinateur',
    'LEVEL_4A': 'Superviseur Senior',
    'LEVEL_4B': 'Superviseur',
    'LEVEL_5A': 'Spécialiste Technique',
    'LEVEL_5B': 'Technicien',
    'LEVEL_6A': 'Opérateur',
    'LEVEL_6B': 'Assistant',
};

interface MigrationResult {
    migrated: number;
    failed: number;
    skipped: number;
    total: number;
    errors: Array<{ userId: string; email: string; error: string }>;
}

export async function migrateLegacyUsers(): Promise<MigrationResult> {
    console.log('🚀 Starting legacy user migration...\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const result: MigrationResult = {
        migrated: 0,
        failed: 0,
        skipped: 0,
        total: 0,
        errors: [],
    };

    try {
        // Get all users without customRoleId (unmigrated users)
        const usersToMigrate = await prisma.user.findMany({
            where: {
                customRoleId: null,
                isActive: true,
            },
            include: {
                roles: true, // Legacy UserRole junction table
                company: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        result.total = usersToMigrate.length;
        console.log(`Found ${result.total} users to migrate\n`);

        if (result.total === 0) {
            console.log('✅ No users need migration. All users are already on the new system!\n');
            return result;
        }

        // Migrate each user
        for (const user of usersToMigrate) {
            try {
                // Get user's legacy role
                if (!user.roles || user.roles.length === 0) {
                    console.log(`⚠️  ${user.email}: No legacy role found, skipping`);
                    result.skipped++;
                    continue;
                }

                // Get first role (assume single role per user)
                const legacyRoleData = user.roles[0];
                const legacyRole = (legacyRoleData as any).role; // SystemRole enum value

                if (!legacyRole) {
                    console.log(`⚠️  ${user.email}: Empty legacy role, skipping`);
                    result.skipped++;
                    continue;
                }

                // Map to access level
                const accessLevel = LEGACY_ROLE_TO_ACCESS_LEVEL[legacyRole];

                if (!accessLevel) {
                    const error = `Unknown legacy role: ${legacyRole}`;
                    console.log(`❌ ${user.email}: ${error}`);
                    result.errors.push({
                        userId: user.id,
                        email: user.email,
                        error,
                    });
                    result.failed++;
                    continue;
                }

                // Find corresponding default CustomRole in user's company
                let customRole = await prisma.customRole.findFirst({
                    where: {
                        companyId: user.company.id,
                        accessLevel: accessLevel,
                        isDefault: true,
                    },
                });

                // If no default role exists, create it
                if (!customRole) {
                    console.log(`   → Creating default role: ${ACCESS_LEVEL_DEFAULT_TITLES[accessLevel]} (${accessLevel})`);

                    customRole = await prisma.customRole.create({
                        data: {
                            title: ACCESS_LEVEL_DEFAULT_TITLES[accessLevel],
                            description: `Default role for ${accessLevel}`,
                            accessLevel: accessLevel,
                            companyId: user.company.id,
                            isDefault: true,
                        },
                    });
                }

                // Assign CustomRole to user
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        customRoleId: customRole.id,
                    },
                });

                console.log(`✅ ${user.email}: ${legacyRole} → ${customRole.title} (${accessLevel})`);
                result.migrated++;

            } catch (error) {
                const errorMsg = error instanceof Error ? error.message : String(error);
                console.error(`❌ ${user.email}: Migration failed - ${errorMsg}`);
                result.errors.push({
                    userId: user.id,
                    email: user.email,
                    error: errorMsg,
                });
                result.failed++;
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('✅ Migration complete!\n');
        console.log(`   Migrated: ${result.migrated}`);
        console.log(`   Skipped:  ${result.skipped}`);
        console.log(`   Failed:   ${result.failed}`);
        console.log(`   Total:    ${result.total}\n`);

        if (result.errors.length > 0) {
            console.log('❌ Errors encountered:');
            result.errors.forEach(err => {
                console.log(`   - ${err.email}: ${err.error}`);
            });
            console.log('');
        }

        return result;

    } catch (error) {
        console.error('\n❌ Fatal migration error:', error);
        throw error;
    }
}

/**
 * Dry run - preview what would be migrated without making changes
 */
export async function previewMigration() {
    console.log('🔍 Migration Preview (Dry Run)\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    const users = await prisma.user.findMany({
        where: {
            customRoleId: null,
            isActive: true,
        },
        include: {
            roles: true,
            company: {
                select: { name: true },
            },
        },
    });

    console.log(`Would migrate ${users.length} users:\n`);

    for (const user of users) {
        const legacyRole = user.roles[0] ? (user.roles[0] as any).role : 'NO_ROLE';
        const accessLevel = LEGACY_ROLE_TO_ACCESS_LEVEL[legacyRole] || 'UNKNOWN';
        const newTitle = ACCESS_LEVEL_DEFAULT_TITLES[accessLevel as AccessLevel] || '???';

        console.log(`${user.email}`);
        console.log(`  Company: ${user.company.name}`);
        console.log(`  Legacy:  ${legacyRole}`);
        console.log(`  New:     ${newTitle} (${accessLevel})\n`);
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}
