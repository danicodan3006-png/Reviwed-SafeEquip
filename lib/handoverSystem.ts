// lib/handoverSystem.ts
// Système de Handover Dynamique
// Template adaptatif par équipe + Lien géographique obligatoire

import { format } from 'date-fns';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type TeamType =
    | 'EXTRACTION'    // Tonnage, Production
    | 'MAINTENANCE'   // Disponibilité, MTBF
    | 'TRANSPORT'     // Cycles, Distance
    | 'PROCESSING'    // Throughput, Recovery
    | 'HSE';          // Incidents, Audits

export type HandoverStatus = 'DRAFT' | 'SUBMITTED' | 'VALIDATED' | 'REJECTED';

export interface Sector {
    id: string;
    name: string;
    code: string;
    zone: string;
    type: 'PIT' | 'PLANT' | 'WORKSHOP' | 'OFFICE' | 'STOCKPILE';
    gpsCoords?: { lat: number; lng: number };
}

export interface HandoverField {
    key: string;
    label: string;
    type: 'number' | 'text' | 'select' | 'boolean' | 'percentage';
    unit?: string;
    required: boolean;
    target?: number;
    options?: string[];
    category: string;
}

export interface HandoverData {
    id: string;
    shiftId: string;
    teamType: TeamType;
    sectorId: string;       // Lien géographique OBLIGATOIRE
    sectorName: string;
    supervisorId: string;
    supervisorName: string;
    shiftDate: Date;
    shiftType: 'DAY' | 'NIGHT';
    status: HandoverStatus;
    companyId: string;

    // Données dynamiques selon l'équipe
    data: Record<string, number | string | boolean>;

    // Performance calculée
    performanceScore?: number;
    tickerImpact?: number;

    // Validation
    validatedBy?: string;
    validatedAt?: Date;
    rejectionReason?: string;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

// ═══════════════════════════════════════════════════════════════════════
// SECTORS CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const SECTORS: Sector[] = [
    { id: 's1', name: 'Zone A - Fosse Nord', code: 'ZA-FN', zone: 'Zone A', type: 'PIT' },
    { id: 's2', name: 'Zone A - Fosse Sud', code: 'ZA-FS', zone: 'Zone A', type: 'PIT' },
    { id: 's3', name: 'Zone B - Extraction', code: 'ZB-EX', zone: 'Zone B', type: 'PIT' },
    { id: 's4', name: 'Usine de Traitement', code: 'UT-01', zone: 'Processing', type: 'PLANT' },
    { id: 's5', name: 'Atelier Central', code: 'AT-C', zone: 'Maintenance', type: 'WORKSHOP' },
    { id: 's6', name: 'Atelier Engins', code: 'AT-E', zone: 'Maintenance', type: 'WORKSHOP' },
    { id: 's7', name: 'Stockpile Principal', code: 'SP-01', zone: 'Stockpile', type: 'STOCKPILE' },
];

// ═══════════════════════════════════════════════════════════════════════
// TEMPLATE DYNAMIQUE PAR ÉQUIPE
// ═══════════════════════════════════════════════════════════════════════

