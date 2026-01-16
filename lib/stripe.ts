import Stripe from 'stripe';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
    apiVersion: '2024-12-18.acacia',
});

export interface CreateCheckoutSessionParams {
    reference: string;
    companyName: string;
    amount: number; // in USD
    customerEmail: string;
    successUrl: string;
    cancelUrl: string;
}

/**
 * Create a Stripe Checkout Session for SafeEquip payment
 */
export async function createStripeCheckoutSession(params: CreateCheckoutSessionParams) {
    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            mode: 'payment',
            customer_email: params.customerEmail,
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `SafeEquip License - ${params.companyName}`,
                            description: `Abonnement annuel SafeEquip - Réf: ${params.reference}`,
                            images: ['https://safeequip.io/logo.png'], // Optional logo
                        },
                        unit_amount: Math.round(params.amount * 100), // Convert to cents
                    },
                    quantity: 1,
                },
            ],
            metadata: {
                reference: params.reference,
                companyName: params.companyName,
            },
            success_url: params.successUrl,
            cancel_url: params.cancelUrl,
        });

        return {
            success: true,
            sessionId: session.id,
            url: session.url,
        };
    } catch (error) {
        console.error('Error creating Stripe session:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Stripe error',
        };
    }
}

/**
 * Verify a Stripe webhook signature
 */
export function verifyStripeWebhook(payload: string | Buffer, signature: string) {
    try {
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET || ''
        );
        return { success: true, event };
    } catch (error) {
        console.error('Stripe webhook verification failed:', error);
        return { success: false, error };
    }
}

/**
 * Retrieve a checkout session to get payment details
 */
export async function getStripeSession(sessionId: string) {
    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        return { success: true, session };
    } catch (error) {
        console.error('Error retrieving Stripe session:', error);
        return { success: false, error };
    }
}

export { stripe };
