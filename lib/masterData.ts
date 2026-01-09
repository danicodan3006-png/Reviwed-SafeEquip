// FICHIER : lib/masterData.ts
// Master Data Module with Multi-Tenancy Support and Auto-Lookup Functions

// --- 1. INTERFACE DEFINITIONS (with companyId for Multi-Tenancy) ---

export interface Company {
    id: string;
    name: string;
    type: 'INTERNAL' | 'CONTRACTOR';
    contactPerson?: string;
    email?: string;
    domain?: string;  // For email domain matching
    createdAt: string;
}

export interface Agent {
    id: string;
    matricule: string;
    firstName: string;
    lastName: string;
    fullName: string;
    function: string;
    department: string;
    gender: 'M' | 'F';
    companyId: string;  // Multi-tenancy key
    companyName: string;
    hireDate?: string;
    status: 'ACTIVE' | 'INACTIVE' | 'TERMINATED';
    email?: string;
    phone?: string;
}

export interface TrainingModule {
    id: string;
    code: string;
    title: string;
    category: 'HSE' | 'HIGH_RISK' | 'MOBILE_EQUIP' | 'IT_SYSTEMS' | 'PROCESS';
    durationHours: number;
    validityMonths: number;
    costPerSession: number;
    companyId?: string;  // null = global, otherwise company-specific
}

export interface Trainer {
    id: string;
    matricule?: string;
    firstName: string;
    lastName: string;
    name: string;
    certification: string;
    type: 'INTERNE' | 'EXTERNE';
    organization: string;
    companyId: string;  // Multi-tenancy key
    specializations: string[];
    status: 'ACTIVE' | 'INACTIVE';
}

export interface TrainingSession {
    id: string;
    moduleId: string;
    trainerId: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    maxParticipants: number;
    companyId: string;  // Multi-tenancy key
    status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    createdAt: string;
}

export interface Incident {
    id: string;
    title: string;
    description: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    category: string;
    location: string;
    reportedBy: string;
    reportedAt: string;
    companyId: string;  // Multi-tenancy key
    status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
}

// --- 2. CLEAN SAMPLE DATA (Minimal, Production-Ready Structure) ---

// Companies with unique IDs
export const COMPANIES: Company[] = [
    { id: 'c1', name: 'MMG Kinsevere', type: 'INTERNAL', contactPerson: 'HR Director', email: 'hr@mmg.com', domain: 'mmg.com', createdAt: '2024-01-01' },
    { id: 'c2', name: 'Kamoa Copper', type: 'INTERNAL', contactPerson: 'Training Manager', email: 'training@kamoa.com', domain: 'kamoa.com', createdAt: '2024-01-15' },
    { id: 'c3', name: 'NB Mining', type: 'CONTRACTOR', contactPerson: 'Safety Lead', email: 'safety@nbmining.com', domain: 'nbmining.com', createdAt: '2024-02-01' },
];

// Clean Agent list with multi-tenancy (2 per company as samples)
export const AGENTS_LIST: Agent[] = [
    // MMG Agents
    { id: 'A001', matricule: 'MMG-2024-001', firstName: 'Jean', lastName: 'Kabeya', fullName: 'Jean Kabeya', function: 'Operator FAM', department: 'Process', gender: 'M', companyId: 'c1', companyName: 'MMG Kinsevere', status: 'ACTIVE', hireDate: '2023-03-15' },
    { id: 'A002', matricule: 'MMG-2024-002', firstName: 'Sarah', lastName: 'Mbiya', fullName: 'Sarah Mbiya', function: 'HSE Supervisor', department: 'Safety', gender: 'F', companyId: 'c1', companyName: 'MMG Kinsevere', status: 'ACTIVE', hireDate: '2022-08-10' },

    // Kamoa Agents
    { id: 'A003', matricule: 'KAM-2024-001', firstName: 'Paul', lastName: 'Lunda', fullName: 'Paul Lunda', function: 'Maintenance Tech', department: 'Maintenance', gender: 'M', companyId: 'c2', companyName: 'Kamoa Copper', status: 'ACTIVE', hireDate: '2024-01-10' },
    { id: 'A004', matricule: 'KAM-2024-002', firstName: 'Grace', lastName: 'Ilunga', fullName: 'Grace Ilunga', function: 'Training Coordinator', department: 'HR', gender: 'F', companyId: 'c2', companyName: 'Kamoa Copper', status: 'ACTIVE', hireDate: '2023-11-01' },

    // NB Mining Agents
    { id: 'A005', matricule: 'NBM-2024-001', firstName: 'Eric', lastName: 'Ngoy', fullName: 'Eric Ngoy', function: 'Drill Operator', department: 'Mining', gender: 'M', companyId: 'c3', companyName: 'NB Mining', status: 'ACTIVE', hireDate: '2024-02-15' },
    { id: 'A006', matricule: 'NBM-2024-002', firstName: 'Alice', lastName: 'Mutombo', fullName: 'Alice Mutombo', function: 'Supervisor', department: 'Mining', gender: 'F', companyId: 'c3', companyName: 'NB Mining', status: 'ACTIVE', hireDate: '2023-06-20' },
];

