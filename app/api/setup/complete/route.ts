import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { companyId, companyInfo, departments, zones, hseObjectives } = await request.json();

        if (!companyId) {
            return NextResponse.json(
                { success: false, error: 'Company ID requis' },
                { status: 400 }
            );
        }

        // Update company with setup completion
        await prisma.company.update({
            where: { id: companyId },
            data: {
                name: companyInfo?.legalName || undefined,
                setupCompletedAt: new Date(),
            },
        });

        // TODO: Create departments and zones if needed
        // For now, just mark setup as complete

        return NextResponse.json({
            success: true,
            message: 'Configuration terminée avec succès',
            setupCompletedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('[setup/complete] Error:', error?.message || error);
        return NextResponse.json(
            { success: false, error: `Erreur serveur: ${error?.message || 'Unknown'}` },
            { status: 500 }
        );
    }
}
