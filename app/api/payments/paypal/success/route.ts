import { NextRequest, NextResponse } from 'next/server';
import { capturePayPalOrder } from '@/lib/paypal';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const token = searchParams.get('token'); // PayPal order ID
        const reference = searchParams.get('reference');

        if (!token || !reference) {
            return NextResponse.redirect(new URL('/onboarding?error=missing_params', request.url));
        }

        // Capture the PayPal order
        const result = await capturePayPalOrder(token);

        if (!result.success) {
            return NextResponse.redirect(
                new URL(`/onboarding/${reference}?payment=failed`, request.url)
            );
        }

        // Check if capture was successful
        if (result.status === 'COMPLETED') {
            // Update prospect status
            await prisma.prospect.update({
                where: { reference },
                data: {
                    status: 'PAYMENT_SUBMITTED',
                    paymentSubmittedAt: new Date(),
                    paymentProofUrl: `paypal:${token}`, // Store PayPal order ID as proof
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
        console.error('PayPal success callback error:', error);
        return NextResponse.redirect(new URL('/onboarding?error=payment_error', request.url));
    }
}
