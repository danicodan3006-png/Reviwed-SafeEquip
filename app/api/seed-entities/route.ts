import { NextResponse } from 'next/server';
import { seedEntitiesData } from '@/lib/seed/seed-entities';

export async function POST() {
    try {
        const result = await seedEntitiesData();

        if (result.success) {
            return NextResponse.json(result, { status: 200 });
        } else {
            return NextResponse.json(result, { status: 500 });
        }
    } catch (error) {
        return NextResponse.json({
            success: false,
            error: String(error)
        }, { status: 500 });
    }
}

export async function GET() {
    return POST();
}
