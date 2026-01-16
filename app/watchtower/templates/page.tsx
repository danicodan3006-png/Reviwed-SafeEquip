'use client';

import { useState, useEffect } from 'react';
import {
    FileText,
    Save,
    Eye,
    Mail,
    Edit3,
    CheckCircle,
    AlertCircle,
    Info,
    Code,
    RefreshCw
} from 'lucide-react';

// Email template types
const TEMPLATE_TYPES = [
    { id: 'QUOTATION_SENT', label: 'Cotation Envoyée', description: 'Email envoyé au client après soumission du devis' },
    { id: 'ADMIN_NOTIFICATION', label: 'Notification Admin', description: 'Alerte Zeus pour nouvelle demande prospect' },
    { id: 'INVOICE_SENT', label: 'Facture Envoyée', description: 'Email accompagnant la facture pro-forma' },
    { id: 'PAYMENT_RECEIVED', label: 'Paiement Reçu', description: 'Confirmation de réception preuve de paiement' },
    { id: 'ACCOUNT_ACTIVATED', label: 'Compte Activé', description: 'Email de bienvenue après activation' },
];

// Available variables for templates
const TEMPLATE_VARIABLES = [
    { var: '{{fullName}}', desc: 'Nom complet du contact' },
    { var: '{{companyName}}', desc: 'Nom de l\'entreprise' },
    { var: '{{reference}}', desc: 'Référence COT-XXXX-XXXXX' },
    { var: '{{totalAmount}}', desc: 'Montant total' },
    { var: '{{tempEmail}}', desc: 'Email temporaire' },
    { var: '{{tempPassword}}', desc: 'Mot de passe temporaire' },
    { var: '{{waitingPageUrl}}', desc: 'Lien page suivi' },
    { var: '{{loginUrl}}', desc: 'Lien connexion' },
    { var: '{{setupUrl}}', desc: 'Lien wizard configuration' },
];

export default function WatchtowerTemplatesPage() {
    const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATE_TYPES[0].id);
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    // Load template data (mock)
    useEffect(() => {
        // In production: fetch from database
        const mockData: Record<string, { subject: string; body: string }> = {
            QUOTATION_SENT: {
                subject: 'Votre Cotation SafeEquip - {{reference}}',
                body: `Bonjour {{fullName}},

Merci pour votre intérêt pour SafeEquip! Voici les détails de votre demande de cotation pour {{companyName}}.

Référence: {{reference}}
Montant Estimé: \${{totalAmount}}

Vos identifiants temporaires:
- Email: {{tempEmail}}
- Mot de passe: {{tempPassword}}

Suivez l'avancement de votre demande: {{waitingPageUrl}}

Cordialement,
L'équipe SafeEquip`
            },
            ADMIN_NOTIFICATION: {
                subject: '🔔 Nouvelle Demande: {{companyName}} - {{reference}}',
                body: 'Nouveau prospect reçu. Voir détails dans Watchtower.'
            },
            INVOICE_SENT: {
                subject: 'Facture Pro-forma SafeEquip - {{reference}}',
                body: 'Votre cotation a été approuvée. Veuillez procéder au paiement.'
            },
            PAYMENT_RECEIVED: {
                subject: 'Preuve de Paiement Reçue - {{reference}}',
                body: 'Nous avons bien reçu votre preuve de paiement. Vérification en cours.'
            },
            ACCOUNT_ACTIVATED: {
                subject: '🎉 Votre Compte SafeEquip est Activé!',
                body: 'Félicitations! Votre compte est maintenant actif. Accédez à {{setupUrl}} pour configurer votre espace.'
            },
        };

        const template = mockData[selectedTemplate];
        if (template) {
            setSubject(template.subject);
            setBody(template.body);
        }
        setSaved(false);
    }, [selectedTemplate]);

    const handleSave = async () => {
        setSaving(true);
        // In production: save to database via server action
        await new Promise(resolve => setTimeout(resolve, 1000));
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const currentTemplate = TEMPLATE_TYPES.find(t => t.id === selectedTemplate);

    return (
        <div className="min-h-screen bg-slate-900 p-8">
            {/* Header */}
            <header className="mb-6 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-2xl shadow-lg">
                        <Mail className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Templates Email</h1>
                        <p className="text-sm text-slate-400 font-bold">Personnalisez les emails automatiques</p>
                    </div>
                </div>
            </header>

            {/* NAVIGATION TABS */}
            <nav className="mb-8 flex items-center gap-2 bg-slate-800 rounded-2xl p-2 border border-slate-700">
                <a href="/watchtower" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    📊 Dashboard
                </a>
                <a href="/watchtower/prospects" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    👥 Prospects
                </a>
                <a href="/watchtower/templates" className="px-5 py-3 bg-amber-500 text-white rounded-xl font-bold text-sm">
                    ✉️ Templates Email
                </a>
                <a href="/watchtower/config" className="px-5 py-3 text-slate-400 hover:bg-slate-700 rounded-xl font-bold text-sm transition">
                    ⚙️ Configuration
                </a>
            </nav>

            <div className="grid grid-cols-3 gap-6">
                {/* Template List */}
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                    <div className="p-4 border-b border-slate-700">
                        <h2 className="font-bold text-white flex items-center gap-2">
                            <Mail size={18} /> Templates Disponibles
                        </h2>
                    </div>
                    <div className="divide-y divide-slate-700">
                        {TEMPLATE_TYPES.map(template => (
                            <button
                                key={template.id}
                                onClick={() => setSelectedTemplate(template.id)}
                                className={`w-full text-left p-4 transition ${selectedTemplate === template.id
                                    ? 'bg-amber-500/20 border-l-4 border-amber-500'
                                    : 'hover:bg-slate-700/50'
                                    }`}
                            >
                                <p className={`font-bold ${selectedTemplate === template.id ? 'text-amber-400' : 'text-white'}`}>
                                    {template.label}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">{template.description}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Editor */}
                <div className="col-span-2 space-y-6">
                    {/* Template Info */}
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-xl font-black text-white">{currentTemplate?.label}</h3>
                                <p className="text-sm text-slate-400">{currentTemplate?.description}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isActive}
                                        onChange={() => setIsActive(!isActive)}
                                        className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-amber-500 focus:ring-amber-500"
                                    />
                                    <span className="text-sm text-slate-300">Actif</span>
                                </label>
                            </div>
                        </div>

                        {/* Subject */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
                                Sujet de l&apos;email
                            </label>
                            <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                            />
                        </div>

                        {/* Body */}
                        <div className="mb-4">
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
                                Corps du message (HTML ou Texte)
                            </label>
                            <textarea
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                rows={12}
                                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none font-mono text-sm"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                            <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition">
                                <Eye size={18} /> Prévisualiser
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition disabled:opacity-50"
                            >
                                {saving ? (
                                    <><RefreshCw size={18} className="animate-spin" /> Sauvegarde...</>
                                ) : saved ? (
                                    <><CheckCircle size={18} /> Sauvegardé!</>
                                ) : (
                                    <><Save size={18} /> Sauvegarder</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Variables Reference */}
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                            <Code size={18} className="text-blue-400" /> Variables Disponibles
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                            {TEMPLATE_VARIABLES.map(v => (
                                <div key={v.var} className="bg-slate-700/50 rounded-lg p-3">
                                    <code className="text-amber-400 text-sm">{v.var}</code>
                                    <p className="text-xs text-slate-400 mt-1">{v.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
