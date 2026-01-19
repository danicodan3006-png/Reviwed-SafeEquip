"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED TRAINERS - Internal & External Training Professionals
// ═══════════════════════════════════════════════════════════════

// Internal trainers - will be linked to existing agents
const INTERNAL_TRAINER_PROFILES = [
    {
        certification: 'Certified VME Instructor',
        specializations: ['VME', 'HSE'],
        maxHoursPerWeek: 40,
        jobTitles: ['Formateur', 'Instructeur', 'Coach']
    },
    {
        certification: 'HSE Master Trainer',
        specializations: ['HSE', 'ONBOARDING'],
        maxHoursPerWeek: 35,
        jobTitles: ['Formateur HSE', 'Coordinateur HSE', 'Superviseur HSE']
    },
    {
        certification: 'Technical Skills Trainer',
        specializations: ['TECHNICAL', 'COMPUTER'],
        maxHoursPerWeek: 30,
        jobTitles: ['Ingénieur', 'Technicien Senior', 'Chef de Section']
    },
];

// External trainers - standalone profiles
const EXTERNAL_TRAINERS = [
    {
        firstName: 'Jean-Marc',
        lastName: 'DUVALIER',
        certification: 'Certified Crane & Lifting Instructor',
        organization: 'Heavy Equipment Training Institute',
        specializations: ['VME'],
        maxHoursPerWeek: 24,
    },
    {
        firstName: 'Marie-Claire',
        lastName: 'BUKASA',
        certification: 'NEBOSH IGC Instructor',
        organization: 'SafetyFirst Africa',
        specializations: ['HSE', 'ONBOARDING'],
        maxHoursPerWeek: 32,
    },
    {
        firstName: 'Patrick',
        lastName: 'MWAMBA',
        certification: 'Master Process Engineer Trainer',
        organization: 'Mining Excellence Academy',
        specializations: ['TECHNICAL'],
        maxHoursPerWeek: 20,
    },
    {
        firstName: 'Sophie',
        lastName: 'KALONGA',
        certification: 'Leadership Development Specialist',
        organization: 'Executive Coaching Partners',
        specializations: ['DEVELOPMENT'],
        maxHoursPerWeek: 16,
    },
    {
        firstName: 'Claude',
        lastName: 'TSHIMANGA',
        certification: 'Microsoft Certified Trainer',
        organization: 'TechSkills DRC',
        specializations: ['COMPUTER'],
        maxHoursPerWeek: 24,
    },
    {
        firstName: 'Béatrice',
        lastName: 'KASONGO',
        certification: 'First Aid & Emergency Response Instructor',
        organization: 'Red Cross DRC',
        specializations: ['HSE'],
        maxHoursPerWeek: 20,
    },
    {
        firstName: 'Emmanuel',
        lastName: 'NGOY',
        certification: 'Certified Explosives Handler Trainer',
        organization: 'Mining Safety Consultants',
        specializations: ['VME', 'HSE'],
        maxHoursPerWeek: 16,
    },
    {
        firstName: 'Angélique',
        lastName: 'MUTOMBO',
        certification: 'Environmental Management Specialist',
        organization: 'GreenMining Initiative',
        specializations: ['HSE', 'ONBOARDING'],
        maxHoursPerWeek: 24,
    },
    {
        firstName: 'Robert',
        lastName: 'KABONGO',
        certification: 'Electrical Systems Master Trainer',
        organization: 'PowerTech Training Center',
        specializations: ['TECHNICAL'],
        maxHoursPerWeek: 28,
    },
    {
        firstName: 'Françoise',
        lastName: 'ILUNGA',
        certification: 'Heavy Equipment Simulator Instructor',
        organization: 'SimTrain Africa',
        specializations: ['VME'],
        maxHoursPerWeek: 32,
    },
];

export async function seedTrainersData() {
    try {
        // Get internal company
        const internalCompany = await prisma.company.findFirst({
            where: { type: 'INTERNAL' }
        });

        if (!internalCompany) {
            return { success: false, error: 'No internal company found. Run seed-entities first.' };
        }

        let internalCreated = 0;
        let externalCreated = 0;
        let skipped = 0;

        console.log('\n👨‍🏫 Seeding Trainers...');

        // 1. Create Internal Trainers from existing Agents
        // Find agents with training-related job titles
        const potentialTrainerAgents = await prisma.agent.findMany({
            where: {
                OR: [
                    { jobRole: { name: { contains: 'Formateur' } } },
                    { jobRole: { name: { contains: 'Instructeur' } } },
                    { jobRole: { name: { contains: 'Coach' } } },
                    { jobRole: { name: { contains: 'Superviseur' } } },
                    { jobRole: { name: { contains: 'Chef' } } },
                    { jobRole: { name: { contains: 'Coordinateur' } } },
                ],
                status: 'ACTIVE'
            },
            include: { jobRole: true },
            take: 15 // Limit to 15 internal trainers
        });

        for (let i = 0; i < Math.min(potentialTrainerAgents.length, 15); i++) {
            const agent = potentialTrainerAgents[i];
            const profile = INTERNAL_TRAINER_PROFILES[i % INTERNAL_TRAINER_PROFILES.length];

            // Check if trainer already exists for this agent
            const existing = await prisma.trainer.findFirst({
                where: { agentId: agent.id }
            });

            if (existing) {
                skipped++;
                continue;
            }

            await prisma.trainer.create({
                data: {
                    firstName: agent.firstName,
                    lastName: agent.lastName,
                    matricule: agent.matricule,
                    certification: profile.certification,
                    type: 'INTERNE',
                    organization: internalCompany.name,
                    specializations: profile.specializations,
                    maxHoursPerWeek: profile.maxHoursPerWeek,
                    status: 'ACTIVE',
                    companyId: internalCompany.id,
                    agentId: agent.id
                }
            });
            internalCreated++;
        }

        console.log(`  ✅ Created ${internalCreated} internal trainers`);

        // 2. Create External Trainers
        for (const trainer of EXTERNAL_TRAINERS) {
            const existing = await prisma.trainer.findFirst({
                where: {
                    firstName: trainer.firstName,
                    lastName: trainer.lastName,
                    type: 'EXTERNE'
                }
            });

            if (existing) {
                skipped++;
                continue;
            }

            await prisma.trainer.create({
                data: {
                    firstName: trainer.firstName,
                    lastName: trainer.lastName,
                    certification: trainer.certification,
                    type: 'EXTERNE',
                    organization: trainer.organization,
                    specializations: trainer.specializations,
                    maxHoursPerWeek: trainer.maxHoursPerWeek,
                    status: 'ACTIVE',
                    companyId: internalCompany.id
                }
            });
            externalCreated++;
        }

        console.log(`  ✅ Created ${externalCreated} external trainers`);
        console.log(`  ⏭️ Skipped ${skipped} existing trainers`);

        return {
            success: true,
            message: `Created ${internalCreated + externalCreated} trainers (${internalCreated} internal, ${externalCreated} external), ${skipped} skipped`,
            internalCreated,
            externalCreated,
            skipped
        };
    } catch (error) {
        console.error('❌ Seed trainers error:', error);
        return { success: false, error: String(error) };
    }
}
