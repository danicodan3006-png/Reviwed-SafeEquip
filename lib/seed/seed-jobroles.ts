"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED JOB ROLES - 30 Mining Job Roles with Intelligent Agent Assignment
// NEW: Fallback logic ensures NO agent left without a JobRole
// ═══════════════════════════════════════════════════════════════

const JOB_ROLES = [
    // COBALT PROCESS PLANT
    { code: 'CPP-001', name: 'Opérateur Filtration', department: 'COBALT PROCESS PLANT', section: 'FILTRATION', level: 'TEAM', approval: 0 },
    { code: 'CPP-002', name: 'Opérateur Leaching', department: 'COBALT PROCESS PLANT', section: 'LEACHING', level: 'TEAM', approval: 0 },
    { code: 'CPP-003', name: 'Superviseur Process', department: 'COBALT PROCESS PLANT', section: 'SUPERVISION', level: 'DEPT', approval: 2 },

    // RGA PROCESS PLANT
    { code: 'RGA-001', name: 'Opérateur SX', department: 'RGA PROCESS PLANT', section: 'SOLVENT EXTRACTION', level: 'TEAM', approval: 0 },
    { code: 'RGA-002', name: 'Opérateur EW', department: 'RGA PROCESS PLANT', section: 'ELECTROWINNING', level: 'TEAM', approval: 0 },
    { code: 'RGA-003', name: 'Chef de Quart RGA', department: 'RGA PROCESS PLANT', section: 'SUPERVISION', level: 'DEPT', approval: 2 },

    // MINING OPERATIONS
    { code: 'MIN-001', name: 'Conducteur Camion 100T', department: 'MINING OPERATIONS', section: 'HAULAGE', level: 'TEAM', approval: 0 },
    { code: 'MIN-002', name: 'Conducteur Excavatrice', department: 'MINING OPERATIONS', section: 'EXCAVATION', level: 'TEAM', approval: 0 },
    { code: 'MIN-003', name: 'Conducteur Bulldozer', department: 'MINING OPERATIONS', section: 'EARTHMOVING', level: 'TEAM', approval: 0 },
    { code: 'MIN-004', name: 'Foreur Blasting', department: 'MINING OPERATIONS', section: 'DRILLING', level: 'TEAM', approval: 1 },
    { code: 'MIN-005', name: 'Superviseur Mine', department: 'MINING OPERATIONS', section: 'SUPERVISION', level: 'DEPT', approval: 3 },

    // MAINTENANCE
    { code: 'MNT-001', name: 'Électricien Industriel', department: 'MAINTENANCE', section: 'ELECTRICAL', level: 'TEAM', approval: 0 },
    { code: 'MNT-002', name: 'Mécanicien Engins', department: 'MAINTENANCE', section: 'MECHANICAL', level: 'TEAM', approval: 0 },
    { code: 'MNT-003', name: 'Soudeur Certifié', department: 'MAINTENANCE', section: 'WELDING', level: 'TEAM', approval: 0 },
    { code: 'MNT-004', name: 'Technicien Hydraulique', department: 'MAINTENANCE', section: 'HYDRAULICS', level: 'TEAM', approval: 0 },
    { code: 'MNT-005', name: 'Chef d\'Équipe Maintenance', department: 'MAINTENANCE', section: 'SUPERVISION', level: 'DEPT', approval: 2 },

    // HSE
    { code: 'HSE-001', name: 'Safety Officer', department: 'HSE (Health Safety Environment)', section: 'SAFETY', level: 'TEAM', approval: 2 },
    { code: 'HSE-002', name: 'Pompier Industriel', department: 'HSE (Health Safety Environment)', section: 'FIRE', level: 'TEAM', approval: 1 },
    { code: 'HSE-003', name: 'Officier Environnement', department: 'HSE (Health Safety Environment)', section: 'ENVIRONMENT', level: 'TEAM', approval: 2 },
    { code: 'HSE-004', name: 'Coordinateur HSE', department: 'HSE (Health Safety Environment)', section: 'COORDINATION', level: 'DEPT', approval: 4 },

    // LOGISTICS & TRANSPORT
    { code: 'LOG-001', name: 'Chauffeur Transport', department: 'LOGISTICS & TRANSPORT', section: 'TRANSPORT', level: 'TEAM', approval: 0 },
    { code: 'LOG-002', name: 'Magasinier', department: 'LOGISTICS & TRANSPORT', section: 'WAREHOUSE', level: 'TEAM', approval: 0 },
    { code: 'LOG-003', name: 'Superviseur Logistique', department: 'LOGISTICS & TRANSPORT', section: 'SUPERVISION', level: 'DEPT', approval: 2 },

    // LABORATORY & QUALITY
    { code: 'LAB-001', name: 'Technicien Laboratoire', department: 'LABORATORY & QUALITY', section: 'LAB', level: 'TEAM', approval: 0 },
    { code: 'LAB-002', name: 'Chimiste Analyste', department: 'LABORATORY & QUALITY', section: 'CHEMISTRY', level: 'TEAM', approval: 1 },
    { code: 'LAB-003', name: 'Responsable Qualité', department: 'LABORATORY & QUALITY', section: 'QUALITY', level: 'DEPT', approval: 3 },

    // POWER & UTILITIES
    { code: 'PWR-001', name: 'Électricien HT', department: 'POWER & UTILITIES', section: 'HIGH VOLTAGE', level: 'TEAM', approval: 1 },
    { code: 'PWR-002', name: 'Opérateur Station', department: 'POWER & UTILITIES', section: 'POWER STATION', level: 'TEAM', approval: 0 },

    // ENGINEERING
    { code: 'ENG-001', name: 'Ingénieur Projet', department: 'ENGINEERING', section: 'PROJECTS', level: 'COMPANY', approval: 3 },
    { code: 'ENG-002', name: 'Technicien CAO', department: 'ENGINEERING', section: 'DESIGN', level: 'TEAM', approval: 0 },

    // ADMINISTRATION
    { code: 'ADM-001', name: 'Assistant RH', department: 'ADMINISTRATION', section: 'HR', level: 'TEAM', approval: 1 },
    { code: 'ADM-002', name: 'Comptable', department: 'ADMINISTRATION', section: 'FINANCE', level: 'TEAM', approval: 2 },
    { code: 'ADM-003', name: 'Directeur Administratif', department: 'ADMINISTRATION', section: 'MANAGEMENT', level: 'EXECUTIVE', approval: 5 },

    // GENERIC - For fallback matching
    { code: 'GEN-001', name: 'Opérateur Général', department: 'OPERATIONS', section: 'GENERAL', level: 'TEAM', approval: 0 },
    { code: 'GEN-002', name: 'Technicien Général', department: 'TECHNICAL', section: 'GENERAL', level: 'TEAM', approval: 0 },
    { code: 'GEN-003', name: 'Agent Polyvalent', department: 'GENERAL', section: 'MULTI', level: 'TEAM', approval: 0 },
];

