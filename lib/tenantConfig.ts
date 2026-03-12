// lib/tenantConfig.ts
// Configuration centralisée Multi-Tenant SaaS
// Définit les sociétés, licences, et features disponibles

export type LicenseType = 'ADMIN' | 'MANAGER' | 'INSTRUCTEUR' | 'DATA_CLERK';
export type TenantType = 'INTERNAL' | 'CONTRACTOR';

// ═══════════════════════════════════════════════════════════════════════
// PRICING - LICENCES PAR SIÈGE
// ═══════════════════════════════════════════════════════════════════════

export const LICENSE_PRICING: Record<LicenseType, {
    name: string;
    pricePerYear: number;
    pricePerMonth: number;
    icon: string;
    description: string;
    features: string[];
    popular?: boolean;
}> = {
    ADMIN: {
        name: 'Licence Super Admin',
        pricePerYear: 100,
        pricePerMonth: 8.33,
        icon: '👑',
        description: 'Idéal pour le contrôle Master Data & accès sécurisés. Gestion des utilisateurs et configuration système.',
        features: [
            'Accès Master Data complet',
            'Gestion des utilisateurs',
            'Configuration sécurité',
            'Rapports & exports',
        ],
    },
    MANAGER: {
        name: 'Licence Manager',
        pricePerYear: 50,
        pricePerMonth: 4.16,
        icon: '📊',
        description: 'Direction, Chefs de département. Suivi des KPIs et tableaux de bord stratégiques.',
        features: [
            'Dashboard & KPIs temps réel',
            'Coach HSE & Heatmap',
            'Matrice des compétences',
            'Gestion incidents',
        ],
        popular: true,
    },
    INSTRUCTEUR: {
        name: 'Licence Superviseur / HSE',
        pricePerYear: 30,
        pricePerMonth: 2.5,
        icon: '🛡️',
        description: 'Superviseur / Formateur / Agent HSE / Sécurité. Registre d\'appel & Planning terrain.',
        features: [
            'Registre d\'appel digital',
            'Planning des sessions',
            'Évaluation & notation',
            'Suivi terrain',
        ],
    },
    DATA_CLERK: {
        name: 'Licence Data Clerk',
        pricePerYear: 10,
        pricePerMonth: 0.83,
        icon: '📝',
        description: 'Saisie de données et préparation des dossiers opérationnels.',
        features: [
            'Saisie des réservations',
            'Préparation des vols',
            'Consultation planning',
        ],
    },
};

// ═══════════════════════════════════════════════════════════════════════
// FRAIS ADDITIONNELS
// ═══════════════════════════════════════════════════════════════════════

export const ADDITIONAL_FEES = {
    // Frais de gestion Capital Humain
    agentFeePerMonth: 0.20,      // $0.20 par agent actif par mois
    agentFeePerQuarter: 0.60,    // $0.60 / trimestre (3 mois × $0.20) — facturation trimestrielle
    agentFeePerYear: 2.40,       // $2.40 / an (4 trimestres)
    agentFeeBilling: 'QUARTERLY',
    agentFeeDescription: 'Travailleurs, Opérateurs, Conducteurs. Tarif $0.20/mois payable par trimestre ($0.60/3 mois).',

    // Déploiement Clé-en-Main
    deploymentFee: 10000, // $10,000 paiement unique
    deploymentIncludes: [
        'Installation & configuration complète',
        'Garantie de service 12 mois',
        'Formation initiale (+$250/personne)',
        'Migration données existantes',
        'Support prioritaire dédié',
    ],
    trainingPerPerson: 250, // $250 par personne

    // Data Clerk - Garantie
    dataClerkGuarantee: 10000, // $10,000 garantie non remboursable
    dataClerkGuaranteeNote: 'À consommer obligatoirement sur les services SafeEquip',
};

// ═══════════════════════════════════════════════════════════════════════
// FEATURE FLAGS PAR TYPE DE LICENCE
// ═══════════════════════════════════════════════════════════════════════