// Global Training Modules (no companyId = available to all)
export const TRAININGS_LIST: TrainingModule[] = [
    { id: 'T1', code: 'HSE-IND', title: 'Induction Générale', category: 'HSE', durationHours: 4, validityMonths: 12, costPerSession: 50 },
    { id: 'T2', code: 'HSE-HAU', title: 'Travail en Hauteur', category: 'HIGH_RISK', durationHours: 8, validityMonths: 24, costPerSession: 150 },
    { id: 'T3', code: 'HSE-CSE', title: 'Espaces Confinés', category: 'HIGH_RISK', durationHours: 8, validityMonths: 24, costPerSession: 150 },
    { id: 'T4', code: 'HSE-PS', title: 'Premiers Secours', category: 'HSE', durationHours: 8, validityMonths: 12, costPerSession: 100 },
    { id: 'T5', code: 'HSE-FEU', title: 'Lutte Incendie', category: 'HSE', durationHours: 4, validityMonths: 12, costPerSession: 80 },
    { id: 'T6', code: 'EQ-CD', title: 'Conduite Défensive', category: 'MOBILE_EQUIP', durationHours: 8, validityMonths: 36, costPerSession: 200 },
];

// Trainers with multi-tenancy
export const TRAINERS_LIST: Trainer[] = [
    { id: 'TR1', matricule: 'MMG-TR-001', firstName: 'Patrick', lastName: 'Mukendi', name: 'Patrick Mukendi', certification: 'Expert HSE', type: 'INTERNE', organization: 'MMG Kinsevere', companyId: 'c1', specializations: ['HSE', 'HIGH_RISK'], status: 'ACTIVE' },
    { id: 'TR2', matricule: 'KAM-TR-001', firstName: 'Marie', lastName: 'Tshibangu', name: 'Marie Tshibangu', certification: 'Formatrice Certifiée', type: 'INTERNE', organization: 'Kamoa Copper', companyId: 'c2', specializations: ['HSE', 'PROCESS'], status: 'ACTIVE' },
    { id: 'TR3', firstName: 'David', lastName: 'Kalonji', name: 'David Kalonji', certification: 'Ingénieur Sécurité', type: 'EXTERNE', organization: 'Bureau Veritas', companyId: 'c1', specializations: ['HIGH_RISK', 'AUDIT'], status: 'ACTIVE' },
];

// Clean Sessions and Incidents lists (empty - ready for real data)
export const SESSIONS_LIST: TrainingSession[] = [];
export const INCIDENTS_LIST: Incident[] = [];

// --- 3. LEGACY TRAINING TYPES (kept for backwards compatibility) ---
// New comprehensive categories are defined in section 6 below
export const LEGACY_TRAINING_TYPES = [
    "VOC",
    "Driving Test",
    "Refresher",
    "Move and Test",
    "Corrective Action"
];

export const EQUIPMENT_TYPES = [
    "LV (Light Vehicle)",
    "HV (Heavy Vehicle)",
    "Bus",
    "Hitch",
    "N/A"
];

// --- 4. LOOKUP FUNCTIONS (Auto-fill by Matricule) ---