// Function name patterns → Role mapping
const FUNCTION_TO_ROLE_PATTERNS: Array<{ pattern: RegExp; roleCode: string; fallbackPrefix: string }> = [
    { pattern: /superviseur|chef|responsable|coordinateur|manager/i, roleCode: '', fallbackPrefix: 'SUPERVISION' },
    { pattern: /conducteur|chauffeur|driver/i, roleCode: 'MIN-001', fallbackPrefix: 'TRANSPORT' },
    { pattern: /électricien|electrician/i, roleCode: 'MNT-001', fallbackPrefix: 'ELECTRICAL' },
    { pattern: /mécanicien|mechanic/i, roleCode: 'MNT-002', fallbackPrefix: 'MECHANICAL' },
    { pattern: /soudeur|welder/i, roleCode: 'MNT-003', fallbackPrefix: 'WELDING' },
    { pattern: /technicien|technician/i, roleCode: 'GEN-002', fallbackPrefix: 'TECHNICAL' },
    { pattern: /opérateur|operator/i, roleCode: 'GEN-001', fallbackPrefix: 'OPERATIONS' },
    { pattern: /ingénieur|engineer/i, roleCode: 'ENG-001', fallbackPrefix: 'ENGINEERING' },
    { pattern: /chimiste|chemist|lab/i, roleCode: 'LAB-002', fallbackPrefix: 'LAB' },
    { pattern: /safety|hse|sécurité/i, roleCode: 'HSE-001', fallbackPrefix: 'SAFETY' },
    { pattern: /pompier|fire/i, roleCode: 'HSE-002', fallbackPrefix: 'FIRE' },
    { pattern: /magasinier|warehouse/i, roleCode: 'LOG-002', fallbackPrefix: 'WAREHOUSE' },
    { pattern: /comptable|finance|accounting/i, roleCode: 'ADM-002', fallbackPrefix: 'FINANCE' },
    { pattern: /rh|hr|human/i, roleCode: 'ADM-001', fallbackPrefix: 'HR' },
];

// Department name normalization keywords
const DEPT_KEYWORDS: Record<string, string[]> = {
    'COBALT PROCESS PLANT': ['cobalt', 'cpp', 'process plant'],
    'RGA PROCESS PLANT': ['rga', 'copper'],
    'MINING OPERATIONS': ['mining', 'mine', 'operations', 'extraction'],
    'MAINTENANCE': ['maintenance', 'repair', 'mnt'],
    'HSE (Health Safety Environment)': ['hse', 'safety', 'health', 'environment', 'sécurité'],
    'LOGISTICS & TRANSPORT': ['logistics', 'transport', 'log', 'warehouse', 'magasin'],
    'LABORATORY & QUALITY': ['lab', 'laboratory', 'quality', 'chimie', 'analyse'],
    'POWER & UTILITIES': ['power', 'electric', 'utility', 'energie'],
    'ENGINEERING': ['engineering', 'eng', 'projet', 'design'],
    'ADMINISTRATION': ['admin', 'administration', 'hr', 'finance', 'rh'],
};

