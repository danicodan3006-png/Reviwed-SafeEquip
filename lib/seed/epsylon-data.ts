/**
 * EPSYLON MINING - Master Data Seed
 * Source: Epsylon Project Training Data (Real Data)
 * Generated: 2026-01-16
 * 
 * This file contains real employee data for the SafeEquip application.
 * All data is sourced from actual training records.
 */

// ═══════════════════════════════════════════════════════════════════════
// COMPANY CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════

export const COMPANY = {
    id: 'epsylon-mining-001',
    name: 'Epsylon Mining SARL',
    code: 'MUMI',
    country: 'RDC',
    province: 'Lualaba',
    city: 'Kolwezi',
    trainingCenter: 'Training Center',
};

// ═══════════════════════════════════════════════════════════════════════
// CONTRACTORS
// ═══════════════════════════════════════════════════════════════════════

export const CONTRACTORS = [
    { code: 'BRAS SECURITY', name: 'BRAS Security Services', type: 'Security' },
    { code: 'SOTRAFER', name: 'SOTRAFER', type: 'Environment' },
    { code: 'IFS', name: 'IFS Services', type: 'Catering/Camp' },
    { code: 'WATU WETU', name: 'Watu Wetu Medical', type: 'Medical' },
    { code: 'PNC', name: 'Police Nationale Congolaise', type: 'Security' },
    { code: 'SGK', name: 'SGK Engineering', type: 'Engineering' },
    { code: 'KIE', name: 'KIE Services', type: 'Engineering' },
];

// ═══════════════════════════════════════════════════════════════════════
// DEPARTMENTS
// ═══════════════════════════════════════════════════════════════════════

export const DEPARTMENTS = [
    { code: 'MINING', name: 'Mining', headOfDept: 'Leslie Crabbe', color: '#F59E0B' },
    { code: 'PROCESS', name: 'Process Plant', headOfDept: 'Jean Claude Sindani', color: '#3B82F6' },
    { code: 'ENGINEERING', name: 'Engineering', headOfDept: 'Aubrey Thiel', color: '#8B5CF6' },
    { code: 'HR', name: 'Human Ressources', headOfDept: 'Mboso Eliane', color: '#EC4899' },
    { code: 'SECURITY', name: 'Security', headOfDept: 'Patrick Sinyembo', color: '#EF4444' },
    { code: 'ENVIRONMENT', name: 'Environment and Community', headOfDept: 'Hugues Munung', color: '#10B981' },
    { code: 'SUPPLY', name: 'Supply Chain', headOfDept: 'Riaan De Wet', color: '#6366F1' },
    { code: 'MEDICAL', name: 'Medical', headOfDept: 'Oleksandr Sadovyi', color: '#14B8A6' },
];

// ═══════════════════════════════════════════════════════════════════════
// SECTIONS
// ═══════════════════════════════════════════════════════════════════════

export const SECTIONS = [
    { code: 'LV_WORKSHOP', name: 'LV Workshop', department: 'ENGINEERING' },
    { code: 'CAMP', name: 'Camp', department: 'HR' },
];

// ═══════════════════════════════════════════════════════════════════════
// EMPLOYEES (Unique list extracted from training data)
// ═══════════════════════════════════════════════════════════════════════

export type Employee = {
    id: string;
    matricule: string;
    name: string;
    gender: 'Male' | 'Female';
    type: 'MUMI' | 'CONTRACTOR';
    contractor?: string;
    department: string;
    section?: string;
    headOfDept: string;
    fonction: 'Manager' | 'Supervisor' | 'Employee';
    localExpat: 'Local' | 'Expat';
};

