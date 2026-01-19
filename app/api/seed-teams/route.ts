import { NextResponse } from 'next/server';
import { seedTeamsAndLinkAgents } from '@/lib/seed/seed-teams';

export async function POST() {
    try {
        const result = await seedTeamsAndLinkAgents();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to create Sections, Teams, and link all agents',
        usage: 'Invoke-WebRequest -Uri http://localhost:3000/api/seed-teams -Method POST'
    });
}
