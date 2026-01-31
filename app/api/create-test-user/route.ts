import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

async function createTestUser() {
    const password = 'SafeEquip2026!';
    const hashedPassword = await bcrypt.hash(password, 12);

    // Get first company
    const company = await prisma.company.findFirst();

    if (!company) {
        throw new Error('No company found');
    }

    // Get first agent (optional)
    const agent = await prisma.agent.findFirst();

    // Check if user already exists
    const existing = await prisma.user.findUnique({
        where: { email: 'supervisor@safeequip.com' },
    });

    if (existing) {
        return {
            success: true,
            message: 'User already exists',
            credentials: {
                email: 'supervisor@safeequip.com',
                password: password,
            },
        };
    }

    // Create SUPERVISOR user
    const user = await prisma.user.create({
        data: {
            email: 'supervisor@safeequip.com',
            passwordHash: hashedPassword,
            firstName: 'Pierre',
            lastName: 'Superviseur',
            phone: '+243 900 000 005',
            companyId: company.id,
            agentId: agent?.id || null,
            isActive: true,
            emailVerified: new Date(),
        },
    });

    // Assign SUPERVISOR role
    await prisma.userRole.create({
        data: {
            userId: user.id,
            role: 'SUPERVISOR',
            isActive: true,
            assignedBy: 'API_TEMP',
        },
    });

    return {
        success: true,
        message: 'User created successfully',
        credentials: {
            email: 'supervisor@safeequip.com',
            password: password,
        },
        user: {
            id: user.id,
            name: `${user.firstName} ${user.lastName}`,
        },
    };
}

// TEMPORARY API ROUTE - Delete after creating test user
export async function POST(req: NextRequest) {
    try {
        const result = await createTestUser();
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || 'Failed to create user' },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const result = await createTestUser();
        return NextResponse.json(result);
    } catch (error: any) {
        return NextResponse.json(
            { error: error.message || 'Failed to create user' },
            { status: 500 }
        );
    }
}