/**
 * Find an agent by matricule and return full details
 * @param matricule - The agent's matricule number
 * @param companyId - Optional: filter by company for multi-tenancy
 */
export function lookupAgentByMatricule(matricule: string, companyId?: string): Agent | null {
    let agents = AGENTS_LIST;

    // Also check localStorage for dynamic agents
    if (typeof window !== 'undefined') {
        const storedAgents = JSON.parse(localStorage.getItem('safeequip_agents') || '[]');
        agents = [...AGENTS_LIST, ...storedAgents];
    }

    const found = agents.find(a => {
        const matriculeMatch = a.matricule.toLowerCase() === matricule.toLowerCase() ||
            a.matricule.toLowerCase().includes(matricule.toLowerCase()) ||
            matricule.toLowerCase().includes(a.matricule.toLowerCase());
        if (companyId) {
            return matriculeMatch && a.companyId === companyId;
        }
        return matriculeMatch;
    });

    return found || null;
}

/**
 * Get all agents for a specific company (multi-tenancy filter)
 */
export function getAgentsByCompany(companyId: string): Agent[] {
    let agents = AGENTS_LIST;

    if (typeof window !== 'undefined') {
        const storedAgents = JSON.parse(localStorage.getItem('safeequip_agents') || '[]');
        agents = [...AGENTS_LIST, ...storedAgents];
    }

    return agents.filter(a => a.companyId === companyId);
}

/**
 * Get trainers for a specific company (multi-tenancy filter)
 */
export function getTrainersByCompany(companyId: string): Trainer[] {
    let trainers = TRAINERS_LIST;

    if (typeof window !== 'undefined') {
        const storedTrainers = JSON.parse(localStorage.getItem('safeequip_trainers') || '[]');
        trainers = [...TRAINERS_LIST, ...storedTrainers];
    }

    return trainers.filter(t => t.companyId === companyId);
}

/**
 * Get sessions for a specific company (multi-tenancy filter)
 */
export function getSessionsByCompany(companyId: string): TrainingSession[] {
    if (typeof window !== 'undefined') {
        const storedSessions = JSON.parse(localStorage.getItem('safeequip_sessions') || '[]');
        return storedSessions.filter((s: TrainingSession) => s.companyId === companyId);
    }
    return [];
}

/**
 * Get incidents for a specific company (multi-tenancy filter)
 */
export function getIncidentsByCompany(companyId: string): Incident[] {
    if (typeof window !== 'undefined') {
        const storedIncidents = JSON.parse(localStorage.getItem('safeequip_incidents') || '[]');
        return storedIncidents.filter((i: Incident) => i.companyId === companyId);
    }
    return [];
}

/**
 * Add a new agent with company enforcement
 */
export function addAgent(agent: Omit<Agent, 'id' | 'fullName'>, companyId: string): Agent {
    const newAgent: Agent = {
        ...agent,
        id: `A${Date.now()}`,
        fullName: `${agent.firstName} ${agent.lastName}`,
        companyId,
        companyName: COMPANIES.find(c => c.id === companyId)?.name || '',
    };

    if (typeof window !== 'undefined') {
        const agents = JSON.parse(localStorage.getItem('safeequip_agents') || '[]');
        agents.push(newAgent);
        localStorage.setItem('safeequip_agents', JSON.stringify(agents));
    }

    return newAgent;
}

/**
 * Add a new session with company enforcement
 */
export function addSession(session: Omit<TrainingSession, 'id' | 'createdAt'>, companyId: string): TrainingSession {
    const newSession: TrainingSession = {
        ...session,
        id: `S${Date.now()}`,
        companyId,
        createdAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
        const sessions = JSON.parse(localStorage.getItem('safeequip_sessions') || '[]');
        sessions.push(newSession);
        localStorage.setItem('safeequip_sessions', JSON.stringify(sessions));
    }

    return newSession;
}

/**
 * Add a new incident with company enforcement
 */
