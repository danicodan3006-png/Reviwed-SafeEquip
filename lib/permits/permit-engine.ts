/**
 * PERMIT TO WORK ENGINE
 * 
 * State machine for work permit approval workflow with:
 * - 4-level approval (DRAFT → TECHNICAL → MANAGER → AREA → ACTIVE)
 * - SIMOPS conflict detection
 * - Competency validation using training data
 */

import { getEmployeeTrainingStatus, getTrainedEmployees } from '../seed/training-data';

// =============================================================================
// TYPES
// =============================================================================

export type PermitStatus =
    | 'DRAFT'
    | 'TECHNICAL_REVIEW'
    | 'MANAGER_APPROVAL'
    | 'AREA_AUTHORIZATION'
    | 'ACTIVE'
    | 'SUSPENDED'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'CONFLICT';

export type WorkType =
    | 'HOT_WORK'
    | 'CONFINED_SPACE'
    | 'WORKING_AT_HEIGHT'
    | 'EXCAVATION'
    | 'LIFTING'
    | 'ELECTRICAL'
    | 'RADIOGRAPHY'
    | 'GENERAL';

export type RiskType =
    | 'FALL_FROM_HEIGHT'
    | 'ASPHYXIATION'
    | 'FIRE_EXPLOSION'
    | 'ELECTRICAL_SHOCK'
    | 'RADIATION'
    | 'CRUSHING'
    | 'TOXIC_GAS'
    | 'EXCAVATION_COLLAPSE';

export type ApprovalLevel =
    | 'TECHNICAL_ENDORSER'
    | 'DEPARTMENT_MANAGER'
    | 'AREA_CONTROLLER';

export interface TeamMember {
    employeeId: string;
    employeeName: string;
    role: 'LEAD' | 'WORKER' | 'OBSERVER';
    department: string;
    competencyStatus: 'VALID' | 'EXPIRED' | 'MISSING';
    requiredTrainings: string[];
    missingTrainings: string[];
    expiredTrainings: string[];
}

export interface Approval {
    level: ApprovalLevel;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    approverId?: string;
    approverName?: string;
    approvedAt?: string;
    comments?: string;
    signatureHash?: string;
}

export interface SIMOPSConflict {
    conflictingPermitId: string;
    conflictingPermitNumber: string;
    workType: WorkType;
    zone: string;
    timeOverlap: {
        start: string;
        end: string;
    };
    severity: 'MINOR' | 'MAJOR' | 'CRITICAL';
    reason: string;
}

export interface Permit {
    id: string;
    requestNumber: string;
    status: PermitStatus;

    // Requester
    requesterId: string;
    requesterName: string;
    departmentId: string;
    departmentName: string;

    // Work Details
    workDescription: string;
    workType: WorkType;
    risks: RiskType[];
    jsaCompleted: boolean;
    mitigationMeasures: string[];

    // Location & Time
    zoneId: string;
    zoneName: string;
    startDateTime: string;
    endDateTime: string;

    // Team
    teamMembers: TeamMember[];

    // Approvals
    approvals: Approval[];

    // SIMOPS
    simopsConflicts: SIMOPSConflict[];
    simopsCleared: boolean;

    // Metadata
    createdAt: string;
    updatedAt: string;
    auditTrailId?: string;
}

// =============================================================================
// RISK TO TRAINING MAPPING (CRITICAL FOR COMPETENCY VALIDATION)
// =============================================================================

export const RISK_TO_REQUIRED_TRAINING: Record<RiskType, string[]> = {
    FALL_FROM_HEIGHT: ['Working At Height', 'General Induction'],
    ASPHYXIATION: ['Confined Space Entry', 'General Induction'],
    FIRE_EXPLOSION: ['Hot Work', 'General Induction'],
    ELECTRICAL_SHOCK: ['Electrical Safety', 'Lockout Tagout', 'General Induction'],
    RADIATION: ['Radiation Safety', 'General Induction'],
    CRUSHING: ['Lifting Operations', 'General Induction'],
    TOXIC_GAS: ['Confined Space Entry', 'General Induction'],
    EXCAVATION_COLLAPSE: ['Excavation Safety', 'General Induction'],
};

