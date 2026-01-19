"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// SEED CONTRACTOR SUB-DEPARTMENTS - Admin, HSE, Operations
// ═══════════════════════════════════════════════════════════════

const SUB_DEPARTMENTS = [
    { name: 'Administration', responsable: '' },
    { name: 'HSE', responsable: '' },
    { name: 'Operations', responsable: '' }
];

const LAST_NAMES = ['Kabila', 'Mwamba', 'Kalubi', 'Kasongo', 'Ilunga', 'Ngalula', 'Mukendi', 'Tshisekedi'];

export async function seedContractorSubDepartments() {
    try {
        // Get all contractor companies
        const contractors = await prisma.company.findMany({
            where: { type: 'CONTRACTOR' },
            include: { agents: true }
        });

        if (contractors.length === 0) {
            return { success: false, error: 'No contractors found. Please seed entities first.' };
        }

        let contractorsUpdated = 0;
        let agentsUpdated = 0;

        console.log(`\n📊 Processing ${contractors.length} contractors...`);

        for (const contractor of contractors) {
            // Create 3 sub-departments with random responsables
            const subDepts = SUB_DEPARTMENTS.map((sd, idx) => ({
                name: sd.name,
                responsable: `${['Jean', 'Pierre', 'Marie'][idx]} ${LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]}`
            }));

            // Update contractor with sub-departments
            await prisma.company.update({
                where: { id: contractor.id },
                data: { subDepartments: subDepts }
            });
            contractorsUpdated++;

            // Distribute agents across sub-departments
            const agents = contractor.agents;
            const agentsPerSubDept = Math.ceil(agents.length / 3);

            for (let i = 0; i < agents.length; i++) {
                const subDeptIndex = Math.floor(i / agentsPerSubDept);
                const subDeptName = subDepts[Math.min(subDeptIndex, 2)].name;

                // Update agent's department to include contractor + sub-dept
                const newDepartment = `${contractor.name} - ${subDeptName}`;

                await prisma.agent.update({
                    where: { id: agents[i].id },
                    data: { department: newDepartment }
                });
                agentsUpdated++;
            }

            console.log(`  ✅ ${contractor.name}: 3 sub-depts, ${agents.length} agents distributed`);
        }

        return {
            success: true,
            message: `Updated ${contractorsUpdated} contractors with sub-departments, assigned ${agentsUpdated} agents`,
            contractorsUpdated,
            agentsUpdated
        };
    } catch (error) {
        console.error('❌ Seed sub-departments error:', error);
        return { success: false, error: String(error) };
    }
}
