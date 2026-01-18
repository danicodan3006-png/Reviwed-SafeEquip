'use server';

import prisma from '@/lib/prisma';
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

        // NOTE: Emails désactivés - gérer manuellement depuis Watchtower > Gestion Prospects
        // Les emails (quotation + admin notification) peuvent être envoyés depuis l'interface admin
        console.log('[submitQuoteRequest] ✅ Prospect saved. Skipping emails (manual mode).');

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
            await sendPaymentReceivedEmail({
                to: prospectData.email,
                fullName: prospectData.fullName,
                reference,
            });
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
            await sendInvoiceEmail({
                to: prospectData.email,
                fullName: prospectData.fullName,
                reference,
                totalAmount: prospectData.totalFirstYear || 0,
                invoiceUrl: '', // Will be filled when PDF generation is implemented
                waitingPageUrl: `${baseUrl}/onboarding/${reference}`,
            });
        }

        return { success: true, prospect };
    } catch (error) {
        console.error('Error approving quotation:', error);
        return { success: false, error: 'Erreur lors de l\'approbation' };
    }
}

// Send invoice
export async function sendInvoice(reference: string, invoiceUrl: string) {
    try {
        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                invoicePdfUrl: invoiceUrl,
                invoiceSentAt: new Date(),
                status: 'INVOICE_SENT',
            },
        });

        // TODO: Send invoice email to client

        return { success: true, prospect };
    } catch (error) {
        console.error('Error sending invoice:', error);
        return { success: false, error: 'Erreur lors de l\'envoi de la facture' };
    }
}

// Confirm payment and activate account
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
        await sendAccountActivatedEmail({
            to: prospect.email,
            fullName: prospect.fullName,
            companyName: prospect.companyName,
            loginUrl: `${baseUrl}/login`,
            setupUrl: `${baseUrl}/setup`,
            tempEmail: prospect.tempEmail || '',
            tempPassword: prospect.tempPasswordHash || '',
        });

        return { success: true, prospect, companyId: company.id };
    } catch (error) {
        console.error('Error confirming payment:', error);
        return { success: false, error: 'Erreur lors de la confirmation' };
    }
}

// Reject prospect
export async function rejectProspect(reference: string, reason?: string) {
    try {
        const prospect = await prisma.prospect.update({
            where: { reference },
            data: {
                status: 'REJECTED',
            },
        });

        // TODO: Send rejection email with reason

        return { success: true, prospect };
    } catch (error) {
        console.error('Error rejecting prospect:', error);
        return { success: false, error: 'Erreur lors du rejet' };
    }
}
