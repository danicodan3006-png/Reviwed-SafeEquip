/**
 * EPSYLON DATA HELPERS
 * Utility functions for accessing Epsylon seed data in pages
 */

import {
    COMPANY,
    EMPLOYEES,
    DEPARTMENTS,
    CONTRACTORS,
    VME_EQUIPMENT,
    HSE_INCIDENTS,
    SITE_ZONES,
    HEADS_OF_DEPARTMENT,
    TRAINING_COURSES,
    getStats,
    type Employee,
    type VMEEquipment,
    type HSEIncident,
} from './epsylon-data';

// Re-export types
export type { Employee, VMEEquipment, HSEIncident };

// ═══════════════════════════════════════════════════════════════════════
// EMPLOYEE LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Get all employees (MUMI + Contractors)
 */
export function getAllEmployees(): Employee[] {
    return EMPLOYEES;
}

/**
 * Get MUMI employees only
 */
export function getMumiEmployees(): Employee[] {
    return EMPLOYEES.filter(e => e.type === 'MUMI');
}

/**
 * Get contractors only
 */
export function getContractorEmployees(): Employee[] {
    return EMPLOYEES.filter(e => e.type === 'CONTRACTOR');
}

/**
 * Get employees by department
 */
export function getEmployeesByDepartment(department: string): Employee[] {
    return EMPLOYEES.filter(e => e.department === department);
}

/**
 * Get employee by ID
 */
export function getEmployeeById(id: string): Employee | undefined {
    return EMPLOYEES.find(e => e.id === id);
}

/**
 * Get employee by matricule
 */
export function getEmployeeByMatricule(matricule: string): Employee | undefined {
    return EMPLOYEES.find(e => e.matricule === matricule);
}

/**
 * Search employees by name
 */
export function searchEmployees(query: string): Employee[] {
    const lowerQuery = query.toLowerCase();
    return EMPLOYEES.filter(e =>
        e.name.toLowerCase().includes(lowerQuery) ||
        e.matricule.toLowerCase().includes(lowerQuery)
    );
}

// ═══════════════════════════════════════════════════════════════════════
// DEPARTMENT LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

export function getAllDepartments() {
    return DEPARTMENTS;
}

export function getDepartmentByCode(code: string) {
    return DEPARTMENTS.find(d => d.code === code);
}

export function getHeadsOfDepartment() {
    return HEADS_OF_DEPARTMENT;
}

// ═══════════════════════════════════════════════════════════════════════
// VME LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

export function getAllVME(): VMEEquipment[] {
    return VME_EQUIPMENT;
}

export function getActiveVME(): VMEEquipment[] {
    return VME_EQUIPMENT.filter(v => v.status === 'ACTIVE');
}

export function getVMEByDepartment(department: string): VMEEquipment[] {
    return VME_EQUIPMENT.filter(v => v.department === department);
}

export function getVMEById(id: string): VMEEquipment | undefined {
    return VME_EQUIPMENT.find(v => v.id === id);
}

export function getVMEByFleetNumber(fleetNumber: string): VMEEquipment | undefined {
    return VME_EQUIPMENT.find(v => v.fleetNumber === fleetNumber);
}

export function getVMEByType(type: string): VMEEquipment[] {
    return VME_EQUIPMENT.filter(v => v.type === type);
}

export function getVMERequiringInspection(): VMEEquipment[] {
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    return VME_EQUIPMENT.filter(v => {
        if (!v.nextInspection) return false;
        const inspectionDate = new Date(v.nextInspection);
        return inspectionDate <= thirtyDaysFromNow;
    });
}

// ═══════════════════════════════════════════════════════════════════════
// HSE INCIDENT LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

export function getAllIncidents(): HSEIncident[] {
    return HSE_INCIDENTS;
}

export function getOpenIncidents(): HSEIncident[] {
    return HSE_INCIDENTS.filter(i => i.status !== 'CLOSED');
}

export function getIncidentsByDepartment(department: string): HSEIncident[] {
    return HSE_INCIDENTS.filter(i => i.department === department);
}

export function getIncidentsBySeverity(severity: string): HSEIncident[] {
    return HSE_INCIDENTS.filter(i => i.severity === severity);
}

