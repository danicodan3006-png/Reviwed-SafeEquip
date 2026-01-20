'use server';

import { prisma } from '@/lib/prisma';

/**
 * Seed Policy Rules for Dan Mining
 * Creates comprehensive training policies including:
 * - Recycling rules for HSE and VME
 * - Job role obligations
 * - Onboarding requirements
 */
export async function seedPolicyRulesForDanMining() {
    console.log('🏛️ Starting Policy Rules Seeding for Dan Mining...');

    // Fetch necessary data
    const modules = await prisma.trainingModule.findMany();
    const jobRoles = await prisma.jobRole.findMany({ take: 20 });

    const hseModules = modules.filter(m => m.category === 'HSE');
    const vmeModules = modules.filter(m => m.category === 'VME');
    const onboardingModules = modules.filter(m => m.category === 'ONBOARDING');

    console.log(`📚 Found ${hseModules.length} HSE, ${vmeModules.length} VME, ${onboardingModules.length} Onboarding modules`);

    // Clear existing policies first
    await prisma.policyRule.deleteMany({});
    console.log('🧹 Cleared existing policy rules');

    const policyRules = [
        // ═══ RECYCLING RULES ═══
        {
            code: 'RECYCLE_HSE_ANNUAL',
            name: 'Recyclage HSE Annuel',
            description: 'Toutes les formations HSE doivent être renouvelées chaque année pour maintenir les certifications de sécurité.',
            type: 'ROUTINE',
            config: JSON.stringify({
                frequency: 'ANNUAL',
                alertDays: 30,
                modules: hseModules.slice(0, 10).map(m => m.id),
                category: 'HSE'
            }),
            isActive: true,
            priority: 10
        },
        {
            code: 'RECYCLE_VME_BIENNIAL',
            name: 'Recyclage VME Bisannuel',
            description: 'Les certifications VME (Véhicules et Machines) ont une validité de 2 ans et doivent être renouvelées.',
            type: 'VALIDITY',
            config: JSON.stringify({
                frequency: 'BIENNIAL',
                alertDays: 60,
                modules: vmeModules.slice(0, 15).map(m => m.id),
                category: 'VME'
            }),
            isActive: true,
            priority: 9
        },
        {
            code: 'RECYCLE_FIRST_AID',
            name: 'Recyclage Premiers Secours',
            description: 'Certification premiers secours à renouveler tous les 2 ans.',
            type: 'ROUTINE',
            config: JSON.stringify({
                frequency: 'BIENNIAL',
                alertDays: 45,
                modules: hseModules.filter(m => m.code.includes('HSE-003') || m.title.toLowerCase().includes('secours')).map(m => m.id)
            }),
            isActive: true,
            priority: 8
        },
        {
            code: 'RECYCLE_FIRE_SAFETY',
            name: 'Recyclage Sécurité Incendie',
            description: 'Formation incendie obligatoire chaque année.',
            type: 'ROUTINE',
            config: JSON.stringify({
                frequency: 'ANNUAL',
                alertDays: 30,
                modules: hseModules.filter(m => m.code.includes('HSE-004') || m.title.toLowerCase().includes('incendie')).map(m => m.id)
            }),
            isActive: true,
            priority: 7
        },

        // ═══ ONBOARDING RULES ═══
        {
            code: 'ONBOARDING_ALL_NEW',
            name: 'Formation d\'Intégration Obligatoire',
            description: 'Toutes les formations de la catégorie ONBOARDING sont automatiquement assignées aux nouveaux employés.',
            type: 'ONBOARDING',
            config: JSON.stringify({
                modules: onboardingModules.map(m => m.id),
                autoAssign: true,
                deadline: 30 // 30 days to complete
            }),
            isActive: true,
            priority: 10
        },
        {
            code: 'ONBOARDING_HSE_INDUCTION',
            name: 'Induction Sécurité Nouveaux Employés',
            description: 'Formation HSE de base obligatoire pour tous les nouveaux employés dans les 7 premiers jours.',
            type: 'ONBOARDING',
            config: JSON.stringify({
                modules: hseModules.filter(m => m.code === 'HSE-001' || m.code === 'HSE-002').map(m => m.id),
                autoAssign: true,
                deadline: 7
            }),
            isActive: true,
            priority: 10
        },

        // ═══ JOB ROLE OBLIGATIONS ═══
        ...jobRoles.slice(0, 8).map((role, index) => ({
            code: `JOBROLE_${role.code || role.id.slice(0, 8).toUpperCase()}`,
            name: `Obligations ${role.name}`,
            description: `Formations obligatoires pour le poste "${role.name}".`,
            type: 'JOBROLE',
            config: JSON.stringify({
                jobRoleId: role.id,
                jobRoleName: role.name,
                modules: [
                    // Assign relevant modules based on role
                    ...hseModules.slice(0, 2).map(m => m.id),
                    ...(role.name.toLowerCase().includes('opérateur') || role.name.toLowerCase().includes('conducteur')
                        ? vmeModules.slice(0, 3).map(m => m.id)
                        : []),
                    ...onboardingModules.slice(0, 2).map(m => m.id)
                ]
            }),
            isActive: true,
            priority: 5 - index
        })),

        // ═══ NOTIFICATION RULES ═══
        {
            code: 'NOTIFY_EXPIRING_30',
            name: 'Alerte Expiration 30 jours',
            description: 'Envoyer une notification au manager et RH 30 jours avant l\'expiration d\'une certification.',
            type: 'NOTIFICATION',
            config: JSON.stringify({
                triggerDays: 30,
                recipients: ['MANAGER', 'RH'],
                channels: ['EMAIL', 'DASHBOARD']
            }),
            isActive: true,
            priority: 6
        },
        {
            code: 'NOTIFY_EXPIRING_7',
            name: 'Alerte Urgence 7 jours',
            description: 'Alerte critique 7 jours avant expiration avec escalade.',
            type: 'NOTIFICATION',
            config: JSON.stringify({
                triggerDays: 7,
                recipients: ['MANAGER', 'RH', 'SUPERVISEUR'],
                channels: ['EMAIL', 'DASHBOARD', 'SMS'],
                escalate: true
            }),
            isActive: true,
            priority: 10
        }
    ];

    // Create all policies
    let created = 0;
    for (const rule of policyRules) {
        try {
            await prisma.policyRule.create({ data: rule });
            created++;
            console.log(`✅ Created: ${rule.code}`);
        } catch (error) {
            console.error(`❌ Failed to create ${rule.code}:`, error);
        }
    }

    console.log(`\n🏛️ Policy Rules Seeding Complete!`);
    console.log(`📊 Created ${created}/${policyRules.length} rules`);

    return {
        success: true,
        created,
        total: policyRules.length
    };
}
