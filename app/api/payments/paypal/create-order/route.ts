import { NextRequest, NextResponse } from 'next/server';
import { createPayPalOrder } from '@/lib/paypal';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { reference } = body;

        if (!reference) {
            return NextResponse.json({ error: 'Reference required' }, { status: 400 });
        }

        // Get prospect data
        const prospect = await prisma.prospect.findUnique({
            where: { reference },
        });

        if (!prospect) {
            return NextResponse.json({ error: 'Prospect not found' }, { status: 404 });
        }

        if (!prospect.totalFirstYear) {
            return NextResponse.json({ error: 'No amount to pay' }, { status: 400 });
        }

        // Get base URL
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // Create PayPal order
        const result = await createPayPalOrder({
            reference: prospect.reference,
            companyName: prospect.companyName,
            amount: prospect.totalFirstYear,
            returnUrl: `${baseUrl}/api/payments/paypal/success?reference=${reference}`,
            cancelUrl: `${baseUrl}/onboarding/${reference}?payment=cancelled`,
        });

        if (!result.success) {
            return NextResponse.json({ error: result.error }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            orderId: result.orderId,
            approvalUrl: result.approvalUrl,
        });
    } catch (error) {
        console.error('PayPal order error:', error);
        return NextResponse.json(
            { error: 'Failed to create PayPal order' },
            { status: 500 }
        );
    }
}
