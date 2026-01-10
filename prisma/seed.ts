// Seed script using pg driver directly
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const DATABASE_URL = "postgresql://neondb_owner:npg_BLKvcsMz14CF@ep-billowing-lake-ah08sta5-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

// Create Postgres pool and adapter
const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding database...');

    // Clear existing data
    await prisma.handoverEntry.deleteMany();
    await prisma.handover.deleteMany();
    await prisma.teamKPI.deleteMany();
    await prisma.team.deleteMany();
    await prisma.section.deleteMany();
    await prisma.department.deleteMany();

    // ═══════════════════════════════════════════════════════════════
    // DÉPARTEMENT EXTRACTION
    // ═══════════════════════════════════════════════════════════════
    const deptExtraction = await prisma.department.create({
        data: { name: 'Extraction', icon: 'HardHat', color: 'blue' },
    });

    const secPit = await prisma.section.create({
        data: { name: 'Fosse Principale', departmentId: deptExtraction.id },
    });

    const teamAlpha = await prisma.team.create({
        data: { name: 'Équipe Alpha', members: 12, sectionId: secPit.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Tonnage Extrait', category: 'PRODUCTION', unit: 'tonnes', targetValue: 500, weight: 30, teamId: teamAlpha.id },
            { name: 'Avancement Galerie', category: 'PRODUCTION', unit: 'mètres', targetValue: 15, weight: 20, teamId: teamAlpha.id },
            { name: 'Consommation Explosif', category: 'CONSUMABLES', unit: 'kg', targetValue: 200, weight: 15, teamId: teamAlpha.id },
            { name: 'Heures Machine', category: 'TASKS', unit: 'heures', targetValue: 20, weight: 15, teamId: teamAlpha.id },
            { name: 'Incidents Sécurité', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 20, teamId: teamAlpha.id },
        ],
    });

    const teamBravo = await prisma.team.create({
        data: { name: 'Équipe Bravo', members: 10, sectionId: secPit.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Tonnage Extrait', category: 'PRODUCTION', unit: 'tonnes', targetValue: 450, weight: 30, teamId: teamBravo.id },
            { name: 'Qualité Minerai', category: 'PRODUCTION', unit: '%', targetValue: 85, weight: 25, teamId: teamBravo.id },
            { name: 'Diesel Consommé', category: 'CONSUMABLES', unit: 'litres', targetValue: 1500, weight: 15, teamId: teamBravo.id },
            { name: 'Incidents Sécurité', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 30, teamId: teamBravo.id },
        ],
    });

    // Section Exhaure
    const secExhaure = await prisma.section.create({
        data: { name: 'Exhaure (Pompage)', departmentId: deptExtraction.id },
    });

    const teamPompageJour = await prisma.team.create({
        data: { name: 'Équipe Pompage Jour', members: 6, sectionId: secExhaure.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Volume Pompé', category: 'PRODUCTION', unit: 'm³', targetValue: 8000, weight: 25, teamId: teamPompageJour.id },
            { name: 'Niveau Puisard', category: 'PRODUCTION', unit: 'mètres', targetValue: 2, weight: 20, teamId: teamPompageJour.id },
            { name: 'Débit Pompes', category: 'PRODUCTION', unit: 'm³', targetValue: 500, weight: 15, teamId: teamPompageJour.id },
            { name: 'Inspections Pompes', category: 'TASKS', unit: 'unités', targetValue: 4, weight: 15, teamId: teamPompageJour.id },
            { name: 'Pannes Pompes', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 25, teamId: teamPompageJour.id },
        ],
    });

    const teamPompageNuit = await prisma.team.create({
        data: { name: 'Équipe Pompage Nuit', members: 5, sectionId: secExhaure.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Volume Pompé', category: 'PRODUCTION', unit: 'm³', targetValue: 6000, weight: 30, teamId: teamPompageNuit.id },
            { name: 'Niveau Puisard', category: 'PRODUCTION', unit: 'mètres', targetValue: 2, weight: 25, teamId: teamPompageNuit.id },
            { name: 'Rondes Surveillance', category: 'TASKS', unit: 'unités', targetValue: 6, weight: 15, teamId: teamPompageNuit.id },
            { name: 'Incidents', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 30, teamId: teamPompageNuit.id },
        ],
    });

    // ═══════════════════════════════════════════════════════════════
    // DÉPARTEMENT TRAITEMENT EAUX
    // ═══════════════════════════════════════════════════════════════
    const deptProcessing = await prisma.department.create({
        data: { name: 'Usine Traitement Eaux', icon: 'Droplet', color: 'cyan' },
    });

    const secPrimary = await prisma.section.create({
        data: { name: 'Bassin Primaire', departmentId: deptProcessing.id },
    });

    const teamWater = await prisma.team.create({
        data: { name: 'Équipe Traitement A', members: 6, sectionId: secPrimary.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Volume Traité', category: 'PRODUCTION', unit: 'm³', targetValue: 5000, weight: 25, teamId: teamWater.id },
            { name: 'pH Sortie', category: 'PRODUCTION', unit: 'unités', targetValue: 7, weight: 20, teamId: teamWater.id },
            { name: 'Chlore Utilisé', category: 'CONSUMABLES', unit: 'kg', targetValue: 50, weight: 20, teamId: teamWater.id },
            { name: 'Prélèvements Labo', category: 'TASKS', unit: 'unités', targetValue: 8, weight: 15, teamId: teamWater.id },
            { name: 'Déversements', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 20, teamId: teamWater.id },
        ],
    });

    // ═══════════════════════════════════════════════════════════════
    // DÉPARTEMENT MAINTENANCE
    // ═══════════════════════════════════════════════════════════════
    const deptMaint = await prisma.department.create({
        data: { name: 'Maintenance', icon: 'Wrench', color: 'amber' },
    });

    const secElectro = await prisma.section.create({
        data: { name: 'Électromécanique', departmentId: deptMaint.id },
    });

    const teamElec = await prisma.team.create({
        data: { name: 'Équipe Électriciens', members: 8, sectionId: secElectro.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Interventions Préventives', category: 'TASKS', unit: 'unités', targetValue: 12, weight: 25, teamId: teamElec.id },
            { name: 'Interventions Curatives', category: 'TASKS', unit: 'unités', targetValue: 5, weight: 20, teamId: teamElec.id },
            { name: 'Temps Réponse', category: 'PRODUCTION', unit: 'heures', targetValue: 1, weight: 20, teamId: teamElec.id },
            { name: 'Pièces Rechange', category: 'CONSUMABLES', unit: 'unités', targetValue: 20, weight: 15, teamId: teamElec.id },
            { name: 'Incidents Électriques', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 20, teamId: teamElec.id },
        ],
    });

    const teamMeca = await prisma.team.create({
        data: { name: 'Équipe Mécaniciens', members: 10, sectionId: secElectro.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Véhicules Réparés', category: 'TASKS', unit: 'unités', targetValue: 8, weight: 30, teamId: teamMeca.id },
            { name: 'Disponibilité Flotte', category: 'PRODUCTION', unit: '%', targetValue: 95, weight: 30, teamId: teamMeca.id },
            { name: 'Huile Moteur', category: 'CONSUMABLES', unit: 'litres', targetValue: 200, weight: 20, teamId: teamMeca.id },
            { name: 'Accidents Atelier', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 20, teamId: teamMeca.id },
        ],
    });

    // ═══════════════════════════════════════════════════════════════
    // DÉPARTEMENT TRANSPORT
    // ═══════════════════════════════════════════════════════════════
    const deptTransport = await prisma.department.create({
        data: { name: 'Transport & Logistique', icon: 'Truck', color: 'emerald' },
    });

    const secFleet = await prisma.section.create({
        data: { name: 'Flotte Camions', departmentId: deptTransport.id },
    });

    const teamDrivers = await prisma.team.create({
        data: { name: 'Équipe Chauffeurs Jour', members: 15, sectionId: secFleet.id },
    });

    await prisma.teamKPI.createMany({
        data: [
            { name: 'Voyages Effectués', category: 'PRODUCTION', unit: 'unités', targetValue: 50, weight: 30, teamId: teamDrivers.id },
            { name: 'Tonnage Transporté', category: 'PRODUCTION', unit: 'tonnes', targetValue: 2500, weight: 25, teamId: teamDrivers.id },
            { name: 'Diesel Consommé', category: 'CONSUMABLES', unit: 'litres', targetValue: 3000, weight: 20, teamId: teamDrivers.id },
            { name: 'Infractions Route', category: 'SAFETY', unit: 'unités', targetValue: 0, weight: 25, teamId: teamDrivers.id },
        ],
    });

    console.log('✅ Database seeded successfully!');
    console.log(`   - ${await prisma.department.count()} Departments`);
    console.log(`   - ${await prisma.section.count()} Sections`);
    console.log(`   - ${await prisma.team.count()} Teams`);
    console.log(`   - ${await prisma.teamKPI.count()} KPIs`);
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
