import { NextResponse } from 'next/server';
import { seedTrainersData } from '@/lib/seed/seed-trainers';

export async function POST() {
    try {
        const result = await seedTrainersData();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'POST to seed internal trainers (from agents) + 10 external trainers'
    });
}
