import { NextResponse } from 'next/server';
import { seedResourcesForCompany, checkIfNeedsSeeding } from '@/lib/seed/seed-resources';

export async function POST(request: Request) {
    try {
        const { companyId } = await request.json();

        if (!companyId) {
            return NextResponse.json({ error: 'companyId is required' }, { status: 400 });
        }

        console.log('🌱 API: Seeding resources for company:', companyId);
        const result = await seedResourcesForCompany(companyId);

        return NextResponse.json(result);
    } catch (error) {
        console.error('❌ API Error seeding resources:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('companyId');

        if (!companyId) {
            return NextResponse.json({ error: 'companyId is required' }, { status: 400 });
        }

        const needsSeeding = await checkIfNeedsSeeding(companyId);
        return NextResponse.json({ needsSeeding });
    } catch (error) {
        console.error('❌ API Error checking seed status:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
