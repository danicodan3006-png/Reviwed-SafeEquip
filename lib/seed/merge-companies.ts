"use server";

import prisma from '@/lib/prisma';

// ═══════════════════════════════════════════════════════════════
// MERGE DAN MINING DUPLICATES - Keep only one parent company
// ═══════════════════════════════════════════════════════════════

export async function mergeDanMiningDuplicates() {
    try {
        // Find all Dan Mining companies
        const danMiningCompanies = await prisma.company.findMany({
            where: {
                OR: [
                    { name: { contains: 'Dan Mining' } },
                    { name: { contains: 'DAN MINING' } },
                    { name: { contains: 'dan mining' } }
                ]
            },
            include: {
                _count: { select: { agents: true, jobRoles: true, trainers: true } }
            }
        });

        console.log(`\n📊 Found ${danMiningCompanies.length} Dan Mining companies:`);
        for (const c of danMiningCompanies) {
            console.log(`  - ${c.id}: "${c.name}" (${c._count.agents} agents, ${c._count.jobRoles} roles)`);
        }

        if (danMiningCompanies.length <= 1) {
            return { success: true, message: 'No duplicates found, only one Dan Mining company exists', companies: danMiningCompanies.length };
        }

        // Keep the one with most agents as primary
        const sortedByAgents = danMiningCompanies.sort((a, b) => b._count.agents - a._count.agents);
        const primaryCompany = sortedByAgents[0];
        const duplicates = sortedByAgents.slice(1);

        console.log(`\n✅ Keeping primary: "${primaryCompany.name}" (${primaryCompany._count.agents} agents)`);
        console.log(`🔗 Merging ${duplicates.length} duplicates...`);

        let agentsMoved = 0;
        let rolesMoved = 0;
        let trainersMoved = 0;

        for (const duplicate of duplicates) {
            // Move all agents to primary
            const agentsResult = await prisma.agent.updateMany({
                where: { companyId: duplicate.id },
                data: { companyId: primaryCompany.id }
            });
            agentsMoved += agentsResult.count;

            // Move all job roles to primary
            const rolesResult = await prisma.jobRole.updateMany({
                where: { companyId: duplicate.id },
                data: { companyId: primaryCompany.id }
            });
            rolesMoved += rolesResult.count;

            // Move all trainers to primary
            const trainersResult = await prisma.trainer.updateMany({
                where: { companyId: duplicate.id },
                data: { companyId: primaryCompany.id }
            });
            trainersMoved += trainersResult.count;

            // Delete the duplicate company
            await prisma.company.delete({
                where: { id: duplicate.id }
            });

            console.log(`  ❌ Deleted: "${duplicate.name}"`);
        }

        // Update primary company name to standard
        await prisma.company.update({
            where: { id: primaryCompany.id },
            data: { name: 'Dan Mining Corporation', type: 'INTERNAL' }
        });

        return {
            success: true,
            message: `Merged ${duplicates.length} duplicates into "Dan Mining Corporation"`,
            primaryCompanyId: primaryCompany.id,
            duplicatesRemoved: duplicates.length,
            agentsMoved,
            rolesMoved,
            trainersMoved
        };
    } catch (error) {
        console.error('❌ Merge error:', error);
        return { success: false, error: String(error) };
    }
}
