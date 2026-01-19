import { NextResponse } from 'next/server';
import { seedTrainingCatalogue } from '@/lib/seed/seed-catalogue';

export async function POST() {
    try {
        const result = await seedTrainingCatalogue();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'POST to seed 174 training modules (Onboarding:10, HSE:10, VME:70, Tech:60, IT:12, Dev:12)'
    });
}
