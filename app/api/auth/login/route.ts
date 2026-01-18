import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'Email et mot de passe requis' },
                { status: 400 }
            );
        }

        // Check for prospect with matching temp credentials
        const prospect = await prisma.prospect.findFirst({
            where: {
                tempEmail: email,
                tempPasswordHash: password,
                status: 'ACTIVE',
            },
        });

        if (prospect) {
            return NextResponse.json({
                success: true,
                user: {
                    email: prospect.tempEmail,
                    name: prospect.fullName,
                    companyId: prospect.createdCompanyId,
                    companyName: prospect.companyName,
                    prospectId: prospect.id,
                    reference: prospect.reference,
                },
            });
        }

        // No matching prospect found
        return NextResponse.json(
            { success: false, error: 'Identifiants incorrects' },
            { status: 401 }
        );
    } catch (error: any) {
        console.error('[auth/login] Error:', error?.message || error);
        console.error('[auth/login] Stack:', error?.stack);
        return NextResponse.json(
            { success: false, error: `Erreur serveur: ${error?.message || 'Unknown'}` },
            { status: 500 }
        );
    }
}
