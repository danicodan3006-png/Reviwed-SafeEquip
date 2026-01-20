'use server';

import { prisma } from '@/lib/prisma';

/**
 * Seed Training Sessions for Dan Mining
 * Creates realistic training sessions based on:
 * - Existing Training Modules (catalogue)
 * - Qualified Trainers
 * - Policy Rules (routines & frequencies)
 * 
 * Schedule: January - March 2026
 */
export async function seedTrainingSessionsForDanMining() {
    console.log('📅 Starting Training Sessions Seeding...');

    // Get existing data from Resources
    const [modules, trainers, company] = await Promise.all([
        prisma.trainingModule.findMany(),
        prisma.trainer.findMany({
            where: { status: 'ACTIVE' },
            include: {
                qualifications: {
                    include: { trainingModule: true }
                }
            }
        }),
        prisma.company.findFirst({
            where: { type: 'INTERNAL' }
        })
    ]);

    if (!company) {
        console.error('❌ No INTERNAL company found');
        return { success: false, error: 'No company found' };
    }

    console.log(`📚 Found ${modules.length} modules, ${trainers.length} trainers`);

    // Clear existing sessions for clean seed
    await prisma.trainingSession.deleteMany({ where: { companyId: company.id } });
    console.log('🧹 Cleared existing sessions');

    // Session locations
    const LOCATIONS = [
        'Salle de Formation A - Bâtiment Principal',
        'Salle de Formation B - Zone Industrielle',
        'Centre HSE - Espace Pratique',
        'Salle Informatique - Étage 2',
        'Terrain d\'Entraînement VME',
        'Amphithéâtre - Capacité 50',
    ];

    // Time slots for sessions
    const TIME_SLOTS = [
        { start: '07:00', end: '11:00' },
        { start: '08:00', end: '12:00' },
        { start: '13:00', end: '17:00' },
        { start: '14:00', end: '18:00' },
    ];

    // Statuses distribution
    const STATUSES = ['SCHEDULED', 'SCHEDULED', 'SCHEDULED', 'COMPLETED', 'COMPLETED', 'CANCELLED'];

    // Generate sessions for 3 months (Jan-Mar 2026)
    const sessions: any[] = [];
    const startDate = new Date(2026, 0, 6); // January 6, 2026 (Monday)
    const endDate = new Date(2026, 2, 31); // March 31, 2026

    // Prioritize modules by category
    const priorityModules = {
        HSE: modules.filter(m => m.category === 'HSE').slice(0, 10),
        VME: modules.filter(m => m.category === 'VME').slice(0, 15),
        ONBOARDING: modules.filter(m => m.category === 'ONBOARDING').slice(0, 5),
        TECHNICAL: modules.filter(m => m.category === 'TECHNICAL').slice(0, 8),
    };

    // Build trainer-to-modules map for qualified assignments
    const trainerModuleMap = new Map<string, string[]>();
    trainers.forEach(trainer => {
        const qualifiedModules = trainer.qualifications.map(q => q.moduleId);
        trainerModuleMap.set(trainer.id, qualifiedModules);
    });

    // Generate sessions week by week
    let currentDate = new Date(startDate);
    let sessionCount = 0;

    while (currentDate <= endDate && sessionCount < 80) {
        const dayOfWeek = currentDate.getDay();

        // Skip weekends
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            currentDate.setDate(currentDate.getDate() + 1);
            continue;
        }

        // Generate 1-3 sessions per day
        const sessionsPerDay = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < sessionsPerDay && sessionCount < 80; i++) {
            // Pick a random module from priority categories
            const categories = Object.keys(priorityModules) as (keyof typeof priorityModules)[];
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            const categoryModules = priorityModules[randomCategory];

            if (categoryModules.length === 0) continue;

            const module = categoryModules[Math.floor(Math.random() * categoryModules.length)];

            // Find a qualified trainer for this module
            let assignedTrainer = null;
            for (const trainer of trainers) {
                const qualifiedModuleIds = trainerModuleMap.get(trainer.id) || [];
                if (qualifiedModuleIds.includes(module.id)) {
                    assignedTrainer = trainer;
                    break;
                }
            }

            // If no qualified trainer, pick a random one
            if (!assignedTrainer && trainers.length > 0) {
                assignedTrainer = trainers[Math.floor(Math.random() * trainers.length)];
            }

            if (!assignedTrainer) continue;

            // Pick time slot and location
            const timeSlot = TIME_SLOTS[Math.floor(Math.random() * TIME_SLOTS.length)];
            const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];

            // Determine status based on date
            let status: string;
            if (currentDate < new Date(2026, 0, 20)) {
                status = 'COMPLETED';
            } else if (currentDate < new Date(2026, 0, 25)) {
                status = Math.random() > 0.5 ? 'SCHEDULED' : 'COMPLETED';
            } else {
                status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
            }

            sessions.push({
                moduleId: module.id,
                trainerId: assignedTrainer.id,
                date: new Date(currentDate),
                startTime: timeSlot.start,
                endTime: timeSlot.end,
                location,
                maxParticipants: module.maxCapacity || 20,
                status,
                companyId: company.id
            });

            sessionCount++;
        }

        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
    }

    // Insert all sessions
    let created = 0;
    for (const session of sessions) {
        try {
            await prisma.trainingSession.create({ data: session });
            created++;
        } catch (error) {
            console.error(`❌ Failed to create session:`, error);
        }
    }

    console.log(`\n📅 Training Sessions Seeding Complete!`);
    console.log(`📊 Created ${created}/${sessions.length} sessions`);

    // Summary by status
    const byStatus = sessions.reduce((acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    console.log('📈 By Status:', byStatus);

    return {
        success: true,
        created,
        total: sessions.length,
        byStatus
    };
}