export function addIncident(incident: Omit<Incident, 'id' | 'reportedAt'>, companyId: string): Incident {
    const newIncident: Incident = {
        ...incident,
        id: `INC${Date.now()}`,
        companyId,
        reportedAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
        const incidents = JSON.parse(localStorage.getItem('safeequip_incidents') || '[]');
        incidents.push(newIncident);
        localStorage.setItem('safeequip_incidents', JSON.stringify(incidents));
    }

    return newIncident;
}

/**
 * Purge all test data from localStorage
 */
export function purgeAllTestData(): void {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('safeequip_agents');
        localStorage.removeItem('safeequip_sessions');
        localStorage.removeItem('safeequip_incidents');
        localStorage.removeItem('safeequip_attendance');
        console.log('🧹 All test data purged from localStorage');
    }
}

/**
 * Get company by ID
 */
export function getCompanyById(companyId: string): Company | null {
    return COMPANIES.find(c => c.id === companyId) || null;
}

/**
 * Validate that data belongs to the user's company
 */
export function validateMultiTenancy(dataCompanyId: string, userCompanyId: string): boolean {
    return dataCompanyId === userCompanyId;
}

// --- 6. TRAINING CATEGORIES (Dynamic Grouping for Matrix Views) ---

export type TrainingCategoryGroup = 'EQUIPMENT' | 'HSE_SECURITY' | 'ELECTRICAL' | 'WORK_PERMITS';

export interface TrainingCategory {
    id: string;
    name: string;
    group: TrainingCategoryGroup;
    color: string;
    icon: string;
}

export const TRAINING_CATEGORIES: TrainingCategory[] = [
    { id: 'cat1', name: 'Équipements Mobiles', group: 'EQUIPMENT', color: 'yellow', icon: 'Truck' },
    { id: 'cat2', name: 'Engins Lourds', group: 'EQUIPMENT', color: 'orange', icon: 'Cog' },
    { id: 'cat3', name: 'Levage & Manutention', group: 'EQUIPMENT', color: 'blue', icon: 'ArrowUpDown' },
    { id: 'cat4', name: 'HSE Obligatoire', group: 'HSE_SECURITY', color: 'red', icon: 'Shield' },
    { id: 'cat5', name: 'Hauts Risques', group: 'HSE_SECURITY', color: 'purple', icon: 'AlertTriangle' },
    { id: 'cat6', name: 'Habilitations Électriques', group: 'ELECTRICAL', color: 'cyan', icon: 'Zap' },
    { id: 'cat7', name: 'Permis de Travail', group: 'WORK_PERMITS', color: 'green', icon: 'FileCheck' },
];

// --- 7. INDUSTRIAL DICTIONARY (Auto-Prerequisites) ---

export interface IndustrialModule {
    id: string;
    code: string;
    title: string;
    categoryId: string;
    prerequisites: string[]; // Array of module IDs
    validityMonths: number;
    durationHours: number;
    keywords: string[]; // For smart suggestion
}

