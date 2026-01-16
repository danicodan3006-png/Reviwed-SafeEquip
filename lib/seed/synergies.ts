/**
 * SAFEEQUIP MODULE SYNERGIES
 * Configuration des liens logiques entre modules
 * 
 * Architecture: RH → VME → HSE → Training → EnviroGuard
 */

import { EMPLOYEES, VME_EQUIPMENT, HSE_INCIDENTS, SITE_ZONES, DEPARTMENTS } from './epsylon-data';

// ═══════════════════════════════════════════════════════════════════════
// TYPES DE SYNERGIES
// ═══════════════════════════════════════════════════════════════════════

export type ModuleType = 'HR' | 'VME' | 'HSE' | 'TRAINING' | 'ENVIRO';

export interface SynergyLink {
    from: ModuleType;
    to: ModuleType;
    type: 'DATA_FLOW' | 'TRIGGER' | 'VALIDATION' | 'ALERT';
    description: string;
}

export interface BusinessRule {
    id: string;
    module: ModuleType;
    name: string;
    trigger: string;
    action: string;
    impact: 'KPI' | 'FINANCIAL' | 'ALERT' | 'BLOCK';
}

// ═══════════════════════════════════════════════════════════════════════
// SYNERGIES INTER-MODULES
// ═══════════════════════════════════════════════════════════════════════

