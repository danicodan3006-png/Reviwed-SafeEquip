"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED TEAMS - Create Sections, Teams, and Link Agents
// NEW: Contextual team names: {Phonetic}-{CompanyCode}-{DeptCode}-{Index}
// ═══════════════════════════════════════════════════════════════

const TEAM_PHONETICS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];

// Company code mapping (3 letters)
const COMPANY_CODES: Record<string, string> = {
    'Dan Mining Corporation': 'DMC',
    'Dan Mining': 'DMC',
    'NB Mining Services': 'NBM',
    'EPS Contractors': 'EPS',
    'SafeGuard Security': 'SGS',
    'TransCongo Logistics': 'TCL',
    'PowerGrid Africa': 'PGA',
    'LabTech Solutions': 'LTS',
    'CivilWorks DRC': 'CWD',
    'CleanMine Services': 'CMS',
    'HeavyLift Equipment': 'HLE',
    'MineSupport International': 'MSI',
};

// Department code mapping (2-3 letters)
const DEPT_CODES: Record<string, string> = {
    'COBALT PROCESS PLANT': 'CPP',
    'RGA PROCESS PLANT': 'RGA',
    'MINING OPERATIONS': 'MO',
    'MAINTENANCE': 'MNT',
    'HSE (Health Safety Environment)': 'HSE',
    'HSE': 'HSE',
    'LOGISTICS & TRANSPORT': 'LOG',
    'LABORATORY & QUALITY': 'LAB',
    'POWER & UTILITIES': 'PWR',
    'ENGINEERING': 'ENG',
    'ADMINISTRATION': 'ADM',
    'Operations': 'OPS',
    'HR & Training': 'HRT',
    'Finance': 'FIN',
};

function getCompanyCode(companyName: string): string {
    // Direct match
    if (COMPANY_CODES[companyName]) return COMPANY_CODES[companyName];

    // Partial match
    for (const [key, code] of Object.entries(COMPANY_CODES)) {
        if (companyName.includes(key) || key.includes(companyName)) {
            return code;
        }
    }

    // Generate from first 3 letters of first word
    return companyName.split(' ')[0].substring(0, 3).toUpperCase();
}

function getDeptCode(deptName: string): string {
    // Direct match
    if (DEPT_CODES[deptName]) return DEPT_CODES[deptName];

    // Partial match
    for (const [key, code] of Object.entries(DEPT_CODES)) {
        if (deptName.includes(key) || key.includes(deptName)) {
            return code;
        }
    }

    // Generate from first 2 letters
    return deptName.substring(0, 2).toUpperCase();
}

function generateTeamName(phonetic: string, companyName: string, deptName: string, index: number): string {
    const companyCode = getCompanyCode(companyName);
    const deptCode = getDeptCode(deptName);
    return `${phonetic}-${companyCode}-${deptCode}-${index}`;
}