export const TEAM_TEMPLATES: Record<TeamType, {
    name: string;
    icon: string;
    color: string;
    fields: HandoverField[];
}> = {
    EXTRACTION: {
        name: 'Extraction',
        icon: '⛏️',
        color: 'amber',
        fields: [
            { key: 'tonnage', label: 'Tonnage', type: 'number', unit: 't', required: true, target: 5000, category: 'Production' },
            { key: 'production', label: 'Production BCM', type: 'number', unit: 'BCM', required: true, target: 3500, category: 'Production' },
            { key: 'wasteRemoved', label: 'Stérile évacué', type: 'number', unit: 't', required: true, target: 8000, category: 'Production' },
            { key: 'blastHoles', label: 'Trous forés', type: 'number', unit: 'trous', required: false, category: 'Drilling' },
            { key: 'equipmentHours', label: 'Heures équipement', type: 'number', unit: 'h', required: true, category: 'Equipment' },
            { key: 'breakdowns', label: 'Pannes', type: 'number', unit: '', required: true, category: 'Equipment' },
            { key: 'safetyIncidents', label: 'Incidents sécurité', type: 'number', unit: '', required: true, category: 'Safety' },
            { key: 'remarks', label: 'Remarques', type: 'text', required: false, category: 'Notes' },
        ],
    },
    MAINTENANCE: {
        name: 'Maintenance',
        icon: '🔧',
        color: 'blue',
        fields: [
            { key: 'availability', label: 'Disponibilité', type: 'percentage', unit: '%', required: true, target: 85, category: 'Performance' },
            { key: 'mtbf', label: 'MTBF', type: 'number', unit: 'h', required: true, target: 120, category: 'Performance' },
            { key: 'mttr', label: 'MTTR', type: 'number', unit: 'h', required: true, target: 4, category: 'Performance' },
            { key: 'pmCompleted', label: 'PM complétées', type: 'number', unit: '', required: true, category: 'Maintenance' },
            { key: 'pmPending', label: 'PM en attente', type: 'number', unit: '', required: true, category: 'Maintenance' },
            { key: 'breakdownsFixed', label: 'Pannes résolues', type: 'number', unit: '', required: true, category: 'Maintenance' },
            { key: 'sparesUsed', label: 'Pièces utilisées ($)', type: 'number', unit: 'USD', required: true, category: 'Costs' },
            { key: 'remarks', label: 'Remarques', type: 'text', required: false, category: 'Notes' },
        ],
    },
    TRANSPORT: {
        name: 'Transport',
        icon: '🚚',
        color: 'purple',
        fields: [
            { key: 'cycles', label: 'Cycles', type: 'number', unit: '', required: true, target: 150, category: 'Performance' },
            { key: 'totalDistance', label: 'Distance totale', type: 'number', unit: 'km', required: true, category: 'Performance' },
            { key: 'fuelConsumed', label: 'Carburant', type: 'number', unit: 'L', required: true, category: 'Consumption' },
            { key: 'loadFactor', label: 'Facteur de charge', type: 'percentage', unit: '%', required: true, target: 95, category: 'Efficiency' },
            { key: 'tyreHours', label: 'Heures pneus', type: 'number', unit: 'h', required: false, category: 'Equipment' },
            { key: 'safetyIncidents', label: 'Incidents sécurité', type: 'number', unit: '', required: true, category: 'Safety' },
            { key: 'remarks', label: 'Remarques', type: 'text', required: false, category: 'Notes' },
        ],
    },
    PROCESSING: {
        name: 'Traitement',
        icon: '🏭',
        color: 'emerald',
        fields: [
            { key: 'throughput', label: 'Throughput', type: 'number', unit: 't/h', required: true, target: 500, category: 'Performance' },
            { key: 'recovery', label: 'Récupération', type: 'percentage', unit: '%', required: true, target: 92, category: 'Performance' },
            { key: 'grade', label: 'Teneur', type: 'number', unit: '%', required: true, category: 'Quality' },
            { key: 'reagentsUsed', label: 'Réactifs ($)', type: 'number', unit: 'USD', required: true, category: 'Consumption' },
            { key: 'powerConsumed', label: 'Énergie', type: 'number', unit: 'kWh', required: true, category: 'Consumption' },
            { key: 'waterUsed', label: 'Eau', type: 'number', unit: 'm³', required: true, category: 'Consumption' },
            { key: 'remarks', label: 'Remarques', type: 'text', required: false, category: 'Notes' },
        ],
    },
    HSE: {
        name: 'HSE',
        icon: '🦺',
        color: 'red',
        fields: [
            { key: 'auditsCompleted', label: 'Audits complétés', type: 'number', unit: '', required: true, category: 'Audits' },
            { key: 'findingsRaised', label: 'Constats relevés', type: 'number', unit: '', required: true, category: 'Audits' },
            { key: 'findingsClosed', label: 'Constats clôturés', type: 'number', unit: '', required: true, category: 'Audits' },
            { key: 'nearMisses', label: 'Near Misses', type: 'number', unit: '', required: true, category: 'Incidents' },
            { key: 'firstAid', label: 'First Aid', type: 'number', unit: '', required: true, category: 'Incidents' },
            { key: 'lti', label: 'LTI', type: 'number', unit: '', required: true, category: 'Incidents' },
            { key: 'toolboxTalks', label: 'Toolbox Talks', type: 'number', unit: '', required: true, category: 'Training' },
            { key: 'remarks', label: 'Remarques', type: 'text', required: false, category: 'Notes' },
        ],
    },
};

// ═══════════════════════════════════════════════════════════════════════
// PERFORMANCE CALCULATION
// Score = (Tonnage / Cible × 40%) + (Efficiency × 30%) - (Violations Safety × 20%)
// ═══════════════════════════════════════════════════════════════════════

