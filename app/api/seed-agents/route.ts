import { NextResponse } from 'next/server';
import { seedAgentsData } from '@/lib/seed/seed-agents';

export async function POST() {
    try {
        const result = await seedAgentsData();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to seed 500 Dan Mining agents + 300 Contractor agents',
        usage: 'fetch("/api/seed-agents", { method: "POST" })'
    });
}
