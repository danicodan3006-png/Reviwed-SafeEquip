"use server";

import prisma from '@/lib/prisma';
import { AccessLevel } from '@prisma/client';

/**
 * SEED DEFAULT ROLES FOR COMPANY
 * Crée les 12 rôles par défaut pour une nouvelle entreprise
 */

const DEFAULT_ROLES_PER_COMPANY = [
    // ========== NIVEAU 1: EXÉCUTIF ==========
    {
        title: 'Directeur Général',
        description: 'Direction générale, accès complet à toutes les fonctionnalités',
        accessLevel: 'LEVEL_1A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Directeur de Site',
        description: 'Direction opérationnelle du site, gestion stratégique',
        accessLevel: 'LEVEL_1B' as AccessLevel,
        isDefault: true,
    },

    // ========== NIVEAU 2: DIRECTION ==========
    {
        title: 'Chef de Département',
        description: 'Responsable de département, validation budgétaire et RH',
        accessLevel: 'LEVEL_2A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Responsable Service',
        description: 'Gestion de service, coordination multi-équipes',
        accessLevel: 'LEVEL_2B' as AccessLevel,
        isDefault: true,
    },

    // ========== NIVEAU 3: MANAGEMENT ==========
    {
        title: 'Chef de Section',
        description: 'Responsable de section, planification et organisation',
        accessLevel: 'LEVEL_3A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Coordinateur',
        description: 'Coordinateur opérationnel, liaison terrain-management',
        accessLevel: 'LEVEL_3B' as AccessLevel,
        isDefault: true,
    },

    // ========== NIVEAU 4: SUPERVISION ==========
    {
        title: 'Superviseur Senior',
        description: 'Supervision terrain senior, validation handovers et incidents',
        accessLevel: 'LEVEL_4A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Superviseur',
        description: 'Supervision terrain, gestion quotidienne d\'équipe',
        accessLevel: 'LEVEL_4B' as AccessLevel,
        isDefault: true,
    },

    // ========== NIVEAU 5: TECHNIQUE ==========
    {
        title: 'Spécialiste Technique',
        description: 'Expert technique, endorsement et formations',
        accessLevel: 'LEVEL_5A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Technicien Senior',
        description: 'Technicien qualifié, support technique spécialisé',
        accessLevel: 'LEVEL_5B' as AccessLevel,
        isDefault: true,
    },

    // ========== NIVEAU 6: OPÉRATIONNEL ==========
    {
        title: 'Opérateur Qualifié',
        description: 'Opérateur terrain qualifié, exécution des tâches opérationnelles',
        accessLevel: 'LEVEL_6A' as AccessLevel,
        isDefault: true,
    },
    {
        title: 'Assistant',
        description: 'Opérateur junior / stagiaire, exécution sous supervision',
        accessLevel: 'LEVEL_6B' as AccessLevel,
        isDefault: true,
    },
];

/**
 * Seed default roles for a specific company
 */
export async function seedDefaultRolesForCompany(companyId: string) {
    console.log(`\n📋 Seeding default roles for company ${companyId}...`);

    let created = 0;
    let skipped = 0;

    for (const roleData of DEFAULT_ROLES_PER_COMPANY) {
        // Check if role already exists
        const existing = await prisma.customRole.findFirst({
            where: {
                companyId,
                title: roleData.title,
            },
        });

        if (existing) {
            console.log(`  ⏭️  ${roleData.title} already exists`);
            skipped++;
            continue;
        }

        // Create role
        await prisma.customRole.create({
            data: {
                ...roleData,
                companyId,
            },
        });

        created++;
        console.log(`  ✅ Created: ${roleData.title} (${roleData.accessLevel})`);
    }

    console.log(`\n  ✅ Created ${created} roles, skipped ${skipped}`);

    return {
        success: true,
        created,
        skipped,
        total: DEFAULT_ROLES_PER_COMPANY.length,
    };
}

/**
 * Seed default roles for ALL companies
 * Useful for initial setup or migration
 */
export async function seedDefaultRolesForAllCompanies() {
    console.log('\n🏢 Seeding default roles for all companies...');

    const companies = await prisma.company.findMany({
        select: { id: true, name: true },
    });

    const results = [];

    for (const company of companies) {
        console.log(`\n📊 Processing: ${company.name}`);
        const result = await seedDefaultRolesForCompany(company.id);
        results.push({
            companyId: company.id,
            companyName: company.name,
            ...result,
        });
    }

    return {
        success: true,
        companies: results.length,
        results,
    };
}

/**
 * Check if company already has default roles
 */
export async function companyHasDefaultRoles(companyId: string): Promise<boolean> {
    const count = await prisma.customRole.count({
        where: { companyId, isDefault: true },
    });
    return count >= 10; // Au moins 10 rôles par défaut
}
