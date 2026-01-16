import { NextRequest, NextResponse } from 'next/server';
import { getStripeSession } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const sessionId = searchParams.get('session_id');
        const reference = searchParams.get('reference');

        if (!sessionId || !reference) {
            return NextResponse.redirect(new URL('/onboarding?error=missing_params', request.url));
        }

        // Verify the session
        const result = await getStripeSession(sessionId);

        if (!result.success || !result.session) {
            return NextResponse.redirect(new URL(`/onboarding/${reference}?payment=failed`, request.url));
        }

        const session = result.session;

        // Check if payment was successful
        if (session.payment_status === 'paid') {
            // Update prospect status
            await prisma.prospect.update({
                where: { reference },
                data: {
                    status: 'PAYMENT_SUBMITTED',
                    paymentSubmittedAt: new Date(),
                    paymentProofUrl: `stripe:${sessionId}`, // Store Stripe session ID as proof
                },
            });

            // Redirect to waiting page with success message
            return NextResponse.redirect(
                new URL(`/onboarding/${reference}?payment=success`, request.url)
            );
        } else {
            return NextResponse.redirect(
                new URL(`/onboarding/${reference}?payment=pending`, request.url)
            );
        }
    } catch (error) {
        console.error('Stripe success callback error:', error);
        return NextResponse.redirect(new URL('/onboarding?error=payment_error', request.url));
    }
}
