import { NextResponse } from 'next/server';
import { seedJobRolesData } from '@/lib/seed/seed-jobroles';

export async function POST() {
    try {
        const result = await seedJobRolesData();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to seed 33 mining job roles and assign to agents',
        usage: 'Invoke-WebRequest -Uri http://localhost:3001/api/seed-jobroles -Method POST'
    });
}
