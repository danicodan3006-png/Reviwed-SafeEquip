import { NextResponse } from 'next/server';
import { seedTrainingSessionsForDanMining } from '@/lib/seed/seed-training-sessions';

export async function GET() {
    try {
        const result = await seedTrainingSessionsForDanMining();
        return NextResponse.json(result);
    } catch (error) {
        console.error('❌ Training Sessions Seeding Error:', error);
        return NextResponse.json(
            { error: String(error), success: false },
            { status: 500 }
        );
    }
}
