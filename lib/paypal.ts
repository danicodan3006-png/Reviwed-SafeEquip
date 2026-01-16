// PayPal SDK Configuration
// Note: @paypal/checkout-server-sdk is deprecated but still functional
// For production, consider migrating to PayPal REST API v2 directly

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET || '';
const PAYPAL_MODE = process.env.PAYPAL_MODE || 'sandbox'; // 'sandbox' or 'live'

const PAYPAL_API_BASE = PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

interface PayPalAccessToken {
    access_token: string;
    token_type: string;
    expires_in: number;
}

/**
 * Get PayPal access token
 */
async function getPayPalAccessToken(): Promise<string> {
    const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64');

    const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
        throw new Error('Failed to get PayPal access token');
    }

    const data: PayPalAccessToken = await response.json();
    return data.access_token;
}

export interface CreatePayPalOrderParams {
    reference: string;
    companyName: string;
    amount: number; // in USD
    returnUrl: string;
    cancelUrl: string;
}

/**
 * Create a PayPal order
 */
export async function createPayPalOrder(params: CreatePayPalOrderParams) {
    try {
        const accessToken = await getPayPalAccessToken();

        const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                intent: 'CAPTURE',
                purchase_units: [
                    {
                        reference_id: params.reference,
                        description: `SafeEquip License - ${params.companyName}`,
                        amount: {
                            currency_code: 'USD',
                            value: params.amount.toFixed(2),
                        },
                        custom_id: params.reference,
                    },
                ],
                application_context: {
                    brand_name: 'SafeEquip',
                    landing_page: 'LOGIN',
                    user_action: 'PAY_NOW',
                    return_url: params.returnUrl,
                    cancel_url: params.cancelUrl,
                },
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'PayPal order creation failed');
        }

        const order = await response.json();

        // Find the approval URL
        const approvalUrl = order.links?.find((link: any) => link.rel === 'approve')?.href;

        return {
            success: true,
            orderId: order.id,
            approvalUrl,
        };
    } catch (error) {
        console.error('Error creating PayPal order:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'PayPal error',
        };
    }
}

/**
 * Capture a PayPal order after approval
 */
export async function capturePayPalOrder(orderId: string) {
    try {
        const accessToken = await getPayPalAccessToken();

        const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}/capture`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'PayPal capture failed');
        }

        const captureData = await response.json();

        return {
            success: true,
            captureId: captureData.id,
            status: captureData.status,
            reference: captureData.purchase_units?.[0]?.custom_id,
        };
    } catch (error) {
        console.error('Error capturing PayPal order:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'PayPal capture error',
        };
    }
}

/**
 * Get PayPal order details
 */
export async function getPayPalOrder(orderId: string) {
    try {
        const accessToken = await getPayPalAccessToken();

        const response = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${orderId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to get PayPal order');
        }

        const order = await response.json();
        return { success: true, order };
    } catch (error) {
        console.error('Error getting PayPal order:', error);
        return { success: false, error };
    }
}
