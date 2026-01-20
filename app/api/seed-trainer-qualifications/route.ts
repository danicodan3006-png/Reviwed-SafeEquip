import { NextResponse } from 'next/server';
import { seedTrainerQualifications } from '@/lib/seed/seed-trainer-qualifications';

export async function POST() {
    try {
        const result = await seedTrainerQualifications();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'POST to seed trainer qualifications based on trainer specializations'
    });
}