export const INDUSTRIAL_DICTIONARY: IndustrialModule[] = [
    // HSE Obligatoire (cat4)
    { id: 'ind1', code: 'HSE-IND', title: 'Induction Générale', categoryId: 'cat4', prerequisites: [], validityMonths: 12, durationHours: 4, keywords: ['induction', 'générale', 'site'] },
    { id: 'ind2', code: 'HSE-PS', title: 'Premiers Secours', categoryId: 'cat4', prerequisites: ['ind1'], validityMonths: 12, durationHours: 8, keywords: ['premiers', 'secours', 'first', 'aid'] },
    { id: 'ind3', code: 'HSE-FEU', title: 'Lutte Incendie', categoryId: 'cat4', prerequisites: ['ind1'], validityMonths: 12, durationHours: 4, keywords: ['incendie', 'feu', 'fire', 'extincteur'] },

    // Hauts Risques (cat5)
    { id: 'ind4', code: 'HR-HAU', title: 'Travail en Hauteur', categoryId: 'cat5', prerequisites: ['ind1'], validityMonths: 24, durationHours: 8, keywords: ['hauteur', 'échafaudage', 'nacelle', 'harnais'] },
    { id: 'ind5', code: 'HR-ECH', title: 'Échafaudage', categoryId: 'cat5', prerequisites: ['ind1', 'ind4'], validityMonths: 24, durationHours: 16, keywords: ['échafaudage', 'scaffold', 'montage'] },
    { id: 'ind6', code: 'HR-CSE', title: 'Espaces Confinés', categoryId: 'cat5', prerequisites: ['ind1', 'ind2'], validityMonths: 24, durationHours: 8, keywords: ['confiné', 'espace', 'confined'] },
    { id: 'ind7', code: 'HR-LEV', title: 'Rigging & Levage', categoryId: 'cat5', prerequisites: ['ind1'], validityMonths: 24, durationHours: 16, keywords: ['levage', 'rigging', 'élingues', 'grue'] },
    { id: 'ind8', code: 'HR-HOT', title: 'Travaux Chauds', categoryId: 'cat5', prerequisites: ['ind1', 'ind3'], validityMonths: 24, durationHours: 8, keywords: ['soudure', 'découpe', 'chaud', 'hot'] },

    // Habilitations Électriques (cat6)
    { id: 'ind9', code: 'ELEC-B0', title: 'Habilitation B0', categoryId: 'cat6', prerequisites: ['ind1'], validityMonths: 36, durationHours: 4, keywords: ['électrique', 'b0', 'habilitation', 'non électricien'] },
    { id: 'ind10', code: 'ELEC-B1', title: 'Habilitation B1', categoryId: 'cat6', prerequisites: ['ind1', 'ind9'], validityMonths: 36, durationHours: 8, keywords: ['électrique', 'b1', 'exécutant'] },
    { id: 'ind11', code: 'ELEC-B2', title: 'Habilitation B2', categoryId: 'cat6', prerequisites: ['ind1', 'ind10'], validityMonths: 36, durationHours: 16, keywords: ['électrique', 'b2', 'chargé', 'travaux'] },
    { id: 'ind12', code: 'ELEC-BR', title: 'Habilitation BR', categoryId: 'cat6', prerequisites: ['ind1', 'ind11'], validityMonths: 36, durationHours: 8, keywords: ['électrique', 'br', 'intervention'] },

    // Équipements Mobiles (cat1)
    { id: 'ind13', code: 'MOB-VL', title: 'Véhicule Léger', categoryId: 'cat1', prerequisites: ['ind1'], validityMonths: 36, durationHours: 4, keywords: ['véhicule', 'léger', 'conduite', 'vl'] },
    { id: 'ind14', code: 'MOB-CD', title: 'Conduite Défensive', categoryId: 'cat1', prerequisites: ['ind1', 'ind13'], validityMonths: 36, durationHours: 8, keywords: ['défensive', 'conduite', 'sécurité'] },

    // Engins Lourds (cat2)
    { id: 'ind15', code: 'ENG-CHAR', title: 'Chargeuse', categoryId: 'cat2', prerequisites: ['ind1', 'ind14'], validityMonths: 36, durationHours: 16, keywords: ['chargeuse', 'loader', 'engin'] },
    { id: 'ind16', code: 'ENG-EXCA', title: 'Excavatrice', categoryId: 'cat2', prerequisites: ['ind1', 'ind14'], validityMonths: 36, durationHours: 16, keywords: ['excavatrice', 'pelle', 'excavator'] },
    { id: 'ind17', code: 'ENG-BULL', title: 'Bulldozer', categoryId: 'cat2', prerequisites: ['ind1', 'ind14'], validityMonths: 36, durationHours: 16, keywords: ['bulldozer', 'bouteur', 'dozer'] },

    // Levage & Manutention (cat3)
    { id: 'ind18', code: 'LEV-CHAR', title: 'Chariot Élévateur', categoryId: 'cat3', prerequisites: ['ind1'], validityMonths: 36, durationHours: 8, keywords: ['chariot', 'élévateur', 'forklift'] },
    { id: 'ind19', code: 'LEV-GRUE', title: 'Grue Mobile', categoryId: 'cat3', prerequisites: ['ind1', 'ind7'], validityMonths: 24, durationHours: 24, keywords: ['grue', 'mobile', 'crane'] },
    { id: 'ind20', code: 'LEV-PONT', title: 'Pont Roulant', categoryId: 'cat3', prerequisites: ['ind1', 'ind7'], validityMonths: 36, durationHours: 16, keywords: ['pont', 'roulant', 'overhead', 'crane'] },
    { id: 'ind21', code: 'LEV-NAC', title: 'Nacelle (PEMP)', categoryId: 'cat3', prerequisites: ['ind1', 'ind4'], validityMonths: 36, durationHours: 8, keywords: ['nacelle', 'pemp', 'mewp', 'plateforme'] },

    // Permis de Travail (cat7)
    { id: 'ind22', code: 'PTW-HOT', title: 'Permis Travaux Chauds', categoryId: 'cat7', prerequisites: ['ind1', 'ind8'], validityMonths: 12, durationHours: 4, keywords: ['permis', 'travaux', 'chauds'] },
    { id: 'ind23', code: 'PTW-CSE', title: 'Permis Espace Confiné', categoryId: 'cat7', prerequisites: ['ind1', 'ind6'], validityMonths: 12, durationHours: 4, keywords: ['permis', 'espace', 'confiné'] },
    { id: 'ind24', code: 'PTW-EXC', title: 'Permis Excavation', categoryId: 'cat7', prerequisites: ['ind1'], validityMonths: 12, durationHours: 4, keywords: ['permis', 'excavation', 'fouille'] },
];

