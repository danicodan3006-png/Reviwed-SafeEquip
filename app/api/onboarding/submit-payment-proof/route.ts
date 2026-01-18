import { NextRequest, NextResponse } from 'next/server';
import { uploadPaymentProof } from '@/lib/actions/onboarding';

export async function POST(request: NextRequest) {
    try {
        const { reference, proofUrl, fileName } = await request.json();

        if (!reference || !proofUrl) {
            return NextResponse.json(
                { success: false, error: 'Référence et preuve de paiement requises' },
                { status: 400 }
            );
        }

        const result = await uploadPaymentProof(reference, proofUrl);

        if (result.success) {
            return NextResponse.json({
                success: true,
                message: 'Preuve de paiement soumise avec succès',
                fileName
            });
        } else {
            return NextResponse.json(
                { success: false, error: result.error || 'Erreur lors de la soumission' },
                { status: 400 }
            );
        }
    } catch (error: any) {
        console.error('[submit-payment-proof] Error:', error);
        return NextResponse.json(
            { success: false, error: 'Erreur serveur' },
            { status: 500 }
        );
    }
}
