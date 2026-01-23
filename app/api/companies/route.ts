import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/companies - Fetch all companies from database
export async function GET() {
    try {
        const companies = await prisma.company.findMany({
            include: {
                _count: {
                    select: { agents: true, trainers: true }
                },
                parentDepartment: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { name: 'asc' },
        });

        // Transform to TenantConfig-compatible format
        const tenants = companies.map(company => ({
            id: company.id,
            name: company.name,
            shortName: company.name.split(' ')[0].substring(0, 3).toUpperCase(),
            type: company.type === 'CONTRACTOR' ? 'CONTRACTOR' : 'INTERNAL',
            logo: '🏭',
            primaryColor: '#10b981',
            parentTenantId: company.parentDepartmentId || undefined,
            licenses: { admin: 2, manager: 5, instructeur: 10, dataClerk: 3 },
            agentCount: company._count.agents,
            settings: {
                language: 'FR',
                timezone: 'Africa/Lubumbashi',
                dateFormat: 'DD/MM/YYYY',
                currency: 'USD',
            },
            contact: {
                email: company.email || `contact@${company.name.toLowerCase().replace(/\s+/g, '')}.com`,
                phone: '',
            },
            subscription: {
                startDate: company.createdAt.toISOString().split('T')[0],
                status: 'ACTIVE' as const,
                deploymentPaid: true,
            },
        }));

        return NextResponse.json({ success: true, tenants });
    } catch (error) {
        console.error('Error fetching companies:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch companies' },
            { status: 500 }
        );
    }
}