export const LICENSE_FEATURES: Record<LicenseType, {
    modules: string[];
    canAccess: {
        masterData: boolean;
        userManagement: boolean;
        securityConfig: boolean;
        reports: boolean;
        dashboard: boolean;
        hseCoach: boolean;
        matrice: boolean;
        incidents: boolean;
        attendance: boolean;
        planning: boolean;
        evaluation: boolean;
        terrain: boolean;
        reservations: boolean;
        assetforce: boolean;
        zeusCommand: boolean;
        enviroGuard: boolean;
    };
}> = {
    ADMIN: {
        modules: ['all'],
        canAccess: {
            masterData: true,
            userManagement: true,
            securityConfig: true,
            reports: true,
            dashboard: true,
            hseCoach: true,
            matrice: true,
            incidents: true,
            attendance: true,
            planning: true,
            evaluation: true,
            terrain: true,
            reservations: true,
            assetforce: true,
            zeusCommand: true,
            enviroGuard: true,
        },
    },
    MANAGER: {
        modules: ['dashboard', 'hse', 'matrice', 'incidents', 'reports'],
        canAccess: {
            masterData: false,
            userManagement: false,
            securityConfig: false,
            reports: true,
            dashboard: true,
            hseCoach: true,
            matrice: true,
            incidents: true,
            attendance: true,
            planning: true,
            evaluation: true,
            terrain: true,
            reservations: false,
            assetforce: true,
            zeusCommand: false,
            enviroGuard: true,
        },
    },
    INSTRUCTEUR: {
        modules: ['attendance', 'planning', 'evaluation', 'terrain'],
        canAccess: {
            masterData: false,
            userManagement: false,
            securityConfig: false,
            reports: false,
            dashboard: false,
            hseCoach: false,
            matrice: false,
            incidents: false,
            attendance: true,
            planning: true,
            evaluation: true,
            terrain: true,
            reservations: false,
            assetforce: false,
            zeusCommand: false,
            enviroGuard: false,
        },
    },
    DATA_CLERK: {
        modules: ['reservations', 'planning-view'],
        canAccess: {
            masterData: false,
            userManagement: false,
            securityConfig: false,
            reports: false,
            dashboard: false,
            hseCoach: false,
            matrice: false,
            incidents: false,
            attendance: false,
            planning: true, // View only
            evaluation: false,
            terrain: false,
            reservations: true,
            assetforce: false,
            zeusCommand: false,
            enviroGuard: false,
        },
    },
};

// ═══════════════════════════════════════════════════════════════════════
// CONFIGURATION DES TENANTS (SOCIÉTÉS)
// ═══════════════════════════════════════════════════════════════════════

export interface TenantLicenses {
    admin: number;
    manager: number;
    instructeur: number;
    dataClerk: number;
}

export interface TenantConfig {
    id: string;
    name: string;
    shortName: string;
    type: TenantType;
    logo?: string;
    primaryColor: string;
    parentTenantId?: string; // Pour les contractors liés à un client
    licenses: TenantLicenses;
    agentCount: number;
    settings: {
        language: 'FR' | 'EN' | 'CN';
        timezone: string;
        dateFormat: string;
        currency: string;
    };
    contact: {
        email: string;
        phone?: string;
        address?: string;
    };
    subscription: {
        startDate: string;
        endDate?: string;
        status: 'ACTIVE' | 'TRIAL' | 'SUSPENDED' | 'CANCELLED';
        deploymentPaid: boolean;
        trialEndsAt?: string;
    };
}

