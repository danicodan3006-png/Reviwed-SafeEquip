// API Route to delete a company (for testing purposes)
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function DELETE(request: NextRequest) {
    try {
        const { companyId } = await request.json();

        if (!companyId) {
            return NextResponse.json(
                { success: false, error: 'Company ID required' },
                { status: 400 }
            );
        }

        // Check if company exists
        const company = await prisma.company.findUnique({
            where: { id: companyId },
            include: {
                agents: { select: { id: true } },
                sessions: { select: { id: true } },
                trainers: { select: { id: true } },
                incidents: { select: { id: true } },
            },
        });

        if (!company) {
            return NextResponse.json(
                { success: false, error: 'Company not found' },
                { status: 404 }
            );
        }

        console.log(`🗑️ Deleting company: ${company.name} (ID: ${companyId})`);

        // Delete in order (dependencies first)

        // 1. Delete training results first (if related to agents)
        // 2. Delete agents
        if (company.agents.length > 0) {
            await prisma.agent.deleteMany({ where: { companyId } });
            console.log(`   ✓ ${company.agents.length} agents deleted`);
        }

        // 3. Delete trainers
        if (company.trainers.length > 0) {
            await prisma.trainer.deleteMany({ where: { companyId } });
            console.log(`   ✓ ${company.trainers.length} trainers deleted`);
        }

        // 4. Delete training sessions
        if (company.sessions.length > 0) {
            await prisma.trainingSession.deleteMany({ where: { companyId } });
            console.log(`   ✓ ${company.sessions.length} sessions deleted`);
        }

        // 5. Delete incidents
        if (company.incidents.length > 0) {
            await prisma.incident.deleteMany({ where: { companyId } });
            console.log(`   ✓ ${company.incidents.length} incidents deleted`);
        }

        // 6. Delete capacity config
        await prisma.tenantCapacityConfig.deleteMany({ where: { companyId } });

        // 7. Delete job roles
        await prisma.jobRole.deleteMany({ where: { companyId } });

        // 8. Delete VME equipment
        await prisma.vMEEquipment.deleteMany({ where: { companyId } });

        // 9. Delete checklist submissions
        await prisma.checklistSubmission.deleteMany({ where: { companyId } });

        // 10. Delete related prospect (if any)
        await prisma.prospect.deleteMany({ where: { createdCompanyId: companyId } });

        // 11. Finally delete the company
        await prisma.company.delete({ where: { id: companyId } });

        console.log(`✅ Company "${company.name}" completely deleted`);

        return NextResponse.json({
            success: true,
            message: `Company "${company.name}" deleted successfully`,
            deletedCounts: {
                agents: company.agents.length,
                trainers: company.trainers.length,
                sessions: company.sessions.length,
                incidents: company.incidents.length,
            },
        });

    } catch (error) {
        console.error('❌ Error deleting company:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to delete company' },
            { status: 500 }
        );
    }
}
