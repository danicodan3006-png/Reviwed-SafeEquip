"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED TRAINER QUALIFICATIONS (OPTIMIZED)
// Links trainers to training modules based on their specializations
// ═══════════════════════════════════════════════════════════════

export async function seedTrainerQualifications() {
    try {
        console.log('\n🎓 Seeding Trainer Qualifications...');

        // Get all trainers with their specializations
        const trainers = await prisma.trainer.findMany({
            where: { status: 'ACTIVE' }
        });

        // Get all training modules
        const modules = await prisma.trainingModule.findMany();

        if (trainers.length === 0) {
            return { success: false, error: 'No trainers found. Run seed-trainers first.' };
        }

        if (modules.length === 0) {
            return { success: false, error: 'No training modules found. Run seed-catalogue first.' };
        }

        // Get existing qualifications to skip
        const existingQuals = await prisma.trainerQualification.findMany({
            select: { trainerId: true, moduleId: true }
        });
        const existingSet = new Set(existingQuals.map(q => `${q.trainerId}-${q.moduleId}`));

        // Prepare batch data
        const qualificationsToCreate: any[] = [];

        for (const trainer of trainers) {
            const specializations = trainer.specializations || [];

            // Get random certification date in the last 2 years
            const certifiedDate = new Date();
            certifiedDate.setMonth(certifiedDate.getMonth() - Math.floor(Math.random() * 24));

            // Find modules matching trainer's specializations
            const matchingModules = modules.filter(mod => {
                if (specializations.includes('VME') && mod.category === 'VME') return true;
                if (specializations.includes('HSE') && mod.category === 'HSE') return true;
                if (specializations.includes('TECHNICAL') && mod.category === 'TECHNICAL') return true;
                if (specializations.includes('COMPUTER') && mod.category === 'COMPUTER') return true;
                if (specializations.includes('DEVELOPMENT') && mod.category === 'DEVELOPMENT') return true;
                if (specializations.includes('ONBOARDING') && mod.category === 'ONBOARDING') return true;
                return false;
            });

            // Also add some random modules (trainers often cross-train)
            const otherModules = modules.filter(mod => !matchingModules.includes(mod));
            const randomExtras = otherModules
                .sort(() => Math.random() - 0.5)
                .slice(0, Math.floor(Math.random() * 2)); // 0-1 extra random modules

            const allModulesToLink = [...matchingModules, ...randomExtras];

            for (const mod of allModulesToLink) {
                const key = `${trainer.id}-${mod.id}`;
                if (existingSet.has(key)) continue;

                // Generate expiry date (3-5 years from certification)
                const expiryDate = new Date(certifiedDate);
                expiryDate.setFullYear(expiryDate.getFullYear() + 3 + Math.floor(Math.random() * 3));

                // Generate certificate number
                const certificateNum = `CERT-${mod.code}-${(trainer.lastName || 'TRN').substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 9000) + 1000}`;

                qualificationsToCreate.push({
                    trainerId: trainer.id,
                    moduleId: mod.id,
                    certifiedDate: certifiedDate,
                    expiryDate: expiryDate,
                    certificate: certificateNum
                });

                existingSet.add(key); // Prevent duplicates in batch
            }
        }

        // Use createMany for batch insert
        if (qualificationsToCreate.length > 0) {
            await prisma.trainerQualification.createMany({
                data: qualificationsToCreate,
                skipDuplicates: true
            });
        }

        console.log(`  ✅ Created ${qualificationsToCreate.length} trainer qualifications`);

        return {
            success: true,
            message: `Created ${qualificationsToCreate.length} qualifications`,
            created: qualificationsToCreate.length,
            trainersProcessed: trainers.length,
            modulesAvailable: modules.length
        };
    } catch (error) {
        console.error('❌ Seed trainer qualifications error:', error);
        return { success: false, error: String(error) };
    }
}
