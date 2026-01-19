"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED ENTITIES - 10 Departments + 10 Contractor Companies
// ═══════════════════════════════════════════════════════════════

const MINING_DEPARTMENTS = [
    { name: 'COBALT PROCESS PLANT', icon: 'Factory', color: 'blue' },
    { name: 'RGA PROCESS PLANT', icon: 'Cog', color: 'amber' },
    { name: 'MINING OPERATIONS', icon: 'HardHat', color: 'orange' },
    { name: 'MAINTENANCE', icon: 'Wrench', color: 'cyan' },
    { name: 'HSE (Health Safety Environment)', icon: 'Shield', color: 'emerald' },
    { name: 'LOGISTICS & TRANSPORT', icon: 'Truck', color: 'purple' },
    { name: 'LABORATORY & QUALITY', icon: 'FlaskConical', color: 'pink' },
    { name: 'POWER & UTILITIES', icon: 'Zap', color: 'yellow' },
    { name: 'ENGINEERING', icon: 'Compass', color: 'indigo' },
    { name: 'ADMINISTRATION', icon: 'Building2', color: 'slate' },
];

const CONTRACTOR_COMPANIES = [
    { name: 'NB Mining Services', department: 'MINING OPERATIONS' },
    { name: 'EPS Contractors', department: 'MAINTENANCE' },
    { name: 'SafeGuard Security', department: 'HSE (Health Safety Environment)' },
    { name: 'TransCongo Logistics', department: 'LOGISTICS & TRANSPORT' },
    { name: 'PowerGrid Africa', department: 'POWER & UTILITIES' },
    { name: 'LabTech Solutions', department: 'LABORATORY & QUALITY' },
    { name: 'CivilWorks DRC', department: 'ENGINEERING' },
    { name: 'CleanMine Services', department: 'HSE (Health Safety Environment)' },
    { name: 'HeavyLift Equipment', department: 'MAINTENANCE' },
    { name: 'MineSupport International', department: 'COBALT PROCESS PLANT' },
];

export async function seedEntitiesData() {
    try {
        // 1. Create Departments
        const createdDepts: Record<string, string> = {};

        for (const dept of MINING_DEPARTMENTS) {
            const existing = await prisma.department.findFirst({
                where: { name: dept.name }
            });

            if (!existing) {
                const created = await prisma.department.create({
                    data: {
                        name: dept.name,
                        icon: dept.icon,
                        color: dept.color,
                    }
                });
                createdDepts[dept.name] = created.id;
                console.log(`✅ Department created: ${dept.name}`);
            } else {
                createdDepts[dept.name] = existing.id;
                console.log(`⏭️ Department exists: ${dept.name}`);
            }
        }

        // 2. Create Contractor Companies (linked to departments via relation)
        let contractorsCreated = 0;
        let contractorsUpdated = 0;

        for (const contractor of CONTRACTOR_COMPANIES) {
            const deptId = createdDepts[contractor.department];

            const existing = await prisma.company.findFirst({
                where: { name: contractor.name }
            });

            if (!existing) {
                // Create new contractor with department connection using relation syntax
                await prisma.company.create({
                    data: {
                        name: contractor.name,
                        type: 'CONTRACTOR',
                        domain: contractor.name.toLowerCase().replace(/\s+/g, '') + '.com',
                        contactPerson: `Manager ${contractor.name.split(' ')[0]}`,
                        email: `contact@${contractor.name.toLowerCase().replace(/\s+/g, '')}.com`,
                        parentDepartment: deptId ? { connect: { id: deptId } } : undefined,
                    }
                });
                contractorsCreated++;
                console.log(`✅ Contractor created: ${contractor.name} → ${contractor.department}`);
            } else if (deptId) {
                // Update existing contractor with department link using relation syntax
                await prisma.company.update({
                    where: { id: existing.id },
                    data: {
                        parentDepartment: { connect: { id: deptId } }
                    }
                });
                contractorsUpdated++;
                console.log(`🔗 Contractor linked: ${contractor.name} → ${contractor.department}`);
            } else {
                console.log(`⏭️ Contractor exists: ${contractor.name}`);
            }
        }

        return {
            success: true,
            message: `Seeded ${Object.keys(createdDepts).length} departments, ${contractorsCreated} new contractors, ${contractorsUpdated} linked`,
            departments: Object.keys(createdDepts).length,
            contractorsCreated,
            contractorsUpdated
        };
    } catch (error) {
        console.error('❌ Seed entities error:', error);
        return { success: false, error: String(error) };
    }
}
