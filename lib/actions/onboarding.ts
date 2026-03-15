'use server';

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import {
    sendQuotationEmail,
    sendAdminNotification,
    sendInvoiceEmail,
    sendPaymentReceivedEmail,
    sendAccountActivatedEmail
} from '@/lib/email';

// Generate unique reference COT-YYYY-XXXXX
function generateReference(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    return `COT-${year}-${random}`;
}

// Generate temporary email and password
function generateTempCredentials(reference: string): { tempEmail: string; tempPassword: string } {
    const cleanRef = reference.replace('COT-', '').replace(/-/g, '');
    const tempEmail = `temp_${cleanRef.toLowerCase()}@safeequip.io`;
    const tempPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-2).toUpperCase();
    return { tempEmail, tempPassword };
}

// =============================================================================
// SUBMIT QUOTE REQUEST (from Landing Page)
// =============================================================================
export async function submitQuoteRequest(data: {
    fullName: string;
    companyName: string;
    email: string;
    phone?: string;
    position?: string;
    message?: string;
    admins: number;
    managers: number;
    instructors: number;
    dataclercs: number;
    agents: number;
    estimatedMonthly: number;
    estimatedAnnual: number;
    trainingFees: number;
    totalFirstYear: number;
}) {
    try {
        console.log('[submitQuoteRequest] Starting with data:', JSON.stringify(data, null, 2));

        const reference = generateReference();
        console.log('[submitQuoteRequest] Generated reference:', reference);

        const { tempEmail, tempPassword } = generateTempCredentials(reference);
        console.log('[submitQuoteRequest] Generated temp credentials');

        // Create prospect in database
        console.log('[submitQuoteRequest] Creating prospect in database...');
        const prospect = await prisma.prospect.create({
            data: {
                reference,
                fullName: data.fullName,
                companyName: data.companyName,
                email: data.email,
                phone: data.phone || null,
                position: data.position || null,
                message: data.message || null,
                admins: data.admins,
                managers: data.managers,
                instructors: data.instructors,
                dataclercs: data.dataclercs,
                agents: data.agents,
                estimatedMonthly: data.estimatedMonthly,
                estimatedAnnual: data.estimatedAnnual,
                trainingFees: data.trainingFees,
                deploymentFee: 10000,
                totalFirstYear: data.totalFirstYear,
                status: 'PENDING_APPROVAL',
                tempEmail,
                tempPasswordHash: tempPassword,
            },
        });
        console.log('[submitQuoteRequest] Prospect created:', prospect.id);

        // BUG 4 FIX: Re-enable emails — send quotation confirmation + admin notification
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        try {
            await sendQuotationEmail({
                to: data.email,
                fullName: data.fullName,
                companyName: data.companyName,
                reference,
                totalAmount: data.totalFirstYear,
                waitingPageUrl: `${baseUrl}/onboarding/${reference}`,
                tempEmail,
                tempPassword,
            });
            console.log('[submitQuoteRequest] ✅ Quotation email sent to:', data.email);
        } catch (emailErr) {
            // Non-fatal: log the error but don't fail the request
            console.warn('[submitQuoteRequest] ⚠️ Quotation email failed (non-fatal):', emailErr);
        }

        try {
            await sendAdminNotification({
                reference,
                fullName: data.fullName,
                companyName: data.companyName,
                email: data.email,
                phone: data.phone || 'Non renseigné',
                totalAmount: data.totalFirstYear,
                adminUrl: `${baseUrl}/watchtower/prospects`,
            });
            console.log('[submitQuoteRequest] ✅ Admin notification sent');
        } catch (emailErr) {
            console.warn('[submitQuoteRequest] ⚠️ Admin notification failed (non-fatal):', emailErr);
        }

        return {
            success: true,
            reference: prospect.reference,
            tempEmail,
            tempPassword,
            redirectUrl: `/onboarding/${prospect.reference}`,
        };
    } catch (error: any) {
        console.error('[submitQuoteRequest] ERROR:', error);
        console.error('[submitQuoteRequest] Error message:', error?.message);
        console.error('[submitQuoteRequest] Error stack:', error?.stack);
        return {
            success: false,
            error: `Erreur: ${error?.message || 'Erreur inconnue'}`,
        };
    }
}

