// Seed script for HR data using pg driver
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding HR data...');

    // ═══════════════════════════════════════════════════════════════
    // COMPANIES
    // ═══════════════════════════════════════════════════════════════
    const mmg = await prisma.company.create({
        data: {
            name: 'MMG Kinsevere',
            type: 'INTERNAL',
            domain: 'mmg.com',
            contactPerson: 'HR Director',
            email: 'hr@mmg.com',
        }
    });

    const kamoa = await prisma.company.create({
        data: {
            name: 'Kamoa Copper',
            type: 'INTERNAL',
            domain: 'kamoa.com',
            contactPerson: 'Training Manager',
            email: 'training@kamoa.com',
        }
    });

    const nbMining = await prisma.company.create({
        data: {
            name: 'NB Mining',
            type: 'CONTRACTOR',
            domain: 'nbmining.com',
            contactPerson: 'Safety Lead',
            email: 'safety@nbmining.com',
        }
    });

    console.log('   ✓ 3 Companies created');

    // ═══════════════════════════════════════════════════════════════
    // AGENTS
    // ═══════════════════════════════════════════════════════════════
    const agents = await prisma.agent.createMany({
        data: [
            // MMG Agents
            { matricule: 'MMG-2024-001', firstName: 'Jean', lastName: 'Kabeya', function: 'Operator FAM', department: 'Process', gender: 'M', companyId: mmg.id, status: 'ACTIVE', hireDate: new Date('2023-03-15') },
            { matricule: 'MMG-2024-002', firstName: 'Sarah', lastName: 'Mbiya', function: 'HSE Supervisor', department: 'Safety', gender: 'F', companyId: mmg.id, status: 'ACTIVE', hireDate: new Date('2022-08-10') },
            { matricule: 'MMG-2024-003', firstName: 'Patrick', lastName: 'Ngoma', function: 'Drill Operator', department: 'Mining', gender: 'M', companyId: mmg.id, status: 'ACTIVE', hireDate: new Date('2023-06-20') },
            { matricule: 'MMG-2024-004', firstName: 'Marie', lastName: 'Kalala', function: 'HR Coordinator', department: 'HR', gender: 'F', companyId: mmg.id, status: 'ACTIVE', hireDate: new Date('2022-01-15') },

            // Kamoa Agents
            { matricule: 'KAM-2024-001', firstName: 'Paul', lastName: 'Lunda', function: 'Maintenance Tech', department: 'Maintenance', gender: 'M', companyId: kamoa.id, status: 'ACTIVE', hireDate: new Date('2024-01-10') },
            { matricule: 'KAM-2024-002', firstName: 'Grace', lastName: 'Ilunga', function: 'Training Coordinator', department: 'HR', gender: 'F', companyId: kamoa.id, status: 'ACTIVE', hireDate: new Date('2023-11-01') },
            { matricule: 'KAM-2024-003', firstName: 'David', lastName: 'Mbuyi', function: 'Electrician', department: 'Electrical', gender: 'M', companyId: kamoa.id, status: 'ACTIVE', hireDate: new Date('2023-04-15') },

            // NB Mining Agents
            { matricule: 'NBM-2024-001', firstName: 'Eric', lastName: 'Ngoy', function: 'Drill Operator', department: 'Mining', gender: 'M', companyId: nbMining.id, status: 'ACTIVE', hireDate: new Date('2024-02-15') },
            { matricule: 'NBM-2024-002', firstName: 'Alice', lastName: 'Mutombo', function: 'Supervisor', department: 'Mining', gender: 'F', companyId: nbMining.id, status: 'ACTIVE', hireDate: new Date('2023-06-20') },
            { matricule: 'NBM-2024-003', firstName: 'Joseph', lastName: 'Kabila', function: 'Driver', department: 'Transport', gender: 'M', companyId: nbMining.id, status: 'ACTIVE', hireDate: new Date('2023-09-01') },
        ]
    });

    console.log('   ✓ 10 Agents created');

    // ═══════════════════════════════════════════════════════════════
    // TRAINERS
    // ═══════════════════════════════════════════════════════════════
    const trainer1 = await prisma.trainer.create({
        data: {
            matricule: 'MMG-TR-001',
            firstName: 'Patrick',
            lastName: 'Mukendi',
            certification: 'Expert HSE',
            type: 'INTERNE',
            organization: 'MMG Kinsevere',
            companyId: mmg.id,
            specializations: ['HSE', 'HIGH_RISK'],
        }
    });

    const trainer2 = await prisma.trainer.create({
        data: {
            matricule: 'KAM-TR-001',
            firstName: 'Marie',
            lastName: 'Tshibangu',
            certification: 'Formatrice Certifiée',
            type: 'INTERNE',
            organization: 'Kamoa Copper',
            companyId: kamoa.id,
            specializations: ['HSE', 'PROCESS'],
        }
    });

    const trainer3 = await prisma.trainer.create({
        data: {
            firstName: 'David',
            lastName: 'Kalonji',
            certification: 'Ingénieur Sécurité',
            type: 'EXTERNE',
            organization: 'Bureau Veritas',
            companyId: mmg.id,
            specializations: ['HIGH_RISK', 'AUDIT'],
        }
    });

    console.log('   ✓ 3 Trainers created');

    // ═══════════════════════════════════════════════════════════════
    // TRAINING MODULES
    // ═══════════════════════════════════════════════════════════════
    await prisma.trainingModule.createMany({
        data: [
            { code: 'HSE-IND', title: 'Induction Générale', category: 'HSE', durationHours: 4, validityMonths: 12, costPerSession: 50 },
            { code: 'HSE-HAU', title: 'Travail en Hauteur', category: 'HIGH_RISK', durationHours: 8, validityMonths: 24, costPerSession: 150 },
            { code: 'HSE-CSE', title: 'Espaces Confinés', category: 'HIGH_RISK', durationHours: 8, validityMonths: 24, costPerSession: 150 },
            { code: 'HSE-PS', title: 'Premiers Secours', category: 'HSE', durationHours: 8, validityMonths: 12, costPerSession: 100 },
            { code: 'HSE-FEU', title: 'Lutte Incendie', category: 'HSE', durationHours: 4, validityMonths: 12, costPerSession: 80 },
            { code: 'EQ-CD', title: 'Conduite Défensive', category: 'MOBILE_EQUIP', durationHours: 8, validityMonths: 36, costPerSession: 200 },
            { code: 'ELEC-B0', title: 'Habilitation B0', category: 'ELECTRICAL', durationHours: 4, validityMonths: 36, costPerSession: 120 },
            { code: 'ELEC-B1', title: 'Habilitation B1', category: 'ELECTRICAL', durationHours: 8, validityMonths: 36, costPerSession: 180 },
            { code: 'PTW-HOT', title: 'Permis Travaux Chauds', category: 'WORK_PERMIT', durationHours: 4, validityMonths: 12, costPerSession: 90 },
            { code: 'LEV-CHAR', title: 'Chariot Élévateur', category: 'MOBILE_EQUIP', durationHours: 8, validityMonths: 36, costPerSession: 250 },
        ]
    });

    console.log('   ✓ 10 Training Modules created');

    // ═══════════════════════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════════════════════
    console.log('');
    console.log('✅ HR Database seeded successfully!');
    console.log(`   - ${await prisma.company.count()} Companies`);
    console.log(`   - ${await prisma.agent.count()} Agents`);
    console.log(`   - ${await prisma.trainer.count()} Trainers`);
    console.log(`   - ${await prisma.trainingModule.count()} Training Modules`);
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
