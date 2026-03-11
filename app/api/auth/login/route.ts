import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

// Super Admin credentials (Zeus - Olympe access)
const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
const SUPER_ADMIN_PASSWORD = 'zeus2026';

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'Email et mot de passe requis' },
                { status: 400 }
            );
        }

        // Check for Super Admin (Zeus) login FIRST
        if (email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && password === SUPER_ADMIN_PASSWORD) {
            const userData = {
                email: SUPER_ADMIN_EMAIL,
                name: 'Zeus Master',
                companyId: null, // Super Admin has no fixed company
                companyName: 'Olympe HQ',
                isSuperAdmin: true,
                setupComplete: true, // Super Admin doesn't need setup
            };

            // Set cookie for middleware
            const cookieStore = await cookies();
            cookieStore.set('safeequip_session', JSON.stringify(userData), {
                path: '/',
                maxAge: 30 * 24 * 60 * 60, // 30 days
                sameSite: 'lax',
            });

            return NextResponse.json({
                success: true,
                user: userData,
            });
        }

        // NEW: Check for User with CustomRole (new system) OR bcrypt password
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                customRole: true,
                company: true,
            },
        });

        if (user) {
            // Verify password with bcrypt
            const isValid = await bcrypt.compare(password, user.passwordHash);

            if (!isValid) {
                return NextResponse.json(
                    { success: false, error: 'Mot de passe incorrect' },
                    { status: 401 }
                );
            }

            // Check if user is active
            if (!user.isActive) {
                return NextResponse.json(
                    { success: false, error: 'Compte désactivé - Contactez votre administrateur' },
                    { status: 401 }
                );
            }

            const userData = {
                id: user.id,
                email: user.email,
                name: `${user.firstName} ${user.lastName}`,
                companyId: user.companyId,
                companyName: user.company?.name || 'Inconnu',
                customRole: user.customRole ? {
                    id: user.customRole.id,
                    title: user.customRole.title,
                    accessLevel: user.customRole.accessLevel,
                } : null,
                setupComplete: true, // Users with CustomRole have completed setup
            };

            // Set cookie for middleware
            const cookieStore = await cookies();
            cookieStore.set('safeequip_session', JSON.stringify(userData), {
                path: '/',
                maxAge: 30 * 24 * 60 * 60, // 30 days
                sameSite: 'lax',
            });

            // Return user with CustomRole info
            return NextResponse.json({
                success: true,
                user: userData,
            });
        }

        // LEGACY: Check for prospect with matching temp credentials
        // Accept ACTIVE or PAYMENT_CONFIRMED status (both mean account is activated)
        console.log('[auth/login] Searching for prospect with:', { email, password: password?.substring(0, 3) + '...' });

        const prospect = await prisma.prospect.findFirst({
            where: {
                tempEmail: email,
                tempPasswordHash: password,
                status: { in: ['ACTIVE', 'PAYMENT_CONFIRMED'] },
            },
        });

        if (prospect) {
            // Check if company setup is complete
            let setupComplete = false;
            if (prospect.createdCompanyId) {
                const company = await prisma.company.findUnique({
                    where: { id: prospect.createdCompanyId },
                    select: {
                        name: true,
                        setupCompletedAt: true
                    }
                });
                setupComplete = !!company?.setupCompletedAt;
            }

            const userData = {
                email: prospect.tempEmail,
                name: prospect.fullName,
                companyId: prospect.createdCompanyId,
                companyName: prospect.companyName,
                prospectId: prospect.id,
                reference: prospect.reference,
                setupComplete: setupComplete,
            };

            // Set cookie for middleware
            const cookieStore = await cookies();
            cookieStore.set('safeequip_session', JSON.stringify(userData), {
                path: '/',
                maxAge: 30 * 24 * 60 * 60, // 30 days
                sameSite: 'lax',
            });

            return NextResponse.json({
                success: true,
                user: userData,
            });
        }

        // No matching prospect or user found
        return NextResponse.json(
            { success: false, error: 'Identifiants incorrects' },
            { status: 401 }
        );
    } catch (error: any) {
        console.error('[auth/login] Error:', error?.message || error);
        return NextResponse.json(
            { success: false, error: `Erreur serveur: ${error?.message || 'Unknown'}` },
            { status: 500 }
        );
    }
}

