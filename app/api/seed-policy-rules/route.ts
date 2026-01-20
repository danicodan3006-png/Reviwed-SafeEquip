import { NextResponse } from 'next/server';
import { seedPolicyRulesForDanMining } from '@/lib/seed/seed-policy-rules';

export async function GET() {
    try {
        const result = await seedPolicyRulesForDanMining();
        return NextResponse.json(result);
    } catch (error) {
        console.error('❌ Policy Rules Seeding Error:', error);
        return NextResponse.json(
            { error: String(error), success: false },
            { status: 500 }
        );
    }
}
