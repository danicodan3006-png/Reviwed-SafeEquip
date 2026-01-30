// scripts/cleanup-database.ts
// Nettoie la base de données en ne gardant QUE Dan Mining Corporation

import prisma from '../lib/prisma';

async function cleanupDatabase() {
    console.log('🧹 Début du nettoyage de la base de données...\n');

    try {
        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 1: Identifier toutes les entreprises
        // ═══════════════════════════════════════════════════════════════
        console.log('📊 Analyse des entreprises existantes...');

        const allCompanies = await prisma.company.findMany({
            select: {
                id: true,
                name: true,
                type: true,
                email: true,
                _count: {
                    select: {
                        agents: true,
                        trainers: true,
                        incidents: true,
                        vmeEquipment: true,
                    }
                }
            }
        });

        console.log(`\n📋 ${allCompanies.length} entreprise(s) trouvée(s):\n`);
        allCompanies.forEach((company, index) => {
            console.log(`${index + 1}. ${company.name} (${company.type})`);
            console.log(`   - ID: ${company.id}`);
            console.log(`   - Email: ${company.email || 'N/A'}`);
            console.log(`   - Agents: ${company._count.agents}`);
            console.log(`   - Trainers: ${company._count.trainers}`);
            console.log(`   - Incidents: ${company._count.incidents}`);
            console.log(`   - VME: ${company._count.vmeEquipment}`);
            console.log('');
        });

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 2: Identifier Dan Mining
        // ═══════════════════════════════════════════════════════════════
        const danMining = allCompanies.find(c =>
            c.name.includes('Dan Mining') ||
            c.name.includes('DAN MINING') ||
            c.name.includes('dan mining')
        );

        if (!danMining) {
            console.error('❌ ERREUR: Dan Mining introuvable!');
            console.log('💡 Exécutez reset-for-demo.ts pour créer Dan Mining.');
            return;
        }

        console.log(`✅ Dan Mining identifiée: ${danMining.name} (ID: ${danMining.id})\n`);

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 3: Identifier les entreprises parasites à supprimer
        // ═══════════════════════════════════════════════════════════════
        const companiesToDelete = allCompanies.filter(c => c.id !== danMining.id);

        if (companiesToDelete.length === 0) {
            console.log('✅ Aucune entreprise parasite trouvée. Base de données propre!');
            return;
        }

        console.log(`🗑️  ${companiesToDelete.length} entreprise(s) parasite(s) à supprimer:\n`);
        companiesToDelete.forEach((company, index) => {
            console.log(`${index + 1}. ${company.name} (${company.type}) - ID: ${company.id}`);
        });

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 4: Suppression en cascade
        // ═══════════════════════════════════════════════════════════════
        console.log('\n🚨 SUPPRESSION EN COURS...\n');

        for (const company of companiesToDelete) {
            console.log(`🗑️  Suppression de: ${company.name}...`);

            try {
                // Prisma s'occupe de la cascade grâce à onDelete: Cascade dans le schema
                await prisma.company.delete({
                    where: { id: company.id }
                });

                console.log(`   ✅ ${company.name} supprimée avec succès`);
            } catch (error) {
                console.error(`   ❌ Erreur lors de la suppression de ${company.name}:`, error);
            }
        }

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 5: Vérification finale
        // ═══════════════════════════════════════════════════════════════
        console.log('\n🔍 Vérification finale...');

        const finalCompanies = await prisma.company.findMany({
            select: { id: true, name: true, type: true }
        });

        console.log(`\n📊 Entreprises restantes: ${finalCompanies.length}`);
        finalCompanies.forEach((company, index) => {
            console.log(`${index + 1}. ${company.name} (${company.type})`);
        });

        if (finalCompanies.length === 1 && finalCompanies[0].id === danMining.id) {
            console.log('\n✅ NETTOYAGE RÉUSSI!');
            console.log('✅ Seule Dan Mining Corporation reste dans la base.');
        } else {
            console.log('\n⚠️  ATTENTION: Résultat inattendu!');
        }

        console.log('\n═══════════════════════════════════════════════════════════════');
        console.log('🎉 NETTOYAGE TERMINÉ');
        console.log('═══════════════════════════════════════════════════════════════\n');

    } catch (error) {
        console.error('❌ Erreur lors du nettoyage:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

cleanupDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
