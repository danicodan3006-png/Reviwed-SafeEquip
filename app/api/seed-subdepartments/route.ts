import { NextResponse } from 'next/server';
import { seedContractorSubDepartments } from '@/lib/seed/seed-subdepartments';

export async function POST() {
    try {
        const result = await seedContractorSubDepartments();
        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST to seed contractor sub-departments (Admin, HSE, Operations)',
        usage: 'Invoke-WebRequest -Uri http://localhost:3001/api/seed-subdepartments -Method POST'
    });
}