function findBestDepartmentMatch(agentDepartment: string): string | null {
    const lowerDept = agentDepartment.toLowerCase();

    for (const [deptName, keywords] of Object.entries(DEPT_KEYWORDS)) {
        for (const keyword of keywords) {
            if (lowerDept.includes(keyword)) {
                return deptName;
            }
        }
    }
    return null;
}

export async function seedJobRolesData() {
    try {
        let rolesCreated = 0;
        let agentsAssigned = 0;
        let fallbackAssignments = 0;

        // Get Dan Mining company
        let danMining = await prisma.company.findFirst({
            where: { name: { contains: 'Dan Mining' } }
        });

        if (!danMining) {
            return { success: false, error: 'Dan Mining company not found. Please seed entities first.' };
        }

        // 1. Create all Job Roles
        console.log('\n📊 Creating Job Roles...');
        const createdRoles: Record<string, string> = {};

        for (const role of JOB_ROLES) {
            const existing = await prisma.jobRole.findFirst({
                where: { code: role.code, companyId: danMining.id }
            });

            if (!existing) {
                const created = await prisma.jobRole.create({
                    data: {
                        code: role.code,
                        name: role.name,
                        department: role.department,
                        section: role.section,
                        responsibilityLevel: role.level,
                        approvalLevel: role.approval,
                        company: { connect: { id: danMining.id } }
                    }
                });
                createdRoles[role.code] = created.id;
                rolesCreated++;
                console.log(`  ✅ ${role.code}: ${role.name}`);
            } else {
                createdRoles[role.code] = existing.id;
            }
        }

        // 2. Build comprehensive role lookup
        console.log('\n📊 Building role lookup tables...');
        const allRoles = await prisma.jobRole.findMany({
            where: { companyId: danMining.id }
        });

        // Group roles by department
        const rolesByDept: Record<string, typeof allRoles> = {};
        for (const role of allRoles) {
            if (!rolesByDept[role.department]) {
                rolesByDept[role.department] = [];
            }
            rolesByDept[role.department].push(role);
        }

        // Map role codes to role objects
        const roleByCode: Record<string, typeof allRoles[0]> = {};
        for (const role of allRoles) {
            roleByCode[role.code] = role;
        }

        // Get fallback generic role (last resort)
        const genericRole = allRoles.find(r => r.code === 'GEN-003') || allRoles[0];

        // 3. Assign agents to job roles with intelligent fallback
        console.log('\n📊 Assigning agents to job roles (with fallbacks)...');

        const agentsWithoutRole = await prisma.agent.findMany({
            where: { jobRoleId: null }
        });

        for (const agent of agentsWithoutRole) {
            let assignedRoleId: string | null = null;
            let usedFallback = false;

            // === LEVEL 1: Exact department match ===
            const exactDeptRoles = rolesByDept[agent.department];
            if (exactDeptRoles && exactDeptRoles.length > 0) {
                // Pick a role from this department (distribute randomly)
                const randomIndex = Math.floor(Math.random() * exactDeptRoles.length);
                assignedRoleId = exactDeptRoles[randomIndex].id;
            }

            // === LEVEL 2: Fuzzy department match ===
            if (!assignedRoleId) {
                const matchedDept = findBestDepartmentMatch(agent.department);
                if (matchedDept && rolesByDept[matchedDept]) {
                    const deptRoles = rolesByDept[matchedDept];
                    const randomIndex = Math.floor(Math.random() * deptRoles.length);
                    assignedRoleId = deptRoles[randomIndex].id;
                    usedFallback = true;
                }
            }

            // === LEVEL 3: Function pattern matching ===
            if (!assignedRoleId) {
                for (const { pattern, roleCode } of FUNCTION_TO_ROLE_PATTERNS) {
                    if (pattern.test(agent.function)) {
                        if (roleCode && roleByCode[roleCode]) {
                            assignedRoleId = roleByCode[roleCode].id;
                        } else {
                            // Find a supervisor role in any department for supervisor patterns
                            const supervisorRole = allRoles.find(r =>
                                r.responsibilityLevel === 'DEPT' ||
                                r.responsibilityLevel === 'COMPANY'
                            );
                            if (supervisorRole) {
                                assignedRoleId = supervisorRole.id;
                            }
                        }
                        usedFallback = true;
                        break;
                    }
                }
            }

            // === LEVEL 4: Ultimate fallback - generic role ===
            if (!assignedRoleId) {
                assignedRoleId = genericRole.id;
                usedFallback = true;
            }

            // Apply the assignment
            await prisma.agent.update({
                where: { id: agent.id },
                data: { jobRoleId: assignedRoleId }
            });
            agentsAssigned++;
            if (usedFallback) fallbackAssignments++;
        }

        console.log(`  ✅ ${agentsAssigned} agents assigned (${fallbackAssignments} via fallback)`);

        return {
            success: true,
            message: `Created ${rolesCreated} job roles, assigned ${agentsAssigned} agents (${fallbackAssignments} via fallback)`,
            rolesCreated,
            agentsAssigned,
            fallbackAssignments,
            totalRoles: JOB_ROLES.length
        };
    } catch (error) {
        console.error('❌ Seed job roles error:', error);
        return { success: false, error: String(error) };
    }
}
