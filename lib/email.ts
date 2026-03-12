import { Resend } from 'resend';

// Initialize Resend client
const resend = new Resend(process.env.RESEND_API_KEY);

// Default sender
const FROM_EMAIL = process.env.FROM_EMAIL || 'SafeEquip <noreply@safeequip.io>';

// Email template types
export type EmailType =
  | 'QUOTATION_SENT'
  | 'ADMIN_NOTIFICATION'
  | 'INVOICE_SENT'
  | 'PAYMENT_RECEIVED'
  | 'ACCOUNT_ACTIVATED';

// =============================================================================
// EMAIL TEMPLATES
// =============================================================================

const templates = {
  QUOTATION_SENT: (data: {
    fullName: string;
    companyName: string;
    reference: string;
    totalAmount: number;
    waitingPageUrl: string;
    tempEmail: string;
    tempPassword: string;
  }) => ({
    subject: `Votre Cotation SafeEquip - ${data.reference}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #2563eb, #4f46e5); color: white; padding: 30px; border-radius: 16px 16px 0 0; text-align: center; }
    .header h1 { margin: 0; font-size: 24px; }
    .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
    .highlight-box { background: white; border: 2px solid #2563eb; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .credentials { background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0; }
    .cta-button { display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 16px 16px; font-size: 12px; }
    .amount { font-size: 28px; font-weight: bold; color: #2563eb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🛡️ SafeEquip Mining Solutions</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9;">Votre Cotation est Prête</p>
    </div>
    
    <div class="content">
      <p>Bonjour <strong>${data.fullName}</strong>,</p>
      
      <p>Merci pour votre intérêt pour SafeEquip! Voici les détails de votre demande de cotation pour <strong>${data.companyName}</strong>.</p>
      
      <div class="highlight-box">
        <p style="margin: 0 0 10px 0; color: #64748b; font-size: 14px;">Référence</p>
        <p style="margin: 0; font-size: 20px; font-weight: bold;">${data.reference}</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 15px 0;">
        <p style="margin: 0 0 10px 0; color: #64748b; font-size: 14px;">Montant Estimé (1ère année)</p>
        <p class="amount">$${data.totalAmount.toLocaleString()}</p>
      </div>
      
      <div class="credentials">
        <p style="margin: 0 0 10px 0; font-weight: bold;">🔐 Vos Identifiants Temporaires</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> ${data.tempEmail}</p>
        <p style="margin: 5px 0;"><strong>Mot de passe:</strong> ${data.tempPassword}</p>
        <p style="margin: 10px 0 0 0; font-size: 12px; color: #92400e;">Ces identifiants vous permettent de suivre l'avancement de votre demande.</p>
      </div>
      
      <p style="text-align: center;">
        <a href="${data.waitingPageUrl}" class="cta-button">📋 Suivre Ma Demande</a>
      </p>
      
      <p><strong>Prochaines étapes:</strong></p>
      <ol>
        <li>Notre équipe analyse votre demande (24-48h)</li>
        <li>Vous recevrez la facture pro-forma par email</li>
        <li>Effectuez le paiement via la méthode de votre choix</li>
        <li>Votre compte sera activé sous 24h après confirmation</li>
      </ol>
      
      <p>Des questions? Répondez directement à cet email ou contactez-nous au <strong>+243 XXX XXX XXX</strong>.</p>
      
      <p>Cordialement,<br><strong>L'équipe SafeEquip</strong></p>
    </div>
    
    <div class="footer">
      <p>SafeEquip Mining Solutions<br>
      Formation • HSE • Conformité<br>
      © 2026 Tous droits réservés</p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  ADMIN_NOTIFICATION: (data: {
    fullName: string;
    companyName: string;
    reference: string;
    email: string;
    phone: string;
    totalAmount: number;
    adminUrl: string;
  }) => ({
    subject: `🔔 Nouvelle Demande: ${data.companyName} - ${data.reference}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #0f172a; color: white; padding: 20px; border-radius: 12px 12px 0 0; }
    .content { background: #f8fafc; padding: 25px; border: 1px solid #e2e8f0; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
    .info-item { background: white; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
    .label { font-size: 12px; color: #64748b; text-transform: uppercase; }
    .value { font-weight: bold; color: #1e293b; margin-top: 5px; }
    .cta-button { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; }
    .amount { font-size: 24px; color: #16a34a; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0;">🛡️ SafeEquip Watchtower</h2>
      <p style="margin: 5px 0 0 0; opacity: 0.7;">Nouvelle Demande de Cotation</p>
    </div>
    
    <div class="content">
      <h3 style="margin-top: 0;">Nouveau Prospect</h3>
      
      <div class="info-grid">
        <div class="info-item">
          <div class="label">Entreprise</div>
          <div class="value">${data.companyName}</div>
        </div>
        <div class="info-item">
          <div class="label">Contact</div>
          <div class="value">${data.fullName}</div>
        </div>
        <div class="info-item">
          <div class="label">Email</div>
          <div class="value">${data.email}</div>
        </div>
        <div class="info-item">
          <div class="label">Téléphone</div>
          <div class="value">${data.phone || 'Non renseigné'}</div>
        </div>
        <div class="info-item">
          <div class="label">Référence</div>
          <div class="value">${data.reference}</div>
        </div>
        <div class="info-item">
          <div class="label">Montant Estimé</div>
          <div class="value amount">$${data.totalAmount.toLocaleString()}</div>
        </div>
      </div>
      
      <p style="text-align: center;">
        <a href="${data.adminUrl}" class="cta-button">👁️ Voir dans Watchtower</a>
      </p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  INVOICE_SENT: (data: {
    fullName: string;
    reference: string;
    totalAmount: number;
    invoiceUrl: string;
    waitingPageUrl: string;
  }) => ({
    subject: `Facture Pro-forma SafeEquip - ${data.reference}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #2563eb, #4f46e5); color: white; padding: 30px; border-radius: 16px 16px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
    .invoice-box { background: white; border: 2px solid #16a34a; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center; }
    .cta-button { display: inline-block; background: #16a34a; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: bold; margin: 10px 5px; }
    .secondary-button { display: inline-block; background: #64748b; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: bold; margin: 10px 5px; }
    .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 16px 16px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🛡️ SafeEquip</h1>
      <p style="margin: 10px 0 0 0;">Votre cotation a été approuvée!</p>
    </div>
    
    <div class="content">
      <p>Bonjour <strong>${data.fullName}</strong>,</p>
      
      <p>Excellente nouvelle! Votre demande de cotation a été approuvée. Vous trouverez ci-joint votre facture pro-forma.</p>
      
      <div class="invoice-box">
        <p style="margin: 0; color: #64748b;">Montant à Régler</p>
        <p style="margin: 10px 0; font-size: 32px; font-weight: bold; color: #16a34a;">$${data.totalAmount.toLocaleString()}</p>
        <p style="margin: 0; font-size: 14px; color: #64748b;">Référence: ${data.reference}</p>
      </div>
      
      <p style="text-align: center;">
        <a href="${data.invoiceUrl}" class="cta-button">📥 Télécharger la Facture</a>
        <a href="${data.waitingPageUrl}" class="secondary-button">💳 Options de Paiement</a>
      </p>
      
      <p><strong>Modes de Paiement Acceptés:</strong></p>
      <ul>
        <li>Virement bancaire (Equity Bank)</li>
        <li>Mobile Money (M-Pesa, Airtel, Orange)</li>
      </ul>
      
      <p>Après paiement, uploadez votre preuve sur votre espace client pour accélérer le traitement.</p>
      
      <p>Cordialement,<br><strong>L'équipe SafeEquip</strong></p>
    </div>
    
    <div class="footer">
      <p>SafeEquip Mining Solutions • © 2026</p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  PAYMENT_RECEIVED: (data: {
    fullName: string;
    reference: string;
  }) => ({
    subject: `Preuve de Paiement Reçue - ${data.reference}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #f97316; color: white; padding: 25px; border-radius: 12px 12px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 12px 12px; }
    .status-box { background: #fff7ed; border: 1px solid #fdba74; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2 style="margin: 0;">⏳ Preuve de Paiement Reçue</h2>
    </div>
    <div class="content">
      <p>Bonjour <strong>${data.fullName}</strong>,</p>
      
      <p>Nous avons bien reçu votre preuve de paiement pour la demande <strong>${data.reference}</strong>.</p>
      
      <div class="status-box">
        <p style="margin: 0; font-size: 18px;">🔍 Vérification en cours</p>
        <p style="margin: 10px 0 0 0; color: #9a3412;">Délai estimé: 24-48h ouvrées</p>
      </div>
      
      <p>Vous recevrez un email de confirmation dès que votre paiement sera validé et votre compte activé.</p>
      
      <p>Cordialement,<br><strong>L'équipe SafeEquip</strong></p>
    </div>
  </div>
</body>
</html>
    `,
  }),

  ACCOUNT_ACTIVATED: (data: {
    fullName: string;
    companyName: string;
    loginUrl: string;
    setupUrl: string;
    tempEmail: string;
    tempPassword: string;
  }) => ({
    subject: `🎉 Votre Compte SafeEquip est Activé!`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #16a34a, #059669); color: white; padding: 40px; border-radius: 16px 16px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
    .success-icon { font-size: 48px; }
    .cta-button { display: inline-block; background: #16a34a; color: white; padding: 16px 40px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 16px; }
    .steps { background: white; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .step { display: flex; align-items: center; gap: 15px; padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
    .step:last-child { border-bottom: none; }
    .step-number { background: #2563eb; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; }
    .credentials { background: #fef3c7; border: 2px solid #f59e0b; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .footer { background: #1e293b; color: #94a3b8; padding: 20px; text-align: center; border-radius: 0 0 16px 16px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="success-icon">🎉</div>
      <h1 style="margin: 15px 0 5px 0;">Bienvenue sur SafeEquip!</h1>
      <p style="margin: 0; opacity: 0.9;">Votre compte est maintenant actif</p>
    </div>
    
    <div class="content">
      <p>Bonjour <strong>${data.fullName}</strong>,</p>
      
      <p>Félicitations! Le compte SafeEquip de <strong>${data.companyName}</strong> est désormais actif et prêt à l'emploi.</p>
      
      <div class="credentials">
        <p style="margin: 0 0 15px 0; font-weight: bold; font-size: 16px;">🔐 Vos Identifiants de Connexion</p>
        <p style="margin: 5px 0;"><strong>Email:</strong> <code style="background: #fff; padding: 2px 8px; border-radius: 4px;">${data.tempEmail}</code></p>
        <p style="margin: 5px 0;"><strong>Mot de passe:</strong> <code style="background: #fff; padding: 2px 8px; border-radius: 4px;">${data.tempPassword}</code></p>
        <p style="margin: 15px 0 0 0; font-size: 12px; color: #92400e;">⚠️ Vous pourrez modifier ces identifiants lors de la configuration de votre espace.</p>
      </div>
      
      <p style="text-align: center; margin: 30px 0;">
        <a href="${data.setupUrl}" class="cta-button">🚀 Configurer Mon Espace</a>
      </p>
      
      <div class="steps">
        <h3 style="margin: 0 0 15px 0;">Prochaines Étapes</h3>
        <div class="step">
          <div class="step-number">1</div>
          <div>Complétez la configuration initiale de votre entreprise</div>
        </div>
        <div class="step">
          <div class="step-number">2</div>
          <div>Importez votre catalogue de formations</div>
        </div>
        <div class="step">
          <div class="step-number">3</div>
          <div>Ajoutez vos agents via CSV</div>
        </div>
        <div class="step">
          <div class="step-number">4</div>
          <div>Explorez le Dashboard et créez vos premiers Permits</div>
        </div>
      </div>
      
      <p>Notre équipe reste disponible pour vous accompagner dans cette prise en main. N'hésitez pas à nous contacter!</p>
      
      <p>Cordialement,<br><strong>L'équipe SafeEquip</strong></p>
    </div>
    
    <div class="footer">
      <p>SafeEquip Mining Solutions<br>
      Formation • HSE • Conformité<br>
      © 2026 Tous droits réservés</p>
    </div>
  </div>
</body>
</html>
    `,
  }),
};

// =============================================================================
// SEND EMAIL FUNCTIONS
// =============================================================================

export async function sendQuotationEmail(data: {
  to: string;
  fullName: string;
  companyName: string;
  reference: string;
  totalAmount: number;
  waitingPageUrl: string;
  tempEmail: string;
  tempPassword: string;
}) {
  try {
    const template = templates.QUOTATION_SENT(data);

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: data.to,
      subject: template.subject,
      html: template.html,
    });

    console.log('Quotation email sent:', result);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending quotation email:', error);
    return { success: false, error };
  }
}

export async function sendAdminNotification(data: {
  fullName: string;
  companyName: string;
  reference: string;
  email: string;
  phone: string;
  totalAmount: number;
  adminUrl: string;
}) {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@safeequip.io';
    const template = templates.ADMIN_NOTIFICATION(data);

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: adminEmail,
      subject: template.subject,
      html: template.html,
    });

    console.log('Admin notification sent:', result);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending admin notification:', error);
    return { success: false, error };
  }
}

export async function sendInvoiceEmail(data: {
  to: string;
  fullName: string;
  reference: string;
  totalAmount: number;
  invoiceUrl: string;
  waitingPageUrl: string;
}) {
  try {
    const template = templates.INVOICE_SENT(data);

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: data.to,
      subject: template.subject,
      html: template.html,
    });

    console.log('Invoice email sent:', result);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending invoice email:', error);
    return { success: false, error };
  }
}

export async function sendPaymentReceivedEmail(data: {
  to: string;
  fullName: string;
  reference: string;
}) {
  try {
    const template = templates.PAYMENT_RECEIVED(data);

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: data.to,
      subject: template.subject,
      html: template.html,
    });

    console.log('Payment received email sent:', result);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending payment received email:', error);
    return { success: false, error };
  }
}