export const WORK_TYPE_TO_RISKS: Record<WorkType, RiskType[]> = {
    HOT_WORK: ['FIRE_EXPLOSION'],
    CONFINED_SPACE: ['ASPHYXIATION', 'TOXIC_GAS'],
    WORKING_AT_HEIGHT: ['FALL_FROM_HEIGHT'],
    EXCAVATION: ['EXCAVATION_COLLAPSE', 'CRUSHING'],
    LIFTING: ['CRUSHING'],
    ELECTRICAL: ['ELECTRICAL_SHOCK', 'FIRE_EXPLOSION'],
    RADIOGRAPHY: ['RADIATION'],
    GENERAL: [],
};

// =============================================================================
// SIMOPS CONFLICT MATRIX
// =============================================================================

// Work types that conflict with each other
export const SIMOPS_CONFLICT_MATRIX: Record<WorkType, WorkType[]> = {
    RADIOGRAPHY: ['HOT_WORK', 'CONFINED_SPACE', 'WORKING_AT_HEIGHT', 'EXCAVATION', 'LIFTING', 'ELECTRICAL', 'GENERAL'], // Conflicts with ALL
    HOT_WORK: ['CONFINED_SPACE', 'RADIOGRAPHY'],
    CONFINED_SPACE: ['HOT_WORK', 'RADIOGRAPHY'],
    WORKING_AT_HEIGHT: ['LIFTING', 'RADIOGRAPHY'],
    EXCAVATION: ['LIFTING', 'RADIOGRAPHY'],
    LIFTING: ['WORKING_AT_HEIGHT', 'EXCAVATION', 'RADIOGRAPHY'],
    ELECTRICAL: ['HOT_WORK', 'RADIOGRAPHY'],
    GENERAL: ['RADIOGRAPHY'],
};

// =============================================================================
// PERMIT STORE (In-memory for demo, would be database in production)
// =============================================================================

const PERMITS: Permit[] = [];
let permitCounter = 0;

// =============================================================================
// STATE MACHINE TRANSITIONS
// =============================================================================

const VALID_TRANSITIONS: Record<PermitStatus, PermitStatus[]> = {
    DRAFT: ['TECHNICAL_REVIEW', 'CANCELLED'],
    TECHNICAL_REVIEW: ['MANAGER_APPROVAL', 'DRAFT'], // Reject returns to DRAFT
    MANAGER_APPROVAL: ['AREA_AUTHORIZATION', 'DRAFT'],
    AREA_AUTHORIZATION: ['ACTIVE', 'CONFLICT', 'DRAFT'],
    CONFLICT: ['AREA_AUTHORIZATION', 'CANCELLED'],
    ACTIVE: ['COMPLETED', 'SUSPENDED'],
    SUSPENDED: ['ACTIVE', 'CANCELLED'],
    COMPLETED: [],
    CANCELLED: [],
};

// =============================================================================
// PERMIT ENGINE FUNCTIONS
// =============================================================================

/**
 * Generate new permit number
 */
function generatePermitNumber(): string {
    const year = new Date().getFullYear();
    permitCounter++;
    return `PTW-${year}-${String(permitCounter).padStart(4, '0')}`;
}

/**
 * Get required trainings for a permit based on its risks
 */
export function getRequiredTrainingsForPermit(risks: RiskType[]): string[] {
    const trainings = new Set<string>();

    risks.forEach(risk => {
        const required = RISK_TO_REQUIRED_TRAINING[risk] || [];
        required.forEach(t => trainings.add(t));
    });

    return Array.from(trainings);
}

/**
 * Validate team member competency for permit risks
 */
