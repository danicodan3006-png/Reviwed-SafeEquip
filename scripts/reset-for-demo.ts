// scripts/reset-for-demo.ts
// Réinitialise la base de données pour la démo avec seulement DAN MINING

import prisma from '../lib/prisma';

async function resetForDemo() {
    console.log('🚀 Début de la réinitialisation pour DEMO...\n');

    try {
        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 1: Supprimer toutes les données existantes
        // ═══════════════════════════════════════════════════════════════
        console.log('🗑️  Suppression de toutes les données existantes...');

        // Delete in order of dependencies (children first)
        // Checklists
        try {
            await prisma.checklistResponse.deleteMany({});
            console.log('   ✓ ChecklistResponses supprimées');
        } catch (e) { console.log('   - ChecklistResponses: non trouvé ou vide'); }

        try {
            await prisma.checklistSubmission.deleteMany({});
            console.log('   ✓ ChecklistSubmissions supprimées');
        } catch (e) { console.log('   - ChecklistSubmissions: non trouvé ou vide'); }

        try {
            await prisma.checklistItem.deleteMany({});
            console.log('   ✓ ChecklistItems supprimés');
        } catch (e) { console.log('   - ChecklistItems: non trouvé ou vide'); }

        try {
            await prisma.checklistTemplate.deleteMany({});
            console.log('   ✓ ChecklistTemplates supprimées');
        } catch (e) { console.log('   - ChecklistTemplates: non trouvé ou vide'); }

        // Training
        try {
            await prisma.trainerQualification.deleteMany({});
            console.log('   ✓ TrainerQualifications supprimées');
        } catch (e) { console.log('   - TrainerQualifications: non trouvé ou vide'); }

        try {
            await prisma.trainingPlanItem.deleteMany({});
            console.log('   ✓ TrainingPlanItems supprimés');
        } catch (e) { console.log('   - TrainingPlanItems: non trouvé ou vide'); }

        try {
            await prisma.trainingPlan.deleteMany({});
            console.log('   ✓ TrainingPlans supprimés');
        } catch (e) { console.log('   - TrainingPlans: non trouvé ou vide'); }

        try {
            await prisma.trainingSession.deleteMany({});
            console.log('   ✓ TrainingSessions supprimées');
        } catch (e) { console.log('   - TrainingSessions: non trouvé ou vide'); }

        try {
            await prisma.trainingModule.deleteMany({});
            console.log('   ✓ TrainingModules supprimés');
        } catch (e) { console.log('   - TrainingModules: non trouvé ou vide'); }

        try {
            await prisma.trainer.deleteMany({});
            console.log('   ✓ Trainers supprimés');
        } catch (e) { console.log('   - Trainers: non trouvé ou vide'); }

        // Skills & Jobs
        try {
            await prisma.roleSkillRequirement.deleteMany({});
            console.log('   ✓ RoleSkillRequirements supprimés');
        } catch (e) { console.log('   - RoleSkillRequirements: non trouvé ou vide'); }

        try {
            await prisma.agentJobRole.deleteMany({});
            console.log('   ✓ AgentJobRoles supprimés');
        } catch (e) { console.log('   - AgentJobRoles: non trouvé ou vide'); }

        try {
            await prisma.policyRule.deleteMany({});
            console.log('   ✓ PolicyRules supprimés');
        } catch (e) { console.log('   - PolicyRules: non trouvé ou vide'); }

        try {
            await prisma.jobRole.deleteMany({});
            console.log('   ✓ JobRoles supprimés');
        } catch (e) { console.log('   - JobRoles: non trouvé ou vide'); }

        // VME
        try {
            await prisma.vMEInspection.deleteMany({});
            console.log('   ✓ VMEInspections supprimées');
        } catch (e) { console.log('   - VMEInspections: non trouvé ou vide'); }

        try {
            await prisma.vMEEquipment.deleteMany({});
            console.log('   ✓ VMEEquipments supprimés');
        } catch (e) { console.log('   - VMEEquipments: non trouvé ou vide'); }

        // Incidents
        try {
            await prisma.incident.deleteMany({});
            console.log('   ✓ Incidents supprimés');
        } catch (e) { console.log('   - Incidents: non trouvé ou vide'); }

        // Attendance
        try {
            await prisma.attendanceEntry.deleteMany({});
            console.log('   ✓ AttendanceEntries supprimées');
        } catch (e) { console.log('   - AttendanceEntries: non trouvé ou vide'); }

        try {
            await prisma.attendance.deleteMany({});
            console.log('   ✓ Attendances supprimées');
        } catch (e) { console.log('   - Attendances: non trouvé ou vide'); }

        // Organization
        try {
            await prisma.escalationTicket.deleteMany({});
            console.log('   ✓ EscalationTickets supprimés');
        } catch (e) { console.log('   - EscalationTickets: non trouvé ou vide'); }

        try {
            await prisma.handoverDispute.deleteMany({});
            console.log('   ✓ HandoverDisputes supprimés');
        } catch (e) { console.log('   - HandoverDisputes: non trouvé ou vide'); }

        try {
            await prisma.handoverEntry.deleteMany({});
            console.log('   ✓ HandoverEntries supprimées');
        } catch (e) { console.log('   - HandoverEntries: non trouvé ou vide'); }

        try {
            await prisma.handover.deleteMany({});
            console.log('   ✓ Handovers supprimés');
        } catch (e) { console.log('   - Handovers: non trouvé ou vide'); }

        try {
            await prisma.activityLog.deleteMany({});
            console.log('   ✓ ActivityLogs supprimés');
        } catch (e) { console.log('   - ActivityLogs: non trouvé ou vide'); }

        try {
            await prisma.systemAuditLog.deleteMany({});
            console.log('   ✓ SystemAuditLogs supprimés');
        } catch (e) { console.log('   - SystemAuditLogs: non trouvé ou vide'); }

        // Agents
        try {
            await prisma.agent.deleteMany({});
            console.log('   ✓ Agents supprimés');
        } catch (e) { console.log('   - Agents: non trouvé ou vide'); }

        // Company config
        try {
            await prisma.tenantCapacityConfig.deleteMany({});
            console.log('   ✓ TenantCapacityConfigs supprimés');
        } catch (e) { console.log('   - TenantCapacityConfigs: non trouvé ou vide'); }

        // Teams
        try {
            await prisma.teamKPI.deleteMany({});
            console.log('   ✓ TeamKPIs supprimés');
        } catch (e) { console.log('   - TeamKPIs: non trouvé ou vide'); }

        try {
            await prisma.team.deleteMany({});
            console.log('   ✓ Teams supprimés');
        } catch (e) { console.log('   - Teams: non trouvé ou vide'); }

        try {
            await prisma.section.deleteMany({});
            console.log('   ✓ Sections supprimées');
        } catch (e) { console.log('   - Sections: non trouvé ou vide'); }

        try {
            await prisma.department.deleteMany({});
            console.log('   ✓ Departments supprimés');
        } catch (e) { console.log('   - Departments: non trouvé ou vide'); }

        // Prospects & Companies
        try {
            await prisma.prospect.deleteMany({});
            console.log('   ✓ Prospects supprimés');
        } catch (e) { console.log('   - Prospects: non trouvé ou vide'); }

        try {
            await prisma.company.deleteMany({});
            console.log('   ✓ Companies supprimées');
        } catch (e) { console.log('   - Companies: non trouvé ou vide'); }

        // Config
        try {
            await prisma.emailTemplate.deleteMany({});
            console.log('   ✓ EmailTemplates supprimés');
        } catch (e) { console.log('   - EmailTemplates: non trouvé ou vide'); }

        try {
            await prisma.quotationConfig.deleteMany({});
            console.log('   ✓ QuotationConfigs supprimés');
        } catch (e) { console.log('   - QuotationConfigs: non trouvé ou vide'); }

        console.log('\n✅ Toutes les données ont été supprimées!\n');

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 2: Créer DAN MINING comme entreprise de démo
        // ═══════════════════════════════════════════════════════════════
        console.log('🏭 Création de l\'entreprise DAN MINING...');

        const danMining = await prisma.company.create({
            data: {
                name: 'DAN MINING',
                type: 'INTERNAL',
                domain: 'danmining.com',
                contactPerson: 'Daniel Kahilu',
                email: 'admin@danmining.com',
                setupCompletedAt: new Date(), // Setup already done for demo
            },
        });

        console.log('   ✓ DAN MINING créée avec ID:', danMining.id);

        // ═══════════════════════════════════════════════════════════════
        // ÉTAPE 3: Créer un prospect ACTIVE pour se connecter
        // ═══════════════════════════════════════════════════════════════
        console.log('👤 Création du compte admin DAN MINING...');

        await prisma.prospect.create({
            data: {
                reference: 'COT-2026-00001',
                fullName: 'Daniel Kahilu',
                companyName: 'DAN MINING',
                email: 'admin@danmining.com',
                phone: '+243 999 000 001',
                position: 'CEO',
                admins: 1,
                managers: 2,
                instructors: 3,
                dataclercs: 2,
                agents: 100,
                estimatedMonthly: 1500,
                estimatedAnnual: 18000,
                trainingFees: 5000,
                totalFirstYear: 33000,
                status: 'ACTIVE',
                tempEmail: 'admin@danmining.com',
                tempPasswordHash: 'demo2026',
                createdCompanyId: danMining.id,
                approvedAt: new Date(),
                paymentConfirmedAt: new Date(),
                activatedAt: new Date(),
            },
        });

        console.log('   ✓ Compte admin créé');
        console.log('\n═══════════════════════════════════════════════════════════════');
        console.log('🎉 DEMO PRÊTE!');
        console.log('═══════════════════════════════════════════════════════════════');
        console.log('\n📧 Identifiants de connexion DAN MINING:');
        console.log('   Email: admin@danmining.com');
        console.log('   Mot de passe: demo2026');
        console.log('\n📧 Identifiants Super Admin (Zeus):');
        console.log('   Email: dank@opticampustech.com');
        console.log('   Mot de passe: zeus2026');
        console.log('\n');

    } catch (error) {
        console.error('❌ Erreur lors de la réinitialisation:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

resetForDemo()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