export async function sendAccountActivatedEmail(data: {
  to: string;
  fullName: string;
  companyName: string;
  loginUrl: string;
  setupUrl: string;
  tempEmail: string;
  tempPassword: string;
}) {
  try {
    const template = templates.ACCOUNT_ACTIVATED(data);

    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: data.to,
      subject: template.subject,
      html: template.html,
    });

    console.log('Account activated email sent:', result);
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending account activated email:', error);
    return { success: false, error };
  }
}

export async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
}

export function getPasswordResetEmailTemplate(resetUrl: string, firstName: string = 'Utilisateur') {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Tahoma, sans-serif; line-height: 1.6; color: #1e293b; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #0f172a; color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center; }
    .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
    .cta-button { display: inline-block; background: #2563eb; color: white; padding: 14px 32px; border-radius: 10px; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">🛡️ SafeEquip</h1>
    </div>
    <div class="content">
      <p>Bonjour <strong>${firstName}</strong>,</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe SafeEquip.</p>
      <p>Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe. Ce lien est valable pendant 24 heures.</p>
      <p style="text-align: center;">
        <a href="${resetUrl}" class="cta-button">Réinitialiser mon mot de passe</a>
      </p>
      <p>Si vous n'avez pas demandé cette modification, vous pouvez ignorer cet email en toute sécurité.</p>
      <p>Cordialement,<br>L'équipe SafeEquip</p>
    </div>
    <div class="footer">
      <p>© 2026 SafeEquip Industrial OS. Tous droits réservés.</p>
    </div>
  </div>
</body>
</html>
  `;
}
