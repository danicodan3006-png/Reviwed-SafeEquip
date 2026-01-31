import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

/**
 * POST /api/create-admin-user
 * Créer un user admin pour tester le système d'autorisation
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password, firstName, lastName, companyName } = body;

        // Find company
        const company = await prisma.company.findFirst({
            where: {
                name: {
                    contains: companyName || 'Dan Mining',
                    mode: 'insensitive',
                },
            },
        });

        if (!company) {
            return NextResponse.json(
                { success: false, error: 'Company not found' },
                { status: 404 }
            );
        }

        // Find LEVEL_1A role for this company
        let adminRole = await prisma.customRole.findFirst({
            where: {
                companyId: company.id,
                accessLevel: 'LEVEL_1A',
            },
        });

        // If no role exists, create it
        if (!adminRole) {
            adminRole = await prisma.customRole.create({
                data: {
                    companyId: company.id,
                    title: 'Directeur Général',
                    description: 'Admin avec accès complet',
                    accessLevel: 'LEVEL_1A',
                    isDefault: true,
                },
            });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { success: false, error: 'User already exists' },
                { status: 409 }
            );
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                passwordHash,
                firstName,
                lastName,
                companyId: company.id,
                customRoleId: adminRole.id,
                isActive: true,
                emailVerified: new Date(),
            },
            include: {
                customRole: true,
                company: true,
            },
        });

        return NextResponse.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                company: user.company.name,
                role: user.customRole?.title,
                accessLevel: user.customRole?.accessLevel,
            },
            credentials: {
                email,
                password, // TEMP: pour tests seulement
            },
        });
    } catch (error) {
        console.error('Error creating admin user:', error);
        return NextResponse.json(
            { success: false, error: String(error) },
            { status: 500 }
        );
    }
}