export const EMPLOYEES: Employee[] = [
    // MUMI EMPLOYEES - Engineering
    { id: 'emp-001', matricule: '52430', name: 'Nkuembe Kalala Peters', gender: 'Male', type: 'MUMI', department: 'Engineering', headOfDept: 'Aubrey Thiel', fonction: 'Manager', localExpat: 'Local' },
    { id: 'emp-002', matricule: '51486', name: 'Matala Mike', gender: 'Male', type: 'MUMI', department: 'Engineering', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-003', matricule: '52671', name: 'Kamwamini Tshifula Mardochee', gender: 'Male', type: 'MUMI', department: 'Engineering', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-004', matricule: '54444', name: 'Muzala Maseka Stephen', gender: 'Male', type: 'MUMI', department: 'Engineering', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },

    // MUMI EMPLOYEES - Human Resources
    { id: 'emp-005', matricule: '52518', name: 'Kita Kitele Freddy', gender: 'Male', type: 'MUMI', department: 'Human Ressources', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-006', matricule: '53768', name: 'Mayoyo Kansa Moses', gender: 'Male', type: 'MUMI', department: 'Human Ressources', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-007', matricule: '54298', name: 'Mukonde Mupale Valery', gender: 'Male', type: 'MUMI', department: 'Human Ressources', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-008', matricule: '54108', name: 'Masango Nduwa Joseph', gender: 'Male', type: 'MUMI', department: 'Human Ressources', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },

    // MUMI EMPLOYEES - Mining
    { id: 'emp-009', matricule: '50455', name: 'Alain Kamuze', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-010', matricule: '54508', name: 'Fwan Kalend Prosper', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Supervisor', localExpat: 'Local' },
    { id: 'emp-011', matricule: '52590', name: 'Ilunga Masangu Herve', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-012', matricule: '54232', name: 'Ilunga Nkulu Prosabel', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-013', matricule: '54593', name: 'Itela Anga Marcel', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-014', matricule: '54607', name: 'Izamba Iwino Valentin', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-015', matricule: '53134', name: 'Kabamba Yav Freddy', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-016', matricule: '54227', name: 'Kabila Ngoie Grace', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-017', matricule: '51114', name: 'Kabondo Mujinga', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-018', matricule: '51421', name: 'Kamwanya Nzungu', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-019', matricule: '50587', name: 'Kariambile Marco', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-020', matricule: '52956', name: 'Kasongo Katebi MaxMax', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-021', matricule: '54618', name: 'Kayembe Ntumba Cedrick', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-022', matricule: '54498', name: 'Kioma Kabuta Tarsis', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-023', matricule: '53501', name: 'Kubangu Kahilu', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-024', matricule: '50769', name: 'Lukanda Lumanya Mwepu', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-025', matricule: '52592', name: 'Makungu Yamungu Didier', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-026', matricule: '52310', name: 'Mbuyi Wa Ngoie', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-027', matricule: '53550', name: 'Mpoyo Banza', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-028', matricule: '50589', name: 'Mukalay Kibamba Raby', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-029', matricule: '54596', name: 'Muke Kanyambi Paris', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-030', matricule: '51040', name: 'Mukinda Sambwe Tresor', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-031', matricule: '54595', name: 'Mulolwa Kaputa Guy', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-032', matricule: '54231', name: 'Mutombo Lumbal Kaniw', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-033', matricule: '53519', name: 'Mwema Kasongo', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-034', matricule: '50369', name: 'Prince Kimoto', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-035', matricule: '51044', name: 'Tango Ebondo Lusanga', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Supervisor', localExpat: 'Local' },
    { id: 'emp-036', matricule: '53521', name: 'Tshingoka Zongo Augustin', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-037', matricule: '51303', name: 'Yav Makonde', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-038', matricule: '51734', name: 'Yumba Ngoy Job', gender: 'Male', type: 'MUMI', department: 'Mining', headOfDept: 'Leslie Crabbe', fonction: 'Employee', localExpat: 'Local' },

    // MUMI EMPLOYEES - Process Plant
    { id: 'emp-039', matricule: '51206', name: 'Dilenge Muzinga Jean Pierre', gender: 'Male', type: 'MUMI', department: 'Process Plant', headOfDept: 'Jean Claude Sindani', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-040', matricule: '50421', name: 'Kakeza Tshiyangi Ilde', gender: 'Male', type: 'MUMI', department: 'Process Plant', headOfDept: 'Jean Claude Sindani', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-041', matricule: '52422', name: 'Kamoj Alain', gender: 'Male', type: 'MUMI', department: 'Process Plant', headOfDept: 'Jean Claude Sindani', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-042', matricule: '51197', name: 'Ngombe Katende Calvin', gender: 'Male', type: 'MUMI', department: 'Process Plant', headOfDept: 'Jean Claude Sindani', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-043', matricule: '53229', name: 'Sabwa Ilunga Gaby', gender: 'Male', type: 'MUMI', department: 'Process Plant', headOfDept: 'Jean Claude Sindani', fonction: 'Employee', localExpat: 'Local' },

    // MUMI EMPLOYEES - Supply Chain
    { id: 'emp-044', matricule: '51612', name: 'Kayembe Mukulu', gender: 'Male', type: 'MUMI', department: 'Supply Chain', headOfDept: 'Riaan De Wet', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-045', matricule: '52331', name: 'Makungu Mwenya', gender: 'Male', type: 'MUMI', department: 'Supply Chain', headOfDept: 'Riaan De Wet', fonction: 'Employee', localExpat: 'Local' },
    { id: 'emp-046', matricule: '53378', name: 'Muganza Sumaili Franck', gender: 'Male', type: 'MUMI', department: 'Supply Chain', headOfDept: 'Riaan De Wet', fonction: 'Employee', localExpat: 'Local' },

    // CONTRACTORS - Security (BRAS SECURITY)
    { id: 'con-001', matricule: 'BRAS-001', name: 'Lange Christine', gender: 'Female', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Manager', localExpat: 'Local' },
    { id: 'con-002', matricule: 'BRAS-002', name: 'Asmanis Monga Jo', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-003', matricule: 'BRAS-003', name: 'Banza Swana Costa', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-004', matricule: 'BRAS-004', name: 'Diluba Ilunga', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-005', matricule: 'BRAS-005', name: 'Ikuma Mutatshi Junior', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-006', matricule: 'BRAS-006', name: 'Ilunga Ilunga Maestro', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-007', matricule: 'BRAS-007', name: 'Kabeya Kasongo Yannick', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-008', matricule: 'BRAS-008', name: 'Kabeya Kazadi Ben', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-009', matricule: 'BRAS-009', name: 'Kabwe Manyonga', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-010', matricule: 'BRAS-010', name: 'Kafuta Isaac', gender: 'Male', type: 'CONTRACTOR', contractor: 'BRAS SECURITY', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },

    // CONTRACTORS - IFS
    { id: 'con-011', matricule: 'IFS-001', name: 'Baudouin Lwamba', gender: 'Male', type: 'CONTRACTOR', contractor: 'IFS', department: 'Human Ressources', section: 'Camp', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-012', matricule: 'IFS-002', name: 'Ben Mtambo', gender: 'Male', type: 'CONTRACTOR', contractor: 'IFS', department: 'Human Ressources', section: 'Camp', headOfDept: 'Mboso Eliane', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-013', matricule: 'IFS-003', name: 'Lubanga Jerry', gender: 'Male', type: 'CONTRACTOR', contractor: 'IFS', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Manager', localExpat: 'Local' },

    // CONTRACTORS - Others
    { id: 'con-014', matricule: 'SOTRA-001', name: 'Mufaume Koromoni Francis', gender: 'Male', type: 'CONTRACTOR', contractor: 'SOTRAFER', department: 'Environment and Community', headOfDept: 'Hugues Munung', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-015', matricule: 'PNC-001', name: 'Kashama Nkoyi', gender: 'Male', type: 'CONTRACTOR', contractor: 'PNC', department: 'Security', headOfDept: 'Patrick Sinyembo', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-016', matricule: 'WATU-001', name: 'Mulimbi Mulongoy Salomon', gender: 'Male', type: 'CONTRACTOR', contractor: 'WATU WETU', department: 'Medical', headOfDept: 'Oleksandr Sadovyi', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-017', matricule: 'SGK-001', name: 'Banza Kalala Didier', gender: 'Male', type: 'CONTRACTOR', contractor: 'SGK', department: 'Engineering', section: 'LV Workshop', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-018', matricule: 'SGK-002', name: 'Bulanga Mwana Aime', gender: 'Male', type: 'CONTRACTOR', contractor: 'SGK', department: 'Engineering', section: 'LV Workshop', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-019', matricule: 'SGK-003', name: 'Kabulo Mwanabute Jean Claude', gender: 'Male', type: 'CONTRACTOR', contractor: 'SGK', department: 'Engineering', section: 'LV Workshop', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
    { id: 'con-020', matricule: 'KIE-001', name: 'Diango Mulongo Antonio', gender: 'Male', type: 'CONTRACTOR', contractor: 'KIE', department: 'Engineering', section: 'LV Workshop', headOfDept: 'Aubrey Thiel', fonction: 'Employee', localExpat: 'Local' },
];

// ═══════════════════════════════════════════════════════════════════════
// TRAINING COURSES
// ═══════════════════════════════════════════════════════════════════════

export const TRAINING_COURSES = [
    { code: 'DEF_DRIV', name: 'Def. Driv. Theorical', type: 'Driving', durationHours: 3, durationDays: 1 },
    { code: 'GEN_IND', name: 'General Induction', type: 'Induction', durationHours: 8, durationDays: 2 },
    { code: 'GCOM', name: 'GCOM', type: 'Safework Tools', durationHours: 2, durationDays: 1 },
    { code: 'RTW', name: 'Return To Work', type: 'Induction', durationHours: 8, durationDays: 1 },
    { code: 'TTM', name: 'Truck Traffic Management', type: 'Driving', durationHours: 3, durationDays: 1 },
];

// ═══════════════════════════════════════════════════════════════════════
// HEAD OF DEPARTMENTS (for dropdown lookups)
// ═══════════════════════════════════════════════════════════════════════

export const HEADS_OF_DEPARTMENT = [
    { id: 'hod-001', name: 'Leslie Crabbe', department: 'Mining', email: 'l.crabbe@epsylon.cd' },
    { id: 'hod-002', name: 'Jean Claude Sindani', department: 'Process Plant', email: 'jc.sindani@epsylon.cd' },
    { id: 'hod-003', name: 'Aubrey Thiel', department: 'Engineering', email: 'a.thiel@epsylon.cd' },
    { id: 'hod-004', name: 'Mboso Eliane', department: 'Human Ressources', email: 'm.eliane@epsylon.cd' },
    { id: 'hod-005', name: 'Patrick Sinyembo', department: 'Security', email: 'p.sinyembo@epsylon.cd' },
    { id: 'hod-006', name: 'Hugues Munung', department: 'Environment and Community', email: 'h.munung@epsylon.cd' },
    { id: 'hod-007', name: 'Riaan De Wet', department: 'Supply Chain', email: 'r.dewet@epsylon.cd' },
    { id: 'hod-008', name: 'Oleksandr Sadovyi', department: 'Medical', email: 'o.sadovyi@epsylon.cd' },
];

// ═══════════════════════════════════════════════════════════════════════
// VME EQUIPMENT (Generated based on mining operations)
// ═══════════════════════════════════════════════════════════════════════

export type VMEEquipment = {
    id: string;
    fleetNumber: string;
    type: string;
    brand: string;
    model: string;
    year: number;
    status: 'ACTIVE' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
    department: string;
    assignedDriver?: string;
    lastInspection?: string;
    nextInspection?: string;
    hoursUsed: number;
};

export const VME_EQUIPMENT: VMEEquipment[] = [
    // Dump Trucks
    { id: 'vme-001', fleetNumber: 'DT-001', type: 'Dump Truck', brand: 'Caterpillar', model: '777G', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-010', hoursUsed: 12500, lastInspection: '2025-12-15', nextInspection: '2026-03-15' },
    { id: 'vme-002', fleetNumber: 'DT-002', type: 'Dump Truck', brand: 'Caterpillar', model: '777G', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-011', hoursUsed: 11800, lastInspection: '2025-12-20', nextInspection: '2026-03-20' },
    { id: 'vme-003', fleetNumber: 'DT-003', type: 'Dump Truck', brand: 'Komatsu', model: 'HD785-7', year: 2020, status: 'MAINTENANCE', department: 'Mining', hoursUsed: 15200, lastInspection: '2025-11-01', nextInspection: '2026-02-01' },
    { id: 'vme-004', fleetNumber: 'DT-004', type: 'Dump Truck', brand: 'Komatsu', model: 'HD785-7', year: 2020, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-012', hoursUsed: 14800, lastInspection: '2025-12-10', nextInspection: '2026-03-10' },
    { id: 'vme-005', fleetNumber: 'DT-005', type: 'Dump Truck', brand: 'Caterpillar', model: '785D', year: 2022, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-013', hoursUsed: 8500, lastInspection: '2026-01-05', nextInspection: '2026-04-05' },

    // Excavators
    { id: 'vme-006', fleetNumber: 'EX-001', type: 'Excavator', brand: 'Caterpillar', model: '390F', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-014', hoursUsed: 9800, lastInspection: '2025-12-01', nextInspection: '2026-03-01' },
    { id: 'vme-007', fleetNumber: 'EX-002', type: 'Excavator', brand: 'Komatsu', model: 'PC800', year: 2020, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-015', hoursUsed: 12100, lastInspection: '2025-11-15', nextInspection: '2026-02-15' },
    { id: 'vme-008', fleetNumber: 'EX-003', type: 'Excavator', brand: 'Hitachi', model: 'EX1200-6', year: 2019, status: 'OUT_OF_SERVICE', department: 'Mining', hoursUsed: 18500, lastInspection: '2025-08-01' },

    // Loaders
    { id: 'vme-009', fleetNumber: 'LD-001', type: 'Wheel Loader', brand: 'Caterpillar', model: '992K', year: 2022, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-016', hoursUsed: 6200, lastInspection: '2026-01-10', nextInspection: '2026-04-10' },
    { id: 'vme-010', fleetNumber: 'LD-002', type: 'Wheel Loader', brand: 'Komatsu', model: 'WA600-6', year: 2021, status: 'ACTIVE', department: 'Process Plant', assignedDriver: 'emp-039', hoursUsed: 8900, lastInspection: '2025-12-05', nextInspection: '2026-03-05' },

    // Dozers
    { id: 'vme-011', fleetNumber: 'DZ-001', type: 'Dozer', brand: 'Caterpillar', model: 'D10T', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-017', hoursUsed: 7500, lastInspection: '2025-12-20', nextInspection: '2026-03-20' },
    { id: 'vme-012', fleetNumber: 'DZ-002', type: 'Dozer', brand: 'Komatsu', model: 'D375A-6', year: 2020, status: 'MAINTENANCE', department: 'Mining', hoursUsed: 10200, lastInspection: '2025-10-15' },

    // Graders
    { id: 'vme-013', fleetNumber: 'GR-001', type: 'Motor Grader', brand: 'Caterpillar', model: '16M3', year: 2022, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-018', hoursUsed: 4800, lastInspection: '2026-01-02', nextInspection: '2026-04-02' },
    { id: 'vme-014', fleetNumber: 'GR-002', type: 'Motor Grader', brand: 'John Deere', model: '872GP', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-019', hoursUsed: 6100, lastInspection: '2025-12-15', nextInspection: '2026-03-15' },

    // Water Trucks
    { id: 'vme-015', fleetNumber: 'WT-001', type: 'Water Truck', brand: 'Caterpillar', model: '773G', year: 2020, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-020', hoursUsed: 9200, lastInspection: '2025-11-20', nextInspection: '2026-02-20' },
    { id: 'vme-016', fleetNumber: 'WT-002', type: 'Water Truck', brand: 'Komatsu', model: 'HD605-7', year: 2021, status: 'ACTIVE', department: 'Mining', assignedDriver: 'emp-021', hoursUsed: 7800, lastInspection: '2025-12-25', nextInspection: '2026-03-25' },

    // Light Vehicles
    { id: 'vme-017', fleetNumber: 'LV-001', type: 'Light Vehicle', brand: 'Toyota', model: 'Land Cruiser', year: 2023, status: 'ACTIVE', department: 'Engineering', assignedDriver: 'emp-001', hoursUsed: 2500 },
    { id: 'vme-018', fleetNumber: 'LV-002', type: 'Light Vehicle', brand: 'Toyota', model: 'Hilux', year: 2022, status: 'ACTIVE', department: 'Supply Chain', assignedDriver: 'emp-044', hoursUsed: 3800 },
    { id: 'vme-019', fleetNumber: 'LV-003', type: 'Light Vehicle', brand: 'Toyota', model: 'Land Cruiser', year: 2022, status: 'ACTIVE', department: 'Human Ressources', assignedDriver: 'emp-005', hoursUsed: 4200 },
    { id: 'vme-020', fleetNumber: 'LV-004', type: 'Light Vehicle', brand: 'Nissan', model: 'Patrol', year: 2021, status: 'ACTIVE', department: 'Security', assignedDriver: 'con-013', hoursUsed: 5100 },

    // Forklifts
    { id: 'vme-021', fleetNumber: 'FK-001', type: 'Forklift', brand: 'Caterpillar', model: 'DP70N', year: 2021, status: 'ACTIVE', department: 'Supply Chain', hoursUsed: 4500, lastInspection: '2025-12-10', nextInspection: '2026-03-10' },
    { id: 'vme-022', fleetNumber: 'FK-002', type: 'Forklift', brand: 'Toyota', model: '8FD50', year: 2022, status: 'ACTIVE', department: 'Process Plant', hoursUsed: 3200, lastInspection: '2026-01-05', nextInspection: '2026-04-05' },

    // Cranes
    { id: 'vme-023', fleetNumber: 'CR-001', type: 'Mobile Crane', brand: 'Liebherr', model: 'LTM 1100', year: 2020, status: 'ACTIVE', department: 'Engineering', hoursUsed: 5800, lastInspection: '2025-11-25', nextInspection: '2026-02-25' },
    { id: 'vme-024', fleetNumber: 'CR-002', type: 'Mobile Crane', brand: 'Tadano', model: 'ATF 90G-4', year: 2021, status: 'MAINTENANCE', department: 'Engineering', hoursUsed: 4100, lastInspection: '2025-09-15' },

    // Service Vehicles
    { id: 'vme-025', fleetNumber: 'SV-001', type: 'Service Truck', brand: 'Mercedes', model: 'Actros', year: 2021, status: 'ACTIVE', department: 'Engineering', section: 'LV Workshop', hoursUsed: 6800 },
    { id: 'vme-026', fleetNumber: 'SV-002', type: 'Fuel Truck', brand: 'Volvo', model: 'FMX', year: 2020, status: 'ACTIVE', department: 'Supply Chain', hoursUsed: 8200 },
    { id: 'vme-027', fleetNumber: 'AMB-001', type: 'Ambulance', brand: 'Toyota', model: 'Land Cruiser Ambulance', year: 2022, status: 'ACTIVE', department: 'Medical', hoursUsed: 1800 },

    // Compactors
    { id: 'vme-028', fleetNumber: 'CP-001', type: 'Compactor', brand: 'Caterpillar', model: 'CS56B', year: 2021, status: 'ACTIVE', department: 'Mining', hoursUsed: 3500, lastInspection: '2025-12-28', nextInspection: '2026-03-28' },

    // Drills
    { id: 'vme-029', fleetNumber: 'DR-001', type: 'Drill Rig', brand: 'Atlas Copco', model: 'FlexiROC D65', year: 2021, status: 'ACTIVE', department: 'Mining', hoursUsed: 5600, lastInspection: '2025-12-12', nextInspection: '2026-03-12' },
    { id: 'vme-030', fleetNumber: 'DR-002', type: 'Drill Rig', brand: 'Sandvik', model: 'DR460i', year: 2022, status: 'ACTIVE', department: 'Mining', hoursUsed: 4200, lastInspection: '2026-01-08', nextInspection: '2026-04-08' },
];

// ═══════════════════════════════════════════════════════════════════════
// HSE INCIDENTS (Sample incidents for the past 6 months)
// ═══════════════════════════════════════════════════════════════════════

export type HSEIncident = {
    id: string;
    date: string;
    type: 'ACCIDENT' | 'NEAR_MISS' | 'HAZARD' | 'ENVIRONMENTAL';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    department: string;
    location: string;
    description: string;
    reportedBy: string;
    status: 'OPEN' | 'INVESTIGATING' | 'CLOSED';
    correctiveActions?: string;
    equipmentInvolved?: string;
};

export const HSE_INCIDENTS: HSEIncident[] = [
    { id: 'inc-001', date: '2026-01-15', type: 'NEAR_MISS', severity: 'MEDIUM', department: 'Mining', location: 'Pit 1 - South Face', description: 'Dump truck DT-003 brake failure while descending ramp', reportedBy: 'emp-010', status: 'INVESTIGATING', equipmentInvolved: 'vme-003' },
    { id: 'inc-002', date: '2026-01-12', type: 'HAZARD', severity: 'LOW', department: 'Process Plant', location: 'Crushing Area', description: 'Dust suppression system malfunction', reportedBy: 'emp-039', status: 'CLOSED', correctiveActions: 'Replaced faulty spray nozzles' },
    { id: 'inc-003', date: '2026-01-10', type: 'ACCIDENT', severity: 'HIGH', department: 'Engineering', location: 'LV Workshop', description: 'Minor burn injury during welding operation', reportedBy: 'con-017', status: 'CLOSED', correctiveActions: 'Refresher PPE training conducted' },
    { id: 'inc-004', date: '2026-01-08', type: 'ENVIRONMENTAL', severity: 'MEDIUM', department: 'Mining', location: 'Fuel Station', description: 'Small diesel spill during refueling (50L)', reportedBy: 'emp-020', status: 'CLOSED', correctiveActions: 'Spill contained and cleaned, additional drip trays installed' },
    { id: 'inc-005', date: '2026-01-05', type: 'NEAR_MISS', severity: 'HIGH', department: 'Mining', location: 'Haul Road Section B', description: 'Light vehicle near collision with dump truck', reportedBy: 'emp-005', status: 'CLOSED', correctiveActions: 'Radio communication protocol reinforced' },
    { id: 'inc-006', date: '2025-12-28', type: 'HAZARD', severity: 'MEDIUM', department: 'Supply Chain', location: 'Warehouse', description: 'Forklift load instability observed', reportedBy: 'emp-044', status: 'CLOSED', correctiveActions: 'Load securing procedure updated', equipmentInvolved: 'vme-021' },
    { id: 'inc-007', date: '2025-12-22', type: 'ACCIDENT', severity: 'LOW', department: 'Mining', location: 'Pit 2 - Access Ramp', description: 'Minor hand injury during manual handling', reportedBy: 'emp-015', status: 'CLOSED', correctiveActions: 'Glove inspection added to pre-shift' },
    { id: 'inc-008', date: '2025-12-18', type: 'NEAR_MISS', severity: 'MEDIUM', department: 'Security', location: 'Main Gate', description: 'Vehicle barrier malfunction', reportedBy: 'con-001', status: 'CLOSED', correctiveActions: 'Barrier mechanism repaired and tested' },
    { id: 'inc-009', date: '2025-12-15', type: 'ENVIRONMENTAL', severity: 'LOW', department: 'Environment and Community', location: 'Water Treatment Plant', description: 'Minor pH level deviation in discharge water', reportedBy: 'con-014', status: 'CLOSED', correctiveActions: 'Chemical dosing calibrated' },
    { id: 'inc-010', date: '2025-12-10', type: 'HAZARD', severity: 'CRITICAL', department: 'Mining', location: 'Pit 1 - East Wall', description: 'Rock fall potential identified', reportedBy: 'emp-035', status: 'OPEN', correctiveActions: 'Area barricaded, geotechnical assessment in progress' },
    { id: 'inc-011', date: '2025-12-05', type: 'ACCIDENT', severity: 'MEDIUM', department: 'Process Plant', location: 'Conveyor Belt C3', description: 'Slip and fall due to wet surface', reportedBy: 'emp-040', status: 'CLOSED', correctiveActions: 'Anti-slip mats installed, cleaning schedule updated' },
    { id: 'inc-012', date: '2025-11-28', type: 'NEAR_MISS', severity: 'HIGH', department: 'Engineering', location: 'Heavy Equipment Workshop', description: 'Crane load swing during lifting operation', reportedBy: 'emp-003', status: 'CLOSED', correctiveActions: 'Lift plan review mandatory', equipmentInvolved: 'vme-023' },
];

// ═══════════════════════════════════════════════════════════════════════
// SITE ZONES
// ═══════════════════════════════════════════════════════════════════════

export const SITE_ZONES = [
    { id: 'zone-001', code: 'PIT1', name: 'Pit 1 - Main', riskLevel: 'HIGH', incidentCount: 5, activeAlerts: 2 },
    { id: 'zone-002', code: 'PIT2', name: 'Pit 2 - North', riskLevel: 'MEDIUM', incidentCount: 2, activeAlerts: 0 },
    { id: 'zone-003', code: 'PROC', name: 'Processing Plant', riskLevel: 'MEDIUM', incidentCount: 3, activeAlerts: 1 },
    { id: 'zone-004', code: 'HAUL', name: 'Haul Roads', riskLevel: 'HIGH', incidentCount: 4, activeAlerts: 1 },
    { id: 'zone-005', code: 'FUEL', name: 'Fuel Station', riskLevel: 'CRITICAL', incidentCount: 2, activeAlerts: 1 },
    { id: 'zone-006', code: 'WORK', name: 'Workshops', riskLevel: 'MEDIUM', incidentCount: 2, activeAlerts: 0 },
    { id: 'zone-007', code: 'ADMIN', name: 'Admin Block', riskLevel: 'LOW', incidentCount: 0, activeAlerts: 0 },
    { id: 'zone-008', code: 'CAMP', name: 'Camp Area', riskLevel: 'LOW', incidentCount: 1, activeAlerts: 0 },
    { id: 'zone-009', code: 'WTP', name: 'Water Treatment', riskLevel: 'MEDIUM', incidentCount: 1, activeAlerts: 0 },
    { id: 'zone-010', code: 'WASTE', name: 'Waste Storage', riskLevel: 'HIGH', incidentCount: 1, activeAlerts: 1 },
];

// ═══════════════════════════════════════════════════════════════════════
// STATISTICS HELPERS
// ═══════════════════════════════════════════════════════════════════════

export const getStats = () => {
    const mumiEmployees = EMPLOYEES.filter(e => e.type === 'MUMI');
    const contractors = EMPLOYEES.filter(e => e.type === 'CONTRACTOR');

    const byDepartment = DEPARTMENTS.map(dept => ({
        department: dept.name,
        count: EMPLOYEES.filter(e => e.department === dept.name).length,
        head: dept.headOfDept,
    }));

    const byFunction = {
        managers: EMPLOYEES.filter(e => e.fonction === 'Manager').length,
        supervisors: EMPLOYEES.filter(e => e.fonction === 'Supervisor').length,
        employees: EMPLOYEES.filter(e => e.fonction === 'Employee').length,
    };

    return {
        totalEmployees: EMPLOYEES.length,
        mumiCount: mumiEmployees.length,
        contractorCount: contractors.length,
        genderSplit: {
            male: EMPLOYEES.filter(e => e.gender === 'Male').length,
            female: EMPLOYEES.filter(e => e.gender === 'Female').length,
        },
        byDepartment,
        byFunction,
        vmeTotal: VME_EQUIPMENT.length,
        vmeActive: VME_EQUIPMENT.filter(e => e.status === 'ACTIVE').length,
        vmeMaintenance: VME_EQUIPMENT.filter(e => e.status === 'MAINTENANCE').length,
        incidentsTotal: HSE_INCIDENTS.length,
        incidentsOpen: HSE_INCIDENTS.filter(i => i.status === 'OPEN').length,
    };
};

// Export default for easy importing
export default {
    COMPANY,
    CONTRACTORS,
    DEPARTMENTS,
    SECTIONS,
    EMPLOYEES,
    TRAINING_COURSES,
    HEADS_OF_DEPARTMENT,
    VME_EQUIPMENT,
    HSE_INCIDENTS,
    SITE_ZONES,
    getStats,
};
