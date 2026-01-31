"use server";

import prisma from '@/lib/prisma';
import { PERMISSION_CATEGORIES } from '../permissions/permission-matrix';

/**
 * SEED DEFAULT PERMISSIONS
 * Crée les permissions système de base
 */

const DEFAULT_PERMISSIONS = [
    // ========== ATTENDANCE ==========
    { code: 'attendance.view', name: 'Voir les pointages', category: 'ATTENDANCE', minLevel: 'LEVEL_6B', description: 'Consulter les pointages d\'équipe' },
    { code: 'attendance.create', name: 'Créer pointage', category: 'ATTENDANCE', minLevel: 'LEVEL_4A', description: 'Saisir un nouveau pointage' },
    { code: 'attendance.edit', name: 'Modifier pointage', category: 'ATTENDANCE', minLevel: 'LEVEL_3A', description: 'Corriger un pointage existant' },
    { code: 'attendance.approve', name: 'Approuver pointage', category: 'ATTENDANCE', minLevel: 'LEVEL_2A', description: 'Valider définitivement un pointage' },

    // ========== HANDOVER ==========
    { code: 'handover.view', name: 'Voir handovers', category: 'HANDOVER', minLevel: 'LEVEL_6A', description: 'Consulter les handovers d\'équipe' },
    { code: 'handover.create', name: 'Créer handover', category: 'HANDOVER', minLevel: 'LEVEL_4A', description: 'Soumettre un nouveau handover' },
    { code: 'handover.submit', name: 'Soumettre handover', category: 'HANDOVER', minLevel: 'LEVEL_4A', description: 'Finaliser et soumettre un handover' },
    { code: 'handover.edit', name: 'Modifier handover', category: 'HANDOVER', minLevel: 'LEVEL_3A', description: 'Corriger un handover en attente' },
    { code: 'handover.validate', name: 'Valider handover', category: 'HANDOVER', minLevel: 'LEVEL_2A', description: 'Approuver ou rejeter un handover' },

    // ========== TRAINING ==========
    { code: 'training.view', name: 'Voir formations', category: 'TRAINING', minLevel: 'LEVEL_6B', description: 'Consulter le catalogue de formations' },
    { code: 'training.receive', name: 'Recevoir formation', category: 'TRAINING', minLevel: 'LEVEL_6B', description: 'Participer à une formation' },
    { code: 'training.assist', name: 'Assister formateur', category: 'TRAINING', minLevel: 'LEVEL_5B', description: 'Aider lors d\'une formation' },
    { code: 'training.deliver', name: 'Donner formation', category: 'TRAINING', minLevel: 'LEVEL_5A', description: 'Animer une session de formation' },
    { code: 'training.schedule', name: 'Planifier formation', category: 'TRAINING', minLevel: 'LEVEL_3A', description: 'Créer des sessions de formation' },
    { code: 'training.plan', name: 'Gérer plan formation', category: 'TRAINING', minLevel: 'LEVEL_2A', description: 'Élaborer plan de formation annuel' },
    { code: 'training.budget', name: 'Gérer budget formation', category: 'TRAINING', minLevel: 'LEVEL_2A', description: 'Allouer budget formations' },

    // ========== INCIDENTS ==========
    { code: 'incident.view', name: 'Voir incidents', category: 'HSE', minLevel: 'LEVEL_5B', description: 'Consulter les incidents' },
    { code: 'incident.report', name: 'Rapporter incident', category: 'HSE', minLevel: 'LEVEL_4A', description: 'Déclarer un nouvel incident' },
    { code: 'incident.investigate', name: 'Investiguer incident', category: 'HSE', minLevel: 'LEVEL_3A', description: 'Mener enquête sur incident' },
    { code: 'incident.resolve', name: 'Résoudre incident', category: 'HSE', minLevel: 'LEVEL_2A', description: 'Clôturer un incident' },

    // ========== PERMITS ==========
    { code: 'permit.view', name: 'Voir permis', category: 'HSE', minLevel: 'LEVEL_5B', description: 'Consulter les permis de travail' },
    { code: 'permit.request', name: 'Demander permis', category: 'HSE', minLevel: 'LEVEL_4B', description: 'Soumettre demande de permis' },
    { code: 'permit.endorse', name: 'Endorser permis', category: 'HSE', minLevel: 'LEVEL_5A', description: 'Endosser techniquement un permis' },
    { code: 'permit.approve', name: 'Approuver permis', category: 'HSE', minLevel: 'LEVEL_3A', description: 'Autoriser exécution de travaux' },

    // ========== CHECKLISTS ==========
    { code: 'checklist.view', name: 'Voir checklists', category: 'HSE', minLevel: 'LEVEL_6A', description: 'Consulter les checklists' },
    { code: 'checklist.complete', name: 'Compléter checklist', category: 'HSE', minLevel: 'LEVEL_6A', description: 'Remplir une checklist' },
    { code: 'checklist.validate', name: 'Valider checklist', category: 'HSE', minLevel: 'LEVEL_5A', description: 'Approuver une checklist complétée' },

    // ========== INSPECTIONS / VME ==========
    { code: 'inspection.view', name: 'Voir inspections', category: 'VME', minLevel: 'LEVEL_5B', description: 'Consulter rapports d\'inspection' },
    { code: 'inspection.conduct', name: 'Conduire inspection', category: 'VME', minLevel: 'LEVEL_5A', description: 'Effectuer inspection VME' },
    { code: 'vme.inspect', name: 'Inspecter équipement', category: 'VME', minLevel: 'LEVEL_5A', description: 'Réaliser inspection équipement' },

    // ========== TEAMS / HR ==========
    { code: 'team.view', name: 'Voir équipes', category: 'HR', minLevel: 'LEVEL_3B', description: 'Consulter composition équipes' },
    { code: 'team.manage', name: 'Gérer équipes', category: 'HR', minLevel: 'LEVEL_2A', description: 'Créer/modifier équipes' },
    { code: 'agent.view', name: 'Voir agents', category: 'HR', minLevel: 'LEVEL_3B', description: 'Consulter fiches agents' },
    { code: 'agent.manage', name: 'Gérer agents', category: 'HR', minLevel: 'LEVEL_2A', description: 'Créer/modifier agents' },

    // ========== REPORTS / ANALYTICS ==========
    { code: 'dashboard.view', name: 'Voir dashboard', category: 'ANALYTICS', minLevel: 'LEVEL_6B', description: 'Accéder au tableau de bord' },
    { code: 'reports.view', name: 'Voir rapports', category: 'ANALYTICS', minLevel: 'LEVEL_2B', description: 'Consulter les rapports' },
    { code: 'reports.export', name: 'Exporter rapports', category: 'ANALYTICS', minLevel: 'LEVEL_2A', description: 'Exporter en PDF/Excel' },
    { code: 'analytics.view', name: 'Voir analytics', category: 'ANALYTICS', minLevel: 'LEVEL_2B', description: 'Accéder aux analytics' },

    // ========== ESCALATIONS ==========
    { code: 'escalation.view', name: 'Voir escalades', category: 'ESCALATION', minLevel: 'LEVEL_4A', description: 'Consulter les tickets' },
    { code: 'escalation.create', name: 'Créer escalade', category: 'ESCALATION', minLevel: 'LEVEL_4A', description: 'Créer ticket 24h' },

    // ========== SETTINGS / ADMIN ==========
    { code: 'settings.view', name: 'Voir paramètres', category: 'ADMIN', minLevel: 'LEVEL_2B', description: 'Consulter configuration système' },
    { code: 'settings.manage', name: 'Gérer paramètres', category: 'ADMIN', minLevel: 'LEVEL_1B', description: 'Modifier configuration système' },
    { code: 'company.view', name: 'Voir entreprise', category: 'ADMIN', minLevel: 'LEVEL_2B', description: 'Consulter infos entreprise' },
];

export async function seedDefaultPermissions() {
    console.log('🔐 Seeding default permissions...');

    let created = 0;
    let updated = 0;

    for (const perm of DEFAULT_PERMISSIONS) {
        const existing = await prisma.permission.findUnique({
            where: { code: perm.code },
        });

        if (existing) {
            await prisma.permission.update({
                where: { code: perm.code },
                data: {
                    name: perm.name,
                    category: perm.category,
                    description: perm.description,
                    minLevel: perm.minLevel,
                },
            });
            updated++;
        } else {
            await prisma.permission.create({
                data: perm,
            });
            created++;
        }
    }

    console.log(`  ✅ Created ${created} new permissions`);
    console.log(`  ✅ Updated ${updated} existing permissions`);

    return {
        success: true,
        created,
        updated,
        total: DEFAULT_PERMISSIONS.length,
    };
}

export async function checkIfPermissionsExist(): Promise<boolean> {
    const count = await prisma.permission.count();
    return count >= 20;
}