export function validateTeamMemberCompetency(
    employeeName: string,
    risks: RiskType[]
): TeamMember & { validationResult: 'VALID' | 'BLOCKED' | 'WARNING' } {
    const requiredTrainings = getRequiredTrainingsForPermit(risks);
    const status = getEmployeeTrainingStatus(employeeName, requiredTrainings);

    const employees = getTrainedEmployees();
    const employee = employees.find(e => e.name.toLowerCase() === employeeName.toLowerCase());

    let competencyStatus: 'VALID' | 'EXPIRED' | 'MISSING' = 'VALID';
    let validationResult: 'VALID' | 'BLOCKED' | 'WARNING' = 'VALID';

    if (status.missing.length > 0) {
        competencyStatus = 'MISSING';
        validationResult = 'BLOCKED'; // Hard block
    } else if (status.expired.length > 0) {
        competencyStatus = 'EXPIRED';
        validationResult = 'WARNING'; // Allow with warning
    }

    return {
        employeeId: employee?.employeeId || 'UNKNOWN',
        employeeName: employeeName,
        role: 'WORKER',
        department: employee?.department || 'Unknown',
        competencyStatus,
        requiredTrainings,
        missingTrainings: status.missing,
        expiredTrainings: status.expired,
        validationResult,
    };
}

/**
 * Check for SIMOPS conflicts
 */
export function checkSIMOPSConflicts(
    zoneId: string,
    workType: WorkType,
    startDateTime: string,
    endDateTime: string,
    excludePermitId?: string
): SIMOPSConflict[] {
    const conflicts: SIMOPSConflict[] = [];
    const conflictingTypes = SIMOPS_CONFLICT_MATRIX[workType] || [];

    const start = new Date(startDateTime);
    const end = new Date(endDateTime);

    PERMITS.forEach(permit => {
        // Skip the permit being edited
        if (permit.id === excludePermitId) return;

        // Only check active/authorized permits in same zone
        if (permit.zoneId !== zoneId) return;
        if (!['ACTIVE', 'AREA_AUTHORIZATION'].includes(permit.status)) return;

        // Check if work types conflict
        if (!conflictingTypes.includes(permit.workType)) return;

        // Check time overlap
        const permitStart = new Date(permit.startDateTime);
        const permitEnd = new Date(permit.endDateTime);

        const hasOverlap = start < permitEnd && end > permitStart;

        if (hasOverlap) {
            // Determine severity
            let severity: 'MINOR' | 'MAJOR' | 'CRITICAL' = 'MINOR';
            if (workType === 'RADIOGRAPHY' || permit.workType === 'RADIOGRAPHY') {
                severity = 'CRITICAL';
            } else if (conflictingTypes.length > 2) {
                severity = 'MAJOR';
            }

            conflicts.push({
                conflictingPermitId: permit.id,
                conflictingPermitNumber: permit.requestNumber,
                workType: permit.workType,
                zone: permit.zoneName,
                timeOverlap: {
                    start: Math.max(start.getTime(), permitStart.getTime()).toString(),
                    end: Math.min(end.getTime(), permitEnd.getTime()).toString(),
                },
                severity,
                reason: `${workType} ne peut pas être exécuté simultanément avec ${permit.workType} dans la même zone`,
            });
        }
    });

    return conflicts;
}

/**
 * Create a new permit (DRAFT status)
 */