export const MODULE_SYNERGIES: SynergyLink[] = [
    // HR → VME
    {
        from: 'HR',
        to: 'VME',
        type: 'DATA_FLOW',
        description: 'Les conducteurs VME sont mappés depuis la liste employés RH',
    },
    {
        from: 'HR',
        to: 'VME',
        type: 'VALIDATION',
        description: 'Permis de conduire vérifié avant assignation véhicule',
    },

    // VME → HSE
    {
        from: 'VME',
        to: 'HSE',
        type: 'TRIGGER',
        description: 'Infraction VME génère automatiquement un incident HSE',
    },
    {
        from: 'VME',
        to: 'HSE',
        type: 'ALERT',
        description: 'Véhicule en maintenance critique déclenche alerte HSE',
    },

    // HSE → TRAINING
    {
        from: 'HSE',
        to: 'TRAINING',
        type: 'TRIGGER',
        description: 'Incident HSE génère besoin de formation recyclage',
    },
    {
        from: 'HSE',
        to: 'TRAINING',
        type: 'VALIDATION',
        description: 'Compétence HSE requise avant accès zone à risque',
    },

    // TRAINING → HR
    {
        from: 'TRAINING',
        to: 'HR',
        type: 'DATA_FLOW',
        description: 'Certifications mises à jour dans profil employé',
    },

    // ENVIRO → HSE
    {
        from: 'ENVIRO',
        to: 'HSE',
        type: 'TRIGGER',
        description: 'Dépassement seuil environnemental génère incident HSE',
    },
    {
        from: 'ENVIRO',
        to: 'HSE',
        type: 'ALERT',
        description: 'pH hors norme ou déversement déclenche alerte critique',
    },

    // VME → ENVIRO
    {
        from: 'VME',
        to: 'ENVIRO',
        type: 'TRIGGER',
        description: 'Fuite hydraulique VME génère incident environnemental',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// RÈGLES MÉTIER
// ═══════════════════════════════════════════════════════════════════════

export const BUSINESS_RULES: BusinessRule[] = [
    // VME RULES
    {
        id: 'VME-001',
        module: 'VME',
        name: 'Confiscation Permis',
        trigger: 'Infraction vitesse > 20 km/h ou alcool positif',
        action: 'Confiscation immédiate + alerte manager',
        impact: 'BLOCK',
    },
    {
        id: 'VME-002',
        module: 'VME',
        name: 'Inspection Obligatoire',
        trigger: 'Véhicule > 500 heures depuis dernière inspection',
        action: 'Blocage utilisation + alerte maintenance',
        impact: 'BLOCK',
    },
    {
        id: 'VME-003',
        module: 'VME',
        name: 'Pre-check Journalier',
        trigger: 'Début de shift sans pre-check',
        action: 'Notification superviseur + log incident',
        impact: 'ALERT',
    },

    // HSE RULES
    {
        id: 'HSE-001',
        module: 'HSE',
        name: 'Escalade 24h',
        trigger: 'Incident non résolu après 24h',
        action: 'Escalade automatique N+1',
        impact: 'ALERT',
    },
    {
        id: 'HSE-002',
        module: 'HSE',
        name: 'Master Caution',
        trigger: 'Taux conformité zone < 60%',
        action: 'Alerte Master Caution bannière rouge',
        impact: 'ALERT',
    },
    {
        id: 'HSE-003',
        module: 'HSE',
        name: 'Zone Bloquée',
        trigger: 'Incident critique ou risque géotechnique',
        action: 'Fermeture zone + accès restreint',
        impact: 'BLOCK',
    },

    // TRAINING RULES
    {
        id: 'TRN-001',
        module: 'TRAINING',
        name: 'Expiration J-30',
        trigger: 'Certification expire dans 30 jours',
        action: 'Alerte orange + planification formation',
        impact: 'ALERT',
    },
    {
        id: 'TRN-002',
        module: 'TRAINING',
        name: 'Blocage Site',
        trigger: 'Induction générale expirée',
        action: 'QR Code invalide + accès site bloqué',
        impact: 'BLOCK',
    },
    {
        id: 'TRN-003',
        module: 'TRAINING',
        name: 'Auto-Certification',
        trigger: 'Score théorie >= 70% ET pratique >= 80%',
        action: 'Génération automatique permis + badge',
        impact: 'KPI',
    },

    // ENVIRO RULES
    {
        id: 'ENV-001',
        module: 'ENVIRO',
        name: 'Pollution Confirmée',
        trigger: 'pH < 6.0 ou pH > 9.0',
        action: 'Alerte critique + notification directeur HSE',
        impact: 'ALERT',
    },
    {
        id: 'ENV-002',
        module: 'ENVIRO',
        name: 'Coût Déversement',
        trigger: 'Déversement hydrocarbures détecté',
        action: 'Calcul coût = (Litres × $50) + déduction budget',
        impact: 'FINANCIAL',
    },
    {
        id: 'ENV-003',
        module: 'ENVIRO',
        name: 'Arrosage Requis',
        trigger: 'Niveau poussière > seuil alerte',
        action: 'Tâche automatique AssetForce',
        impact: 'KPI',
    },
];

// ═══════════════════════════════════════════════════════════════════════
// FONCTIONS DE SYNERGIE
// ═══════════════════════════════════════════════════════════════════════

/**
 * Obtenir les conducteurs assignés à un département
 */
export function getDriversByDepartment(department: string) {
    const deptEquipment = VME_EQUIPMENT.filter(v => v.department === department && v.assignedDriver);
    return deptEquipment.map(v => ({
        equipment: v,
        driver: EMPLOYEES.find(e => e.id === v.assignedDriver),
    })).filter(d => d.driver);
}

/**
 * Obtenir les incidents liés à un équipement VME
 */
export function getIncidentsByEquipment(equipmentId: string) {
    return HSE_INCIDENTS.filter(i => i.equipmentInvolved === equipmentId);
}

/**
 * Obtenir les incidents par zone
 */
export function getIncidentsByZone(zoneName: string) {
    return HSE_INCIDENTS.filter(i => i.location.includes(zoneName));
}

/**
 * Obtenir le statut de risque d'une zone
 */
export function getZoneRiskStatus(zoneCode: string) {
    const zone = SITE_ZONES.find(z => z.code === zoneCode);
    if (!zone) return null;

    const incidents = HSE_INCIDENTS.filter(i => i.location.includes(zone.name));
    const openIncidents = incidents.filter(i => i.status !== 'CLOSED');

    return {
        zone,
        totalIncidents: incidents.length,
        openIncidents: openIncidents.length,
        riskScore: calculateRiskScore(zone, openIncidents.length),
        needsAlert: zone.riskLevel === 'CRITICAL' || openIncidents.length > 2,
    };
}

/**
 * Calculer le score de risque d'une zone
 */
function calculateRiskScore(zone: typeof SITE_ZONES[0], openIncidents: number): number {
    const riskWeights: Record<string, number> = {
        'LOW': 10,
        'MEDIUM': 30,
        'HIGH': 60,
        'CRITICAL': 90,
    };
    const baseScore = riskWeights[zone.riskLevel] || 20;
    const incidentPenalty = openIncidents * 10;
    const alertPenalty = zone.activeAlerts * 5;

    return Math.min(100, baseScore + incidentPenalty + alertPenalty);
}

/**
 * Obtenir les employés d'un département avec leurs équipements assignés
 */
export function getEmployeesWithEquipment(department: string) {
    const deptEmployees = EMPLOYEES.filter(e => e.department === department);

    return deptEmployees.map(emp => ({
        employee: emp,
        assignedEquipment: VME_EQUIPMENT.filter(v => v.assignedDriver === emp.id),
        recentIncidents: HSE_INCIDENTS.filter(i => i.reportedBy === emp.id),
    }));
}

/**
 * Vérifier si un employé peut être assigné à un équipement
 */
export function canAssignEquipment(employeeId: string, equipmentType: string): { allowed: boolean; reason?: string } {
    const employee = EMPLOYEES.find(e => e.id === employeeId);

    if (!employee) {
        return { allowed: false, reason: 'Employé non trouvé' };
    }

    // Vérifier si l'employé a déjà un équipement
    const currentlyAssigned = VME_EQUIPMENT.filter(v => v.assignedDriver === employeeId);
    if (currentlyAssigned.length >= 1) {
        return { allowed: false, reason: 'Déjà assigné à un équipement' };
    }

    // Vérifier incidents récents
    const recentIncidents = HSE_INCIDENTS.filter(i =>
        i.reportedBy === employeeId &&
        i.severity === 'CRITICAL'
    );
    if (recentIncidents.length > 0) {
        return { allowed: false, reason: 'Incident critique récent' };
    }

    return { allowed: true };
}

/**
 * Obtenir les KPIs de département
 */
export function getDepartmentKPIs(department: string) {
    const deptEmployees = EMPLOYEES.filter(e => e.department === department);
    const deptEquipment = VME_EQUIPMENT.filter(v => v.department === department);
    const deptIncidents = HSE_INCIDENTS.filter(i => i.department === department);

    return {
        department,
        employeeCount: deptEmployees.length,
        equipmentCount: deptEquipment.length,
        activeEquipment: deptEquipment.filter(v => v.status === 'ACTIVE').length,
        incidentCount: deptIncidents.length,
        openIncidents: deptIncidents.filter(i => i.status !== 'CLOSED').length,
        safetyScore: calculateDeptSafetyScore(deptIncidents),
    };
}

function calculateDeptSafetyScore(incidents: typeof HSE_INCIDENTS): number {
    if (incidents.length === 0) return 100;

    const severityPenalties: Record<string, number> = {
        'LOW': 2,
        'MEDIUM': 5,
        'HIGH': 10,
        'CRITICAL': 20,
    };

    const totalPenalty = incidents.reduce((sum, i) =>
        sum + (severityPenalties[i.severity] || 5), 0
    );

    return Math.max(0, 100 - totalPenalty);
}

/**
 * Obtenir le tableau de bord synergique
 */
export function getSynergyDashboard() {
    const departments = DEPARTMENTS.map(d => getDepartmentKPIs(d.name));
    const zones = SITE_ZONES.map(z => getZoneRiskStatus(z.code)).filter(Boolean);

    const criticalZones = zones.filter(z => z?.needsAlert);
    const underperformingDepts = departments.filter(d => d.safetyScore < 80);

    return {
        departments,
        zones,
        alerts: {
            criticalZones: criticalZones.length,
            underperformingDepts: underperformingDepts.length,
            totalOpenIncidents: HSE_INCIDENTS.filter(i => i.status !== 'CLOSED').length,
            equipmentNeedingMaintenance: VME_EQUIPMENT.filter(v => v.status === 'MAINTENANCE').length,
        },
        synergies: MODULE_SYNERGIES,
        rules: BUSINESS_RULES,
    };
}

export default {
    MODULE_SYNERGIES,
    BUSINESS_RULES,
    getDriversByDepartment,
    getIncidentsByEquipment,
    getIncidentsByZone,
    getZoneRiskStatus,
    getEmployeesWithEquipment,
    canAssignEquipment,
    getDepartmentKPIs,
    getSynergyDashboard,
};