// --- 8. SMART PREREQUISITE LOOKUP ---

/**
 * Get prerequisites for a module by ID
 */
export function getModulePrerequisites(moduleId: string): IndustrialModule[] {
    const module = INDUSTRIAL_DICTIONARY.find(m => m.id === moduleId);
    if (!module) return [];

    return module.prerequisites
        .map(preId => INDUSTRIAL_DICTIONARY.find(m => m.id === preId))
        .filter((m): m is IndustrialModule => m !== undefined);
}

/**
 * Smart suggestion: Find modules matching keywords
 */
export function suggestModulesByKeyword(keyword: string): IndustrialModule[] {
    const lowerKeyword = keyword.toLowerCase().trim();
    if (lowerKeyword.length < 2) return [];

    return INDUSTRIAL_DICTIONARY.filter(m =>
        m.title.toLowerCase().includes(lowerKeyword) ||
        m.code.toLowerCase().includes(lowerKeyword) ||
        m.keywords.some(k => k.includes(lowerKeyword))
    );
}

/**
 * Get all modules in a category group (for Matrix view filtering)
 */
export function getModulesByCategoryGroup(group: TrainingCategoryGroup): IndustrialModule[] {
    const categoryIds = TRAINING_CATEGORIES
        .filter(c => c.group === group)
        .map(c => c.id);

    return INDUSTRIAL_DICTIONARY.filter(m => categoryIds.includes(m.categoryId));
}

/**
 * Get category by ID
 */
export function getCategoryById(categoryId: string): TrainingCategory | undefined {
    return TRAINING_CATEGORIES.find(c => c.id === categoryId);
}

// --- 9. CERTIFICATE TYPE RECOGNITION (for multi-source imports) ---

export type CertificateType = 'EQUIPMENT' | 'ELECTRICAL' | 'WORK_PERMIT' | 'HSE' | 'UNKNOWN';

export function recognizeCertificateType(title: string): CertificateType {
    const lowerTitle = title.toLowerCase();

    // Electrical habilitations
    if (/habilitation|électrique|elec|b0|b1|b2|br|bc|h0|h1|h2/i.test(lowerTitle)) {
        return 'ELECTRICAL';
    }

    // Work permits
    if (/permis|permit|ptw|travaux/i.test(lowerTitle)) {
        return 'WORK_PERMIT';
    }

    // Equipment / Mobile
    if (/chariot|grue|nacelle|engin|chargeuse|excavatrice|bulldozer|véhicule|conduite|forklift|crane|loader/i.test(lowerTitle)) {
        return 'EQUIPMENT';
    }

    // HSE
    if (/hse|induction|secours|incendie|hauteur|confiné|levage|rigging|sécurité|safety/i.test(lowerTitle)) {
        return 'HSE';
    }

    return 'UNKNOWN';
}