import { NextResponse } from 'next/server';
import { seedAgentHierarchy } from '@/lib/seed/seed-hierarchy';

export async function POST() {
    try {
        const result = await seedAgentHierarchy();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to link agents to departments and create manager hierarchy',
        usage: 'Invoke-WebRequest -Uri http://localhost:3001/api/seed-hierarchy -Method POST'
    });
}