export function createPermit(params: {
    requesterId: string;
    requesterName: string;
    departmentId: string;
    departmentName: string;
    workDescription: string;
    workType: WorkType;
    risks: RiskType[];
    zoneId: string;
    zoneName: string;
    startDateTime: string;
    endDateTime: string;
}): Permit {
    const permit: Permit = {
        id: `PERMIT-${Date.now()}`,
        requestNumber: generatePermitNumber(),
        status: 'DRAFT',

        requesterId: params.requesterId,
        requesterName: params.requesterName,
        departmentId: params.departmentId,
        departmentName: params.departmentName,

        workDescription: params.workDescription,
        workType: params.workType,
        risks: params.risks,
        jsaCompleted: false,
        mitigationMeasures: [],

        zoneId: params.zoneId,
        zoneName: params.zoneName,
        startDateTime: params.startDateTime,
        endDateTime: params.endDateTime,

        teamMembers: [],

        approvals: [
            { level: 'TECHNICAL_ENDORSER', status: 'PENDING' },
            { level: 'DEPARTMENT_MANAGER', status: 'PENDING' },
            { level: 'AREA_CONTROLLER', status: 'PENDING' },
        ],

        simopsConflicts: [],
        simopsCleared: false,

        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    PERMITS.push(permit);
    console.log(`📋 PERMIT: Created ${permit.requestNumber} (DRAFT)`);

    return permit;
}

/**
 * Add team member to permit with competency validation
 */
export function addTeamMember(
    permitId: string,
    employeeName: string,
    role: 'LEAD' | 'WORKER' | 'OBSERVER' = 'WORKER'
): { success: boolean; member?: TeamMember; error?: string } {
    const permit = PERMITS.find(p => p.id === permitId);

    if (!permit) {
        return { success: false, error: 'Permit not found' };
    }

    if (permit.status !== 'DRAFT') {
        return { success: false, error: 'Can only add team members in DRAFT status' };
    }

    // Validate competency
    const validation = validateTeamMemberCompetency(employeeName, permit.risks);

    // HARD BLOCK if critical training missing
    if (validation.validationResult === 'BLOCKED') {
        return {
            success: false,
            error: `🚫 COMPÉTENCE CRITIQUE MANQUANTE: ${employeeName} ne possède pas la formation requise: ${validation.missingTrainings.join(', ')}`,
            member: validation,
        };
    }

    // Add member (with warning if expired)
    const member: TeamMember = {
        ...validation,
        role,
    };

    permit.teamMembers.push(member);
    permit.updatedAt = new Date().toISOString();

    if (validation.validationResult === 'WARNING') {
        console.warn(`⚠️ PERMIT: ${employeeName} added with expired training: ${validation.expiredTrainings.join(', ')}`);
    } else {
        console.log(`✅ PERMIT: ${employeeName} added to ${permit.requestNumber}`);
    }

    return { success: true, member };
}

/**
 * Transition permit to next status
 */
export function transitionPermit(
    permitId: string,
    newStatus: PermitStatus,
    approverId?: string,
    approverName?: string,
    comments?: string,
    signatureHash?: string
): { success: boolean; permit?: Permit; error?: string; conflicts?: SIMOPSConflict[] } {
    const permit = PERMITS.find(p => p.id === permitId);

    if (!permit) {
        return { success: false, error: 'Permit not found' };
    }

    // Validate transition
    const validNext = VALID_TRANSITIONS[permit.status];
    if (!validNext.includes(newStatus)) {
        return {
            success: false,
            error: `Invalid transition: ${permit.status} → ${newStatus}`
        };
    }

    // Special handling for AREA_AUTHORIZATION → ACTIVE (SIMOPS check)
    if (permit.status === 'AREA_AUTHORIZATION' && newStatus === 'ACTIVE') {
        const conflicts = checkSIMOPSConflicts(
            permit.zoneId,
            permit.workType,
            permit.startDateTime,
            permit.endDateTime,
            permit.id
        );

        if (conflicts.length > 0) {
            permit.simopsConflicts = conflicts;
            permit.status = 'CONFLICT';
            permit.updatedAt = new Date().toISOString();

            return {
                success: false,
                error: '⚠️ CONFLIT SIMOPS DÉTECTÉ',
                conflicts,
                permit,
            };
        }

        permit.simopsCleared = true;
    }

    // Update approval record if applicable
    const approvalLevelMap: Record<PermitStatus, ApprovalLevel | null> = {
        TECHNICAL_REVIEW: null,
        MANAGER_APPROVAL: 'TECHNICAL_ENDORSER',
        AREA_AUTHORIZATION: 'DEPARTMENT_MANAGER',
        ACTIVE: 'AREA_CONTROLLER',
        DRAFT: null,
        CONFLICT: null,
        SUSPENDED: null,
        COMPLETED: null,
        CANCELLED: null,
    };

    const approvalLevel = approvalLevelMap[newStatus];
    if (approvalLevel && approverId) {
        const approval = permit.approvals.find(a => a.level === approvalLevel);
        if (approval) {
            approval.status = 'APPROVED';
            approval.approverId = approverId;
            approval.approverName = approverName;
            approval.approvedAt = new Date().toISOString();
            approval.comments = comments;
            approval.signatureHash = signatureHash;
        }
    }

    // Update status
    const previousStatus = permit.status;
    permit.status = newStatus;
    permit.updatedAt = new Date().toISOString();

    console.log(`📋 PERMIT: ${permit.requestNumber} transitioned ${previousStatus} → ${newStatus}`);

    return { success: true, permit };
}

/**
 * Get all permits
 */
export function getAllPermits(): Permit[] {
    return [...PERMITS];
}

/**
 * Get permit by ID
 */
export function getPermitById(id: string): Permit | undefined {
    return PERMITS.find(p => p.id === id);
}

/**
 * Get permits by zone (for SIMOPS radar)
 */
export function getPermitsByZone(zoneId: string): Permit[] {
    return PERMITS.filter(p => p.zoneId === zoneId && ['ACTIVE', 'AREA_AUTHORIZATION'].includes(p.status));
}

/**
 * Get permits pending approval
 */
export function getPendingApprovals(approverLevel: ApprovalLevel): Permit[] {
    const statusForLevel: Record<ApprovalLevel, PermitStatus> = {
        TECHNICAL_ENDORSER: 'TECHNICAL_REVIEW',
        DEPARTMENT_MANAGER: 'MANAGER_APPROVAL',
        AREA_CONTROLLER: 'AREA_AUTHORIZATION',
    };

    return PERMITS.filter(p => p.status === statusForLevel[approverLevel]);
}

// =============================================================================
// DEMO DATA
// =============================================================================

export function initializeDemoPermits(): void {
    // Create some demo permits for testing
    const permit1 = createPermit({
        requesterId: 'EMP-52430',
        requesterName: 'Nkuembe Kalala Peters',
        departmentId: 'ENG',
        departmentName: 'Engineering',
        workDescription: 'Réparation soudure sur structure broyeur',
        workType: 'HOT_WORK',
        risks: ['FIRE_EXPLOSION'],
        zoneId: 'ZONE-CRUSHER',
        zoneName: 'Zone Broyeur Principal',
        startDateTime: '2026-01-17T08:00:00',
        endDateTime: '2026-01-17T16:00:00',
    });

    // Add team with competency validation
    addTeamMember(permit1.id, 'Matala Mike', 'LEAD');
    addTeamMember(permit1.id, 'Kamwamini Tshifula Mardochee', 'WORKER');

    // Transition to next stage
    transitionPermit(permit1.id, 'TECHNICAL_REVIEW');
    transitionPermit(permit1.id, 'MANAGER_APPROVAL', 'MGR-001', 'Aubrey Thiel');
}

export default {
    createPermit,
    addTeamMember,
    transitionPermit,
    validateTeamMemberCompetency,
    checkSIMOPSConflicts,
    getAllPermits,
    getPermitById,
    getPermitsByZone,
    getPendingApprovals,
    getRequiredTrainingsForPermit,
    initializeDemoPermits,
    RISK_TO_REQUIRED_TRAINING,
    WORK_TYPE_TO_RISKS,
    SIMOPS_CONFLICT_MATRIX,
};
