import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { sendEmail, getPasswordResetEmailTemplate } from '@/lib/email';

export async function POST(req: NextRequest) {
    try {
        const { email } = await req.json();

        if (!email) {
            return NextResponse.json(
                { error: 'Email requis' },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() },
        });

        // Ne pas révéler si l'email existe (sécurité)
        // Toujours retourner success même si user n'existe pas
        if (!user) {
            return NextResponse.json({
                success: true,
                message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
            });
        }

        // Générer token sécurisé
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); //  24h

        // Créer le token en DB
        await prisma.passwordResetToken.create({
            data: {
                email: user.email,
                token,
                expiresAt,
                ipAddress: req.headers.get('x-forwarded-for') || req.ip || 'unknown',
            },
        });

        // Construire URL de réinitialisation
        const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`;

        // Envoyer email
        await sendEmail({
            to: user.email,
            subject: 'Réinitialisation de votre mot de passe SafeEquip',
            html: getPasswordResetEmailTemplate(resetUrl, user.firstName),
        });

        console.log(`📧 Password reset email sent to ${user.email}`);

        return NextResponse.json({
            success: true,
            message: 'Si cet email existe, vous recevrez un lien de réinitialisation'
        });

    } catch (error) {
        console.error('❌ Forgot password error:', error);
        return NextResponse.json(
            { error: 'Erreur serveur - Réessayez plus tard' },
            { status: 500 }
        );
    }
}