export async function seedTeamsAndLinkAgents() {
    try {
        let sectionsCreated = 0;
        let teamsCreated = 0;
        let teamsRenamed = 0;
        let agentsLinked = 0;

        // Get Dan Mining company for default company code
        const danMining = await prisma.company.findFirst({
            where: { name: { contains: 'Dan Mining' } }
        });
        const defaultCompanyName = danMining?.name || 'Dan Mining Corporation';

        // 1. Get all Departments
        const departments = await prisma.department.findMany();
        if (departments.length === 0) {
            return { success: false, error: 'No departments found. Please seed entities first.' };
        }

        console.log(`\n📊 Processing ${departments.length} departments...`);

        // 2. For each Department, create a default Section and 5 Teams with contextual names
        for (const dept of departments) {
            // Check if Section exists for this department
            let section = await prisma.section.findFirst({
                where: { departmentId: dept.id }
            });

            if (!section) {
                section = await prisma.section.create({
                    data: {
                        name: `Section ${dept.name.split(' ')[0]}`,
                        departmentId: dept.id
                    }
                });
                sectionsCreated++;
                console.log(`  ✅ Section created: ${section.name}`);
            }

            // Create/Update 5 Teams per Section with contextual names
            for (let i = 0; i < TEAM_PHONETICS.length; i++) {
                const phonetic = TEAM_PHONETICS[i];
                const contextualName = generateTeamName(phonetic, defaultCompanyName, dept.name, i + 1);

                // Check if team with old name exists
                let team = await prisma.team.findFirst({
                    where: {
                        sectionId: section.id,
                        OR: [
                            { name: phonetic },
                            { name: { startsWith: phonetic + '-' } }
                        ]
                    }
                });

                if (!team) {
                    team = await prisma.team.create({
                        data: {
                            name: contextualName,
                            sectionId: section.id,
                            members: 0
                        }
                    });
                    teamsCreated++;
                    console.log(`    🆕 Team created: ${contextualName}`);
                } else if (team.name !== contextualName) {
                    // Rename existing team to contextual name
                    await prisma.team.update({
                        where: { id: team.id },
                        data: { name: contextualName }
                    });
                    teamsRenamed++;
                    console.log(`    🔄 Team renamed: ${team.name} → ${contextualName}`);
                }
            }

            console.log(`  ✅ ${dept.name}: 5 teams ready`);
        }

        // 3. Link all agents to Teams based on their department string
        const allAgents = await prisma.agent.findMany({
            where: { teamId: null },
            include: { company: true }
        });

        console.log(`\n📊 Linking ${allAgents.length} agents to teams...`);

        // Group agents by department string
        const agentsByDept: Record<string, typeof allAgents> = {};
        for (const agent of allAgents) {
            const deptKey = agent.department.split(' - ')[0];
            if (!agentsByDept[deptKey]) {
                agentsByDept[deptKey] = [];
            }
            agentsByDept[deptKey].push(agent);
        }

        // For each group, find matching Department and assign Teams
        for (const [deptName, agents] of Object.entries(agentsByDept)) {
            // Try to find matching Department
            let department = await prisma.department.findFirst({
                where: {
                    OR: [
                        { name: { contains: deptName } },
                        { name: deptName }
                    ]
                },
                include: { sections: { include: { teams: true } } }
            });

            // If department string is a contractor name, use their parent department
            if (!department) {
                const contractor = await prisma.company.findFirst({
                    where: { name: { contains: deptName } },
                    include: {
                        parentDepartment: {
                            include: { sections: { include: { teams: true } } }
                        }
                    }
                });
                department = contractor?.parentDepartment ?? null;
            }

            // Fallback: use first department if no match
            if (!department) {
                department = await prisma.department.findFirst({
                    include: { sections: { include: { teams: true } } }
                }) ?? null;
            }

            if (!department || department.sections.length === 0) {
                console.log(`  ⚠️ No department/section found for: ${deptName}`);
                continue;
            }

            const section = department.sections[0];
            const teams = section.teams;

            if (teams.length === 0) {
                console.log(`  ⚠️ No teams in section for: ${deptName}`);
                continue;
            }

            // Distribute agents across teams evenly
            for (let i = 0; i < agents.length; i++) {
                const teamIndex = i % teams.length;
                const team = teams[teamIndex];

                await prisma.agent.update({
                    where: { id: agents[i].id },
                    data: {
                        teamId: team.id,
                        department: department.name
                    }
                });
                agentsLinked++;
            }

            console.log(`  ✅ ${deptName}: ${agents.length} agents → ${department.name}`);
        }

        // 4. Update team member counts
        const allTeams = await prisma.team.findMany();
        for (const team of allTeams) {
            const memberCount = await prisma.agent.count({
                where: { teamId: team.id }
            });
            await prisma.team.update({
                where: { id: team.id },
                data: { members: memberCount }
            });
        }

        return {
            success: true,
            message: `Created ${sectionsCreated} sections, ${teamsCreated} teams (${teamsRenamed} renamed), linked ${agentsLinked} agents`,
            sectionsCreated,
            teamsCreated,
            teamsRenamed,
            agentsLinked
        };
    } catch (error) {
        console.error('❌ Seed teams error:', error);
        return { success: false, error: String(error) };
    }
}
