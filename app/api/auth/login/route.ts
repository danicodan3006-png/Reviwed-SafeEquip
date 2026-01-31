import { NextRequest, NextResponse } from 'next/server';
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
            return NextResponse.json({
                success: true,
                user: {
                    email: SUPER_ADMIN_EMAIL,
                    name: 'Zeus Master',
                    companyId: null, // Super Admin has no fixed company
                    companyName: 'Olympe HQ',
                    isSuperAdmin: true,
                    setupComplete: true, // Super Admin doesn't need setup
                },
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

            // Return user with CustomRole info
            return NextResponse.json({
                success: true,
                user: {
                    id: user.id,
                    email: user.email,
                    name: `${user.firstName} ${user.lastName}`,
                    companyId: user.companyId,
                    companyName: user.company.name,
                    customRole: user.customRole ? {
                        id: user.customRole.id,
                        title: user.customRole.title,
                        accessLevel: user.customRole.accessLevel,
                    } : null,
                    setupComplete: true, // Users with CustomRole have completed setup
                },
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

        // If not found, try to find by email only for debugging
        if (!prospect) {
            const prospectByEmail = await prisma.prospect.findFirst({
                where: { tempEmail: email },
                select: {
                    id: true,
                    reference: true,
                    status: true,
                    tempEmail: true,
                    tempPasswordHash: true,
                }
            });

            if (prospectByEmail) {
                console.log('[auth/login] Found prospect by email but not by full match:', {
                    reference: prospectByEmail.reference,
                    status: prospectByEmail.status,
                    storedPassword: prospectByEmail.tempPasswordHash?.substring(0, 3) + '...',
                    inputPassword: password?.substring(0, 3) + '...',
                    passwordMatch: prospectByEmail.tempPasswordHash === password,
                    statusIsActive: prospectByEmail.status === 'ACTIVE',
                });

                // If password matches but status is not ACTIVE or PAYMENT_CONFIRMED, inform user
                const allowedStatuses = ['ACTIVE', 'PAYMENT_CONFIRMED'];
                if (prospectByEmail.tempPasswordHash === password && !allowedStatuses.includes(prospectByEmail.status)) {
                    // Provide specific message based on status
                    let errorMessage = 'Votre compte n\'est pas encore activé.';
                    if (prospectByEmail.status === 'PAYMENT_SUBMITTED') {
                        errorMessage = 'Votre paiement est en cours de vérification. Vous recevrez un email dès que votre compte sera activé.';
                    } else if (prospectByEmail.status === 'PENDING_APPROVAL') {
                        errorMessage = 'Votre demande est en attente d\'approbation. Veuillez patienter.';
                    } else if (prospectByEmail.status === 'QUOTATION_APPROVED' || prospectByEmail.status === 'INVOICE_SENT') {
                        errorMessage = 'Veuillez d\'abord effectuer le paiement pour activer votre compte.';
                    }
                    return NextResponse.json(
                        { success: false, error: errorMessage },
                        { status: 401 }
                    );
                }
            } else {
                console.log('[auth/login] No prospect found with email:', email);
            }
        }

        if (prospect) {
            // Check if company setup is complete
            // Setup is complete if createdCompanyId exists and has configured data
            let setupComplete = false;
            if (prospect.createdCompanyId) {
                const company = await prisma.company.findUnique({
                    where: { id: prospect.createdCompanyId },
                    select: {
                        name: true,
                        setupCompletedAt: true
                    }
                });
                // Setup is complete if setupCompletedAt is set (set during setup wizard completion)
                setupComplete = !!company?.setupCompletedAt;
            }

            return NextResponse.json({
                success: true,
                user: {
                    email: prospect.tempEmail,
                    name: prospect.fullName,
                    companyId: prospect.createdCompanyId,
                    companyName: prospect.companyName,
                    prospectId: prospect.id,
                    reference: prospect.reference,
                    setupComplete: setupComplete,
                },
            });
        }

        // No matching prospect or user found
        return NextResponse.json(
            { success: false, error: 'Identifiants incorrects' },
            { status: 401 }
        );
    } catch (error: any) {
        console.error('[auth/login] Error:', error?.message || error);
        console.error('[auth/login] Stack:', error?.stack);
        return NextResponse.json(
            { success: false, error: `Erreur serveur: ${error?.message || 'Unknown'}` },
            { status: 500 }
        );
    }
}