export function calculatePerformanceScore(
    teamType: TeamType,
    data: Record<string, number | string | boolean>
): { score: number; breakdown: Record<string, number> } {
    const template = TEAM_TEMPLATES[teamType];
    const breakdown: Record<string, number> = {};

    // Calcul basé sur les cibles
    let productionScore = 0;
    let efficiencyScore = 0;
    let safetyPenalty = 0;

    switch (teamType) {
        case 'EXTRACTION':
            // Production: Tonnage vs Target (40%)
            const tonnage = Number(data.tonnage) || 0;
            const tonnageTarget = template.fields.find(f => f.key === 'tonnage')?.target || 5000;
            productionScore = Math.min((tonnage / tonnageTarget) * 40, 40);
            breakdown.production = productionScore;

            // Efficiency: Equipment utilization (30%)
            const equipHours = Number(data.equipmentHours) || 0;
            const breakdowns = Number(data.breakdowns) || 0;
            efficiencyScore = equipHours > 0 ? ((equipHours - breakdowns * 2) / equipHours) * 30 : 0;
            breakdown.efficiency = Math.max(efficiencyScore, 0);

            // Safety penalty (20%)
            const safetyIncidents = Number(data.safetyIncidents) || 0;
            safetyPenalty = safetyIncidents * 10; // -10% par incident
            breakdown.safetyPenalty = -Math.min(safetyPenalty, 20);
            break;

        case 'MAINTENANCE':
            // Availability (40%)
            const availability = Number(data.availability) || 0;
            const availTarget = template.fields.find(f => f.key === 'availability')?.target || 85;
            productionScore = Math.min((availability / availTarget) * 40, 40);
            breakdown.availability = productionScore;

            // MTBF (30%)
            const mtbf = Number(data.mtbf) || 0;
            const mtbfTarget = template.fields.find(f => f.key === 'mtbf')?.target || 120;
            efficiencyScore = Math.min((mtbf / mtbfTarget) * 30, 30);
            breakdown.mtbf = efficiencyScore;

            // PM compliance as safety
            const pmCompleted = Number(data.pmCompleted) || 0;
            const pmPending = Number(data.pmPending) || 0;
            safetyPenalty = pmPending > pmCompleted ? (pmPending - pmCompleted) * 5 : 0;
            breakdown.pmCompliance = -Math.min(safetyPenalty, 20);
            break;

        default:
            // Generic calculation
            productionScore = 30;
            efficiencyScore = 30;
            safetyPenalty = 0;
    }

    const score = Math.max(0, Math.min(100,
        productionScore + efficiencyScore - safetyPenalty + 30 // Base 30%
    ));

    return { score, breakdown };
}

// ═══════════════════════════════════════════════════════════════════════
// TICKER IMPACT CALCULATION
// ═══════════════════════════════════════════════════════════════════════

export function calculateTickerImpact(
    teamType: TeamType,
    data: Record<string, number | string | boolean>,
    targets: Record<string, number>
): { amount: number; isPositive: boolean; description: string } {
    let impact = 0;
    let description = '';

    switch (teamType) {
        case 'EXTRACTION':
            const tonnage = Number(data.tonnage) || 0;
            const tonnageTarget = targets.tonnage || 5000;
            const tonnageDiff = tonnage - tonnageTarget;
            // $50 par tonne au-dessus/en-dessous de la cible
            impact = tonnageDiff * 50;
            description = tonnageDiff >= 0
                ? `+${tonnageDiff}t vs cible`
                : `${tonnageDiff}t vs cible`;
            break;

        case 'MAINTENANCE':
            const sparesUsed = Number(data.sparesUsed) || 0;
            const sparesBudget = targets.sparesBudget || 10000;
            impact = sparesBudget - sparesUsed; // Économie = positif
            description = impact >= 0
                ? `Économie pièces $${impact}`
                : `Dépassement pièces $${Math.abs(impact)}`;
            break;

        default:
            impact = 0;
            description = 'N/A';
    }

    return {
        amount: impact,
        isPositive: impact >= 0,
        description,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// HANDOVER VALIDATION
// ═══════════════════════════════════════════════════════════════════════

export function validateHandover(handover: Partial<HandoverData>): {
    valid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    // Lien géographique OBLIGATOIRE
    if (!handover.sectorId) {
        errors.push('Le secteur (lien géographique) est OBLIGATOIRE');
    }

    // Team type required
    if (!handover.teamType) {
        errors.push('Le type d\'équipe est requis');
    }

    // Check required fields
    if (handover.teamType && handover.data) {
        const template = TEAM_TEMPLATES[handover.teamType];
        const requiredFields = template.fields.filter(f => f.required);

        for (const field of requiredFields) {
            if (handover.data[field.key] === undefined || handover.data[field.key] === '') {
                errors.push(`Le champ "${field.label}" est requis`);
            }
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

export function getSector(sectorId: string): Sector | null {
    return SECTORS.find(s => s.id === sectorId) || null;
}

export function getSectorsByZone(zone: string): Sector[] {
    return SECTORS.filter(s => s.zone === zone);
}

export function getTeamTemplate(teamType: TeamType) {
    return TEAM_TEMPLATES[teamType];
}

export function groupFieldsByCategory(fields: HandoverField[]): Record<string, HandoverField[]> {
    return fields.reduce((acc, field) => {
        if (!acc[field.category]) acc[field.category] = [];
        acc[field.category].push(field);
        return acc;
    }, {} as Record<string, HandoverField[]>);
}