export function getRecentIncidents(days: number = 30): HSEIncident[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return HSE_INCIDENTS.filter(i => new Date(i.date) >= cutoff);
}

// ═══════════════════════════════════════════════════════════════════════
// SITE ZONE LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

export function getAllZones() {
    return SITE_ZONES;
}

export function getHighRiskZones() {
    return SITE_ZONES.filter(z => z.riskLevel === 'HIGH' || z.riskLevel === 'CRITICAL');
}

export function getZoneByCode(code: string) {
    return SITE_ZONES.find(z => z.code === code);
}

// ═══════════════════════════════════════════════════════════════════════
// TRAINING LOOKUPS
// ═══════════════════════════════════════════════════════════════════════

export function getAllTrainingCourses() {
    return TRAINING_COURSES;
}

// ═══════════════════════════════════════════════════════════════════════
// COMPANY & STATS
// ═══════════════════════════════════════════════════════════════════════

export function getCompanyInfo() {
    return COMPANY;
}

export function getContractorsList() {
    return CONTRACTORS;
}

export { getStats };

// ═══════════════════════════════════════════════════════════════════════
// DASHBOARD STATS FORMATTERS
// ═══════════════════════════════════════════════════════════════════════

export function getDashboardStats() {
    const stats = getStats();
    return {
        employees: {
            total: stats.totalEmployees,
            mumi: stats.mumiCount,
            contractors: stats.contractorCount,
            male: stats.genderSplit.male,
            female: stats.genderSplit.female,
        },
        vme: {
            total: stats.vmeTotal,
            active: stats.vmeActive,
            maintenance: stats.vmeMaintenance,
            outOfService: stats.vmeTotal - stats.vmeActive - stats.vmeMaintenance,
        },
        hse: {
            totalIncidents: stats.incidentsTotal,
            openIncidents: stats.incidentsOpen,
            closedIncidents: stats.incidentsTotal - stats.incidentsOpen,
        },
        departments: stats.byDepartment,
    };
}

export function getHSEStats() {
    const incidents = HSE_INCIDENTS;
    const thirtyDays = getRecentIncidents(30);

    return {
        total: incidents.length,
        open: incidents.filter(i => i.status === 'OPEN').length,
        investigating: incidents.filter(i => i.status === 'INVESTIGATING').length,
        closed: incidents.filter(i => i.status === 'CLOSED').length,
        last30Days: thirtyDays.length,
        bySeverity: {
            critical: incidents.filter(i => i.severity === 'CRITICAL').length,
            high: incidents.filter(i => i.severity === 'HIGH').length,
            medium: incidents.filter(i => i.severity === 'MEDIUM').length,
            low: incidents.filter(i => i.severity === 'LOW').length,
        },
        byType: {
            accident: incidents.filter(i => i.type === 'ACCIDENT').length,
            nearMiss: incidents.filter(i => i.type === 'NEAR_MISS').length,
            hazard: incidents.filter(i => i.type === 'HAZARD').length,
            environmental: incidents.filter(i => i.type === 'ENVIRONMENTAL').length,
        },
    };
}

export function getVMEStats() {
    const equipment = VME_EQUIPMENT;

    return {
        total: equipment.length,
        active: equipment.filter(v => v.status === 'ACTIVE').length,
        maintenance: equipment.filter(v => v.status === 'MAINTENANCE').length,
        outOfService: equipment.filter(v => v.status === 'OUT_OF_SERVICE').length,
        requireInspection: getVMERequiringInspection().length,
        byType: {
            dumpTruck: equipment.filter(v => v.type === 'Dump Truck').length,
            excavator: equipment.filter(v => v.type === 'Excavator').length,
            loader: equipment.filter(v => v.type === 'Wheel Loader').length,
            dozer: equipment.filter(v => v.type === 'Dozer').length,
            grader: equipment.filter(v => v.type === 'Motor Grader').length,
            lightVehicle: equipment.filter(v => v.type === 'Light Vehicle').length,
            other: equipment.filter(v => !['Dump Truck', 'Excavator', 'Wheel Loader', 'Dozer', 'Motor Grader', 'Light Vehicle'].includes(v.type)).length,
        },
    };
}