// =============================================================================
// GET PROSPECT BY REFERENCE (for Waiting Page)
// =============================================================================
export async function getProspectByReference(reference: string) {
    try {
        const prospect = await prisma.prospect.findUnique({
            where: { reference },
            select: {
                id: true,
                reference: true,
                fullName: true,
                companyName: true,
                email: true,
                status: true,
                admins: true,
                managers: true,
                instructors: true,
                dataclercs: true,
                agents: true,
                estimatedAnnual: true,
                trainingFees: true,
                deploymentFee: true,
                totalFirstYear: true,
                quotationPdfUrl: true,
                invoicePdfUrl: true,
                paymentProofUrl: true,
                createdAt: true,
                approvedAt: true,
                invoiceSentAt: true,
                paymentSubmittedAt: true,
                paymentConfirmedAt: true,
                tempEmail: true,
                tempPasswordHash: true,
            },
        });

        if (!prospect) {
            return { success: false, error: 'Référence non trouvée' };
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error fetching prospect:', error);
        return { success: false, error: 'Erreur serveur' };
    }
}

// =============================================================================
// UPLOAD PAYMENT PROOF
// =============================================================================
export async function uploadPaymentProof(reference: string, proofUrl: string) {
    try {
        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                paymentProofUrl: proofUrl,
                paymentSubmittedAt: new Date(),
                status: 'PAYMENT_SUBMITTED',
            },
        });

        // Get prospect info for email
        const prospectData = await prisma.prospect.findUnique({
            where: { reference },
            select: { fullName: true, email: true }
        });

        // Send confirmation email to client
        if (prospectData) {
            try {
                await sendPaymentReceivedEmail({
                    to: prospectData.email,
                    fullName: prospectData.fullName,
                    reference,
                });
            } catch (emailErr) {
                console.warn('[uploadPaymentProof] Email failed (non-fatal):', emailErr);
            }
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error uploading payment proof:', error);
        return { success: false, error: 'Erreur lors du téléchargement' };
    }
}

// =============================================================================
// ADMIN ACTIONS (for Watchtower)
// =============================================================================

// Get all prospects for admin dashboard
export async function getProspects(filters?: { status?: string }) {
    try {
        const prospects = await prisma.prospect.findMany({
            where: filters?.status ? { status: filters.status } : undefined,
            orderBy: { createdAt: 'desc' },
        });
        return { success: true, prospects };
    } catch (error) {
        console.error('Error fetching prospects:', error);
        return { success: false, error: 'Erreur serveur', prospects: [] };
    }
}

// Approve quotation
export async function approveQuotation(reference: string, adminId: string) {
    try {
        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                status: 'QUOTATION_APPROVED',
                approvedAt: new Date(),
                approvedBy: adminId,
            },
        });

        // Get full prospect data for email
        const prospectData = await prisma.prospect.findUnique({
            where: { reference },
            select: { fullName: true, email: true, totalFirstYear: true }
        });

        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // Send invoice email to client
        if (prospectData) {
            try {
                await sendInvoiceEmail({
                    to: prospectData.email,
                    fullName: prospectData.fullName,
                    reference,
                    totalAmount: prospectData.totalFirstYear || 0,
                    invoiceUrl: '',
                    waitingPageUrl: `${baseUrl}/onboarding/${reference}`,
                });
            } catch (emailErr) {
                console.warn('[approveQuotation] Invoice email failed (non-fatal):', emailErr);
            }
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error approving quotation:', error);
        return { success: false, error: 'Erreur lors de l\'approbation' };
    }
}

// Send invoice — BUG 5 FIX: now actually sends email
export async function sendInvoice(reference: string, invoiceUrl: string) {
    try {
        const prospectData = await prisma.prospect.findUnique({
            where: { reference },
            select: { fullName: true, email: true, totalFirstYear: true }
        });

        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                invoicePdfUrl: invoiceUrl || null,
                invoiceSentAt: new Date(),
                status: 'INVOICE_SENT',
            },
        });

        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

        // BUG 5 FIX: Send invoice email to client
        if (prospectData) {
            try {
                await sendInvoiceEmail({
                    to: prospectData.email,
                    fullName: prospectData.fullName,
                    reference,
                    totalAmount: prospectData.totalFirstYear || 0,
                    invoiceUrl: invoiceUrl || '',
                    waitingPageUrl: `${baseUrl}/onboarding/${reference}`,
                });
            } catch (emailErr) {
                console.warn('[sendInvoice] Email failed (non-fatal):', emailErr);
            }
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error sending invoice:', error);
        return { success: false, error: 'Erreur lors de l\'envoi de la facture' };
    }
}

