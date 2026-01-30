import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
    try {
        const { token, password } = await req.json();

        if (!token || !password) {
            return NextResponse.json(
                { error: 'Token et mot de passe requis' },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { error: 'Le mot de passe doit contenir au moins 8 caractères' },
                { status: 400 }
            );
        }

        // Vérifier le token
        const resetToken = await prisma.passwordResetToken.findUnique({
            where: { token },
        });

        if (!resetToken) {
            return NextResponse.json(
                { error: 'Lien invalide ou expiré' },
                { status: 400 }
            );
        }

        if (resetToken.used) {
            return NextResponse.json(
                { error: 'Ce lien a déjà été utilisé' },
                { status: 400 }
            );
        }

        if (new Date() > resetToken.expiresAt) {
            return NextResponse.json(
                { error: 'Ce lien a expiré' },
                { status: 400 }
            );
        }

        // Hash le nouveau mot de passe
        const passwordHash = await bcrypt.hash(password, 12);

        // Mettre à jour le mot de passe de l'utilisateur
        await prisma.user.update({
            where: { email: resetToken.email },
            data: { passwordHash },
        });

        // Marquer le token comme utilisé
        await prisma.passwordResetToken.update({
            where: { token },
            data: {
                used: true,
                usedAt: new Date(),
            },
        });

        console.log(`✅ Password reset successful for ${resetToken.email}`);

        return NextResponse.json({
            success: true,
            message: 'Mot de passe réinitialisé avec succès'
        });

    } catch (error) {
        console.error('❌ Reset password error:', error);
        return NextResponse.json(
            { error: 'Erreur serveur - Réessayez plus tard' },
            { status: 500 }
        );
    }
}
