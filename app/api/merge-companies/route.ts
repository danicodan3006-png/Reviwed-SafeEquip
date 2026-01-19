import { NextResponse } from 'next/server';
import { mergeDanMiningDuplicates } from '@/lib/seed/merge-companies';

export async function POST() {
    try {
        const result = await mergeDanMiningDuplicates();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to merge duplicate Dan Mining companies',
        usage: 'Invoke-WebRequest -Uri http://localhost:3001/api/merge-companies -Method POST'
    });
}