// Confirm payment and activate account — BUG 1 FIX: creates User record
export async function confirmPayment(reference: string, adminId: string) {
    try {
        // Update prospect status
        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                status: 'PAYMENT_CONFIRMED',
                paymentConfirmedAt: new Date(),
                confirmedBy: adminId,
            },
        });

        // Create company/tenant
        const company = await prisma.company.create({
            data: {
                name: prospect.companyName,
                type: 'INTERNAL',
                email: prospect.email,
                contactPerson: prospect.fullName,
                // setupCompletedAt is NULL - wizard not completed yet
            },
        });

        // BUG 1 FIX: Create actual User record with hashed password so bcrypt login works
        const tempPassword = prospect.tempPasswordHash || '';
        const hashedPassword = await bcrypt.hash(tempPassword, 12);

        const nameParts = prospect.fullName.trim().split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || nameParts[0];

        await prisma.user.create({
            data: {
                email: prospect.tempEmail || `admin@${prospect.companyName.toLowerCase().replace(/\s+/g, '')}.safeequip.io`,
                passwordHash: hashedPassword,
                firstName,
                lastName,
                companyId: company.id,
                isActive: true,
                isSuperAdmin: false,
                activatedAt: new Date(),
                prospectRef: reference,
                createdBy: adminId,
            },
        });

        // Update prospect with created company ID
        await prisma.prospect.update({
            where: { reference },
            data: {
                createdCompanyId: company.id,
                activatedAt: new Date(),
                status: 'ACTIVE',
            },
        });

        // Send account activation email with credentials
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        try {
            await sendAccountActivatedEmail({
                to: prospect.email,
                fullName: prospect.fullName,
                companyName: prospect.companyName,
                loginUrl: `${baseUrl}/login`,
                setupUrl: `${baseUrl}/setup`,
                tempEmail: prospect.tempEmail || '',
                tempPassword: tempPassword,
            });
        } catch (emailErr) {
            console.warn('[confirmPayment] Activation email failed (non-fatal):', emailErr);
        }

        return { success: true, prospect, companyId: company.id };
    } catch (error) {
        console.error('Error confirming payment:', error);
        return { success: false, error: 'Erreur lors de la confirmation' };
    }
}

// Reject prospect — BUG 6 FIX: sends rejection email
export async function rejectProspect(reference: string, reason?: string) {
    try {
        const prospectData = await prisma.prospect.findUnique({
            where: { reference },
            select: { fullName: true, email: true, companyName: true }
        });

        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                status: 'REJECTED',
            },
        });

        // BUG 6 FIX: Send rejection email
        if (prospectData) {
            try {
                // Use sendPaymentReceivedEmail signature adapted for rejection,
                // or send a generic email — actual rejection template in lib/email.ts
                const { Resend } = await import('resend');
                const resend = new Resend(process.env.RESEND_API_KEY);
                const fromEmail = process.env.FROM_EMAIL || 'SafeEquip <noreply@safeequip.io>';

                await resend.emails.send({
                    from: fromEmail,
                    to: prospectData.email,
                    subject: `Mise à jour sur votre demande SafeEquip — ${reference}`,
                    html: `
<!DOCTYPE html><html><body style="font-family:sans-serif;color:#1e293b;">
<div style="max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#ef4444;color:white;padding:24px;border-radius:12px 12px 0 0;text-align:center;">
    <h1 style="margin:0;font-size:22px;">🛡️ SafeEquip — Mise à jour dossier</h1>
  </div>
  <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;">
    <p>Bonjour <strong>${prospectData.fullName}</strong>,</p>
    <p>Après examen de votre demande de cotation (<strong>${reference}</strong>) pour <strong>${prospectData.companyName}</strong>, nous ne sommes malheureusement pas en mesure d'y donner suite pour le moment.</p>
    ${reason ? `<p><strong>Motif :</strong> ${reason}</p>` : ''}
    <p>Si vous souhaitez discuter de votre dossier ou soumettre une nouvelle demande, n'hésitez pas à nous contacter à <a href="mailto:support@safeequip.io">support@safeequip.io</a>.</p>
    <p>Cordialement,<br><strong>L'équipe SafeEquip</strong></p>
  </div>
</div>
</body></html>`,
                });
            } catch (emailErr) {
                console.warn('[rejectProspect] Rejection email failed (non-fatal):', emailErr);
            }
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error rejecting prospect:', error);
        return { success: false, error: 'Erreur lors du rejet' };
    }
}