export const TENANTS: TenantConfig[] = [
    {
        id: 'c1',
        name: 'MMG Kinsevere',
        shortName: 'MMG',
        type: 'INTERNAL',
        logo: '🏭',
        primaryColor: '#10b981',
        licenses: { admin: 2, manager: 5, instructeur: 10, dataClerk: 3 },
        agentCount: 450,
        settings: {
            language: 'FR',
            timezone: 'Africa/Lubumbashi',
            dateFormat: 'DD/MM/YYYY',
            currency: 'USD',
        },
        contact: {
            email: 'training@mmg.com',
            phone: '+243 123 456 789',
        },
        subscription: {
            startDate: '2024-01-01',
            status: 'ACTIVE',
            deploymentPaid: true,
        },
    },
    {
        id: 'c2',
        name: 'EPS Mining Services',
        shortName: 'EPS',
        type: 'CONTRACTOR',
        logo: '⚡',
        primaryColor: '#f59e0b',
        parentTenantId: 'c1',
        licenses: { admin: 1, manager: 2, instructeur: 4, dataClerk: 1 },
        agentCount: 120,
        settings: {
            language: 'FR',
            timezone: 'Africa/Lubumbashi',
            dateFormat: 'DD/MM/YYYY',
            currency: 'USD',
        },
        contact: {
            email: 'ops@eps-mining.com',
        },
        subscription: {
            startDate: '2024-03-01',
            status: 'ACTIVE',
            deploymentPaid: true,
        },
    },
    {
        id: 'c3',
        name: 'NB Mining',
        shortName: 'NBM',
        type: 'CONTRACTOR',
        logo: '⛏️',
        primaryColor: '#6366f1',
        parentTenantId: 'c1',
        licenses: { admin: 1, manager: 2, instructeur: 3, dataClerk: 2 },
        agentCount: 85,
        settings: {
            language: 'FR',
            timezone: 'Africa/Lubumbashi',
            dateFormat: 'DD/MM/YYYY',
            currency: 'USD',
        },
        contact: {
            email: 'admin@nbmining.cd',
        },
        subscription: {
            startDate: '2024-06-01',
            status: 'ACTIVE',
            deploymentPaid: true,
        },
    },
    {
        id: 'c4',
        name: 'Kamoa Copper',
        shortName: 'KC',
        type: 'INTERNAL',
        logo: '🔶',
        primaryColor: '#ef4444',
        licenses: { admin: 3, manager: 8, instructeur: 15, dataClerk: 5 },
        agentCount: 680,
        settings: {
            language: 'EN',
            timezone: 'Africa/Lubumbashi',
            dateFormat: 'DD/MM/YYYY',
            currency: 'USD',
        },
        contact: {
            email: 'training@kamoa.com',
        },
        subscription: {
            startDate: '2024-02-01',
            status: 'ACTIVE',
            deploymentPaid: true,
        },
    },
];

// ═══════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Obtenir la configuration d'un tenant par ID
 */
export function getTenantConfig(tenantId: string): TenantConfig | null {
    return TENANTS.find(t => t.id === tenantId) || null;
}

/**
 * Obtenir les features disponibles pour un type de licence
 */
export function getLicenseFeatures(licenseType: LicenseType) {
    return LICENSE_FEATURES[licenseType];
}

/**
 * Vérifier si une licence peut accéder à un module
 */
export function canAccess(licenseType: LicenseType, module: keyof typeof LICENSE_FEATURES.ADMIN.canAccess): boolean {
    return LICENSE_FEATURES[licenseType].canAccess[module];
}

/**
 * Calculer le coût annuel des licences d'un tenant
 */
export function calculateTenantLicenseCost(tenantId: string): number {
    const tenant = getTenantConfig(tenantId);
    if (!tenant) return 0;

    const { admin, manager, instructeur, dataClerk } = tenant.licenses;
    return (
        admin * LICENSE_PRICING.ADMIN.pricePerYear +
        manager * LICENSE_PRICING.MANAGER.pricePerYear +
        instructeur * LICENSE_PRICING.INSTRUCTEUR.pricePerYear +
        dataClerk * LICENSE_PRICING.DATA_CLERK.pricePerYear
    );
}

/**
 * Calculer les frais agents annuels d'un tenant
 */
export function calculateAgentFees(tenantId: string): number {
    const tenant = getTenantConfig(tenantId);
    if (!tenant) return 0;
    // $0.20/agent/mois × 12 mois
    return tenant.agentCount * ADDITIONAL_FEES.agentFeePerMonth * 12;
}

/**
 * Calculer le coût total annuel d'un tenant
 */
export function calculateTotalAnnualCost(tenantId: string): number {
    return calculateTenantLicenseCost(tenantId) + calculateAgentFees(tenantId);
}

/**
 * Obtenir tous les tenants d'un type
 */
export function getTenantsByType(type: TenantType): TenantConfig[] {
    return TENANTS.filter(t => t.type === type);
}

/**
 * Obtenir les contractors d'un tenant parent (client)
 */
export function getContractors(parentTenantId: string): TenantConfig[] {
    return TENANTS.filter(t => t.parentTenantId === parentTenantId);
}

/**
 * Obtenir tous les tenants accessibles par un Super Admin
 */
export function getAllTenants(): TenantConfig[] {
    return TENANTS;
}

/**
 * Vérifier si le tenant est actif
 */
export function isTenantActive(tenantId: string): boolean {
    const tenant = getTenantConfig(tenantId);
    if (!tenant) return false;
    return tenant.subscription.status === 'ACTIVE' || tenant.subscription.status === 'TRIAL';
}

/**
 * Obtenir la couleur primaire du tenant
 */
export function getTenantPrimaryColor(tenantId: string): string {
    const tenant = getTenantConfig(tenantId);
    return tenant?.primaryColor || '#10b981';
}
