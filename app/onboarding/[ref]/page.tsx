'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
    Shield,
    CheckCircle,
    Clock,
    FileText,
    CreditCard,
    Upload,
    ArrowRight,
    Phone,
    Mail,
    Building2,
    Banknote,
    Smartphone,
    AlertCircle,
    Loader2,
    Eye,
    EyeOff,
    Download,
    Key,
    Copy,
    RefreshCw
} from 'lucide-react';
import { getProspectByReference } from '@/lib/actions/onboarding';

// Status steps configuration
const STEPS = [
    { key: 'PENDING_APPROVAL', label: 'Demande Reçue', icon: FileText },
    { key: 'QUOTATION_APPROVED', label: 'Cotation Approuvée', icon: CheckCircle },
    { key: 'INVOICE_SENT', label: 'Facture Envoyée', icon: FileText },
    { key: 'PAYMENT_SUBMITTED', label: 'Paiement Soumis', icon: CreditCard },
    { key: 'PAYMENT_CONFIRMED', label: 'Compte Actif', icon: CheckCircle },
];

const STATUS_ORDER = ['PENDING_APPROVAL', 'QUOTATION_APPROVED', 'INVOICE_SENT', 'PAYMENT_SUBMITTED', 'PAYMENT_CONFIRMED', 'ACTIVE'];

type Prospect = {
    id: string;
    reference: string;
    fullName: string;
    companyName: string;
    email: string;
    status: string;
    admins: number;
    managers: number;
    instructors: number;
    dataclercs: number;
    agents: number;
    estimatedAnnual: number | null;
    trainingFees: number | null;
    deploymentFee: number;
    totalFirstYear: number | null;
    quotationPdfUrl: string | null;
    invoicePdfUrl: string | null;
    paymentProofUrl: string | null;
    createdAt: Date;
    approvedAt: Date | null;
    invoiceSentAt: Date | null;
    paymentSubmittedAt: Date | null;
    paymentConfirmedAt: Date | null;
    tempEmail: string | null;
    tempPasswordHash: string | null;
};

// Payment Options Section Component
function PaymentOptionsSection({ prospect, onProofSubmitted }: { prospect: Prospect; onProofSubmitted?: () => void }) {
    const [stripeLoading, setStripeLoading] = useState(false);
    const [paypalLoading, setPaypalLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    const handleStripePayment = async () => {
        setStripeLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/payments/stripe/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reference: prospect.reference }),
            });
            const data = await response.json();
            if (data.success && data.url) {
                window.location.href = data.url;
            } else {
                setError(data.error || 'Erreur Stripe');
            }
        } catch (err) {
            setError('Erreur de connexion');
        } finally {
            setStripeLoading(false);
        }
    };

    const handlePayPalPayment = async () => {
        setPaypalLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/payments/paypal/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reference: prospect.reference }),
            });
            const data = await response.json();
            if (data.success && data.approvalUrl) {
                window.location.href = data.approvalUrl;
            } else {
                setError(data.error || 'Erreur PayPal');
            }
        } catch (err) {
            setError('Erreur de connexion');
        } finally {
            setPaypalLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError('Le fichier est trop volumineux (max 10 MB)');
                return;
            }
            setSelectedFile(file);
            setError(null);
        }
    };

    const handleSubmitProof = async () => {
        if (!selectedFile) {
            setError('Veuillez sélectionner un fichier');
            return;
        }

        setUploading(true);
        setError(null);

        try {
            // For now, we'll store the file name as proof URL
            // In production, you'd upload to a file storage service (S3, etc.)
            const proofUrl = `payment-proof-${prospect.reference}-${Date.now()}-${selectedFile.name}`;

            const response = await fetch('/api/onboarding/submit-payment-proof', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reference: prospect.reference,
                    proofUrl: proofUrl,
                    fileName: selectedFile.name,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setUploadSuccess(true);
                onProofSubmitted?.();
            } else {
                setError(data.error || 'Erreur lors de la soumission');
            }
        } catch (err) {
            setError('Erreur de connexion au serveur');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 animate-in slide-in-from-bottom-2">
            <h2 className="text-lg font-black text-slate-800 mb-2 flex items-center gap-2">
                <CreditCard size={20} className="text-blue-600" />
                Options de Paiement
            </h2>
            <p className="text-sm text-slate-500 mb-6">
                Montant à payer: <span className="font-black text-slate-800">${prospect.totalFirstYear?.toLocaleString()}</span>
            </p>

            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {uploadSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm flex items-center gap-2">
                    <CheckCircle size={16} />
                    Preuve de paiement soumise avec succès ! Notre équipe va vérifier votre paiement.
                </div>
            )}

            {/* Online Payment Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {/* Stripe - Credit Card */}
                <button
                    onClick={handleStripePayment}
                    disabled={stripeLoading}
                    className="p-5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl text-white hover:from-indigo-700 hover:to-purple-700 transition disabled:opacity-50 group card-hover btn-glow"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <CreditCard size={24} className="icon-hover" />
                            <span className="font-black text-lg">Carte Bancaire</span>
                        </div>
                        {stripeLoading && <Loader2 size={20} className="animate-spin" />}
                    </div>
                    <p className="text-sm text-white/80 text-left">Visa, Mastercard, Amex</p>
                    <p className="text-xs text-white/60 text-left mt-1">Paiement sécurisé par Stripe</p>
                </button>

                {/* PayPal */}
                <button
                    onClick={handlePayPalPayment}
                    disabled={paypalLoading}
                    className="p-5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl text-white hover:from-blue-600 hover:to-blue-700 transition disabled:opacity-50 group card-hover btn-glow"
                >
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20.067 8.478c.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 0 0-.794.68l-.04.22-.63 3.993-.032.17a.804.804 0 0 1-.794.679H7.72a.483.483 0 0 1-.477-.558L7.418 21h1.518l.95-6.02h1.385c4.678 0 7.75-2.203 8.796-6.502zm-2.96-5.09c.762.868.983 1.81.647 3.203-.053.22-.112.428-.18.627-.864 2.55-2.865 3.936-5.81 3.936H9.49l-1.07 6.8H5.15l2.78-17.6h5.56c1.645 0 2.873.372 3.617 1.034z" />
                            </svg>
                            <span className="font-black text-lg">PayPal</span>
                        </div>
                        {paypalLoading && <Loader2 size={20} className="animate-spin" />}
                    </div>
                    <p className="text-sm text-white/80 text-left">Compte PayPal ou Carte</p>
                    <p className="text-xs text-white/60 text-left mt-1">Protection des achats PayPal</p>
                </button>
            </div>

            {/* Bank Transfer Payment Option */}
            <div className="border-t border-slate-200 pt-6">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-4">
                    Paiement par Virement Bancaire
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Bank Account USD */}
                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <Banknote size={20} className="text-blue-600" />
                            <span className="font-bold text-slate-800">Compte USD</span>
                        </div>
                        <div className="text-sm text-slate-600 space-y-2">
                            <p><span className="text-xs text-slate-400 uppercase">Banque</span><br /><span className="font-bold">Rawbank S.A.</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Bénéficiaire</span><br /><span className="font-bold">SafeEquip SARL</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Numéro de Compte</span><br /><span className="font-mono font-bold">05100-05210154301-72</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Code SWIFT</span><br /><span className="font-mono">RAWBCDKI</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Communication</span><br /><span className="font-bold text-blue-600">{prospect.reference}</span></p>
                        </div>
                    </div>

                    {/* Bank Account CDF */}
                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-2 mb-4">
                            <Banknote size={20} className="text-green-600" />
                            <span className="font-bold text-slate-800">Compte CDF</span>
                        </div>
                        <div className="text-sm text-slate-600 space-y-2">
                            <p><span className="text-xs text-slate-400 uppercase">Banque</span><br /><span className="font-bold">Equity BCDC</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Bénéficiaire</span><br /><span className="font-bold">SafeEquip SARL</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Numéro de Compte</span><br /><span className="font-mono font-bold">00011-01010236901-43</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Code SWIFT</span><br /><span className="font-mono">EABORWRW</span></p>
                            <p><span className="text-xs text-slate-400 uppercase">Communication</span><br /><span className="font-bold text-blue-600">{prospect.reference}</span></p>
                        </div>
                    </div>
                </div>

                {/* Payment Proof Upload */}
                <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
                            <Upload size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 text-lg mb-1">Preuve de Paiement</h4>
                            <p className="text-sm text-slate-600 mb-4">
                                Après avoir effectué le virement bancaire, téléchargez le reçu ou l'avis de paiement pour accélérer le traitement de votre dossier.
                            </p>

                            {/* File Selection */}
                            <div className="flex flex-col gap-3">
                                <label className="flex-1 py-3 px-4 bg-white border-2 border-dashed border-blue-300 text-blue-600 rounded-lg font-bold text-sm text-center cursor-pointer hover:bg-blue-50 transition flex items-center justify-center gap-2">
                                    <Upload size={16} />
                                    {selectedFile ? selectedFile.name : 'Sélectionner le Reçu de Virement'}
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*,.pdf"
                                        title="Upload payment proof"
                                        onChange={handleFileChange}
                                    />
                                </label>

                                {/* Submit Button - Only show when file is selected */}
                                {selectedFile && !uploadSuccess && (
                                    <button
                                        onClick={handleSubmitProof}
                                        disabled={uploading}
                                        className="py-3 px-4 bg-green-600 text-white rounded-lg font-bold text-sm hover:bg-green-700 transition flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {uploading ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                Envoi en cours...
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle size={16} />
                                                Soumettre la Preuve de Paiement
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>

                            <p className="text-xs text-slate-500 mt-3">
                                Formats acceptés: PDF, JPG, PNG (max 10 MB). La référence <span className="font-bold text-blue-600">{prospect.reference}</span> doit figurer sur le reçu.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Credentials Display Section Component
function CredentialsSection({ prospect }: { prospect: Prospect }) {
    const [showPassword, setShowPassword] = useState(false);
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [copiedPassword, setCopiedPassword] = useState(false);

    const copyToClipboard = async (text: string, type: 'email' | 'password') => {
        try {
            await navigator.clipboard.writeText(text);
            if (type === 'email') {
                setCopiedEmail(true);
                setTimeout(() => setCopiedEmail(false), 2000);
            } else {
                setCopiedPassword(true);
                setTimeout(() => setCopiedPassword(false), 2000);
            }
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    if (!prospect.tempEmail || !prospect.tempPasswordHash) {
        return null;
    }

    return (
        <div className="mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 shadow-sm border border-indigo-200 animate-in slide-in-from-bottom-2 glass">
            <h2 className="text-lg font-black text-indigo-800 mb-2 flex items-center gap-2">
                <Key size={20} className="animate-float" />
                Vos Identifiants de Connexion
            </h2>
            <p className="text-sm text-indigo-600 mb-4">
                Conservez ces informations précieusement. Vous en aurez besoin pour vous connecter après l&apos;activation de votre compte.
            </p>

            <div className="space-y-3">
                {/* Email Field */}
                <div className="bg-white rounded-xl p-4 border border-indigo-100">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">
                        Email de connexion
                    </label>
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-800 text-sm">
                            {prospect.tempEmail}
                        </span>
                        <button
                            onClick={() => copyToClipboard(prospect.tempEmail!, 'email')}
                            className="p-2 hover:bg-indigo-50 rounded-lg transition text-indigo-600"
                            title="Copier l'email"
                        >
                            {copiedEmail ? <CheckCircle size={18} className="text-green-600" /> : <Copy size={18} />}
                        </button>
                    </div>
                </div>

                {/* Password Field */}
                <div className="bg-white rounded-xl p-4 border border-indigo-100">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1">
                        Mot de passe temporaire
                    </label>
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-800 text-sm">
                            {showPassword ? prospect.tempPasswordHash : '••••••••••••'}
                        </span>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="p-2 hover:bg-indigo-50 rounded-lg transition text-indigo-600"
                                title={showPassword ? 'Masquer' : 'Afficher'}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                            <button
                                onClick={() => copyToClipboard(prospect.tempPasswordHash!, 'password')}
                                className="p-2 hover:bg-indigo-50 rounded-lg transition text-indigo-600"
                                title="Copier le mot de passe"
                            >
                                {copiedPassword ? <CheckCircle size={18} className="text-green-600" /> : <Copy size={18} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                <AlertCircle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700">
                    <strong>Important:</strong> Ces identifiants sont temporaires et devront être modifiés lors de votre première connexion.
                </p>
            </div>
        </div>
    );
}


export default function OnboardingWaitingPage() {
    const params = useParams();
    const reference = params.ref as string;

    const [prospect, setProspect] = useState<Prospect | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

    // Function to load/refresh prospect data
    const loadProspect = async (isManualRefresh = false) => {
        if (isManualRefresh) {
            setRefreshing(true);
        }
        try {
            const result = await getProspectByReference(reference);
            if (result.success && result.prospect) {
                setProspect(result.prospect as Prospect);
                setLastRefresh(new Date());
            } else {
                setError(result.error || 'Référence non trouvée');
            }
        } catch (err) {
            console.error('Error loading prospect:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial load
    useEffect(() => {
        loadProspect();
    }, [reference]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            loadProspect();
        }, 30000); // 30 seconds
        return () => clearInterval(interval);
    }, [reference]);

    // Manual refresh handler
    const handleRefresh = () => {
        loadProspect(true);
    };

    const getCurrentStepIndex = () => {
        if (!prospect) return 0;
        // ACTIVE is an alias for PAYMENT_CONFIRMED at the UI level — both map to last step
        const status = prospect.status === 'ACTIVE' ? 'PAYMENT_CONFIRMED' : prospect.status;
        const idx = STATUS_ORDER.indexOf(status);
        // Cap at last step index (STEPS.length - 1 = 4)
        return Math.min(idx, STEPS.length - 1);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING_APPROVAL': return 'bg-yellow-100 text-yellow-600 border-yellow-200';
            case 'QUOTATION_APPROVED': return 'bg-blue-100 text-blue-600 border-blue-200';
            case 'INVOICE_SENT': return 'bg-indigo-100 text-indigo-600 border-indigo-200';
            case 'PAYMENT_SUBMITTED': return 'bg-orange-100 text-orange-600 border-orange-200';
            case 'PAYMENT_CONFIRMED':
            case 'ACTIVE': return 'bg-green-100 text-green-600 border-green-200';
            default: return 'bg-slate-100 text-slate-600 border-slate-200';
        }
    };

    const getStatusMessage = (status: string) => {
        switch (status) {
            case 'PENDING_APPROVAL': return 'Votre demande est en cours d\'analyse par notre équipe.';
            case 'QUOTATION_APPROVED': return 'Votre cotation a été approuvée. Veuillez effectuer le paiement.';
            case 'INVOICE_SENT': return 'La facture pro-forma vous a été envoyée. Procédez au paiement.';
            case 'PAYMENT_SUBMITTED': return 'Votre preuve de paiement est en cours de vérification.';
            case 'PAYMENT_CONFIRMED':
            case 'ACTIVE': return 'Félicitations! Votre compte est activé. Vous pouvez vous connecter.';
            default: return '';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 flex items-center justify-center">
                <div className="text-center animate-in fade-in">
                    <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
                        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                    </div>
                    <p className="text-slate-600 font-medium">Chargement de votre dossier...</p>
                    <p className="text-slate-400 text-sm mt-1">Veuillez patienter</p>
                </div>
            </div>
        );
    }

    if (error || !prospect) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-black text-slate-800 mb-2">Référence Non Trouvée</h1>
                    <p className="text-slate-500 mb-6">{error || 'Cette référence n\'existe pas ou a expiré.'}</p>
                    <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition">
                        Retour à l&apos;accueil
                    </Link>
                </div>
            </div>
        );
    }

    const currentStep = getCurrentStepIndex();
    const isActive = prospect.status === 'PAYMENT_CONFIRMED' || prospect.status === 'ACTIVE';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
            {/* Header */}
            <header className="bg-white border-b border-slate-100 py-4 px-8 animate-in fade-in">
                <div className="max-w-5xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-12 w-auto" />
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="flex items-center gap-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition disabled:opacity-50"
                            title="Rafraîchir les données"
                        >
                            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                            <span className="text-sm font-medium hidden sm:inline">
                                {refreshing ? 'Actualisation...' : 'Actualiser'}
                            </span>
                        </button>

                        {/* Reference Badge */}
                        <div className="text-sm text-slate-500">
                            Réf: <span className="font-bold text-slate-800 bg-blue-50 px-2 py-1 rounded">{prospect.reference}</span>
                        </div>
                    </div>
                </div>

                {/* Auto-refresh indicator */}
                <div className="max-w-5xl mx-auto mt-2">
                    <p className="text-[10px] text-slate-400 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                        Mise à jour automatique toutes les 30s • Dernière: {lastRefresh.toLocaleTimeString()}
                    </p>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-8 py-12">
                {/* Welcome Message */}
                <div className="text-center mb-12 animate-in slide-in-from-top-2">
                    <h1 className="text-3xl font-black text-slate-800 mb-2">
                        Bienvenue, {prospect.fullName}
                    </h1>
                    <p className="text-slate-500">
                        <Building2 className="inline w-4 h-4 mr-1" />
                        {prospect.companyName}
                    </p>
                </div>

                {/* Stepper */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8 animate-in fade-in card-hover">
                    <div className="flex items-center justify-between relative">
                        {/* Progress Line */}
                        <div className="absolute left-0 right-0 top-6 h-1 bg-slate-200 mx-8">
                            <div
                                className="h-full bg-blue-600 transition-all duration-500"
                                style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
                            />
                        </div>

                        {STEPS.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = index < currentStep;
                            const isCurrent = index === currentStep;

                            return (
                                <div key={step.key} className="relative z-10 flex flex-col items-center">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isCompleted ? 'bg-blue-600 text-white' :
                                        isCurrent ? 'bg-blue-100 text-blue-600 ring-4 ring-blue-200' :
                                            'bg-slate-100 text-slate-400'
                                        }`}>
                                        {isCompleted ? <CheckCircle size={24} /> : <Icon size={20} />}
                                    </div>
                                    <span className={`text-xs font-bold mt-2 text-center max-w-[80px] ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                                        }`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Credentials Section - Always visible */}
                <CredentialsSection prospect={prospect} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Status Card */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                        <h2 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                            <Clock size={20} className="text-blue-600" />
                            Statut Actuel
                        </h2>

                        <div className={`p-4 rounded-xl border-2 ${getStatusColor(prospect.status)}`}>
                            <p className="font-bold text-lg mb-1">
                                {STEPS[currentStep]?.label || prospect.status}
                            </p>
                            <p className="text-sm opacity-80">
                                {getStatusMessage(prospect.status)}
                            </p>
                        </div>

                        {/* Documents */}
                        {(prospect.quotationPdfUrl || prospect.invoicePdfUrl) && (
                            <div className="mt-6">
                                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">Documents</h3>
                                <div className="space-y-2">
                                    {prospect.quotationPdfUrl && (
                                        <a href={prospect.quotationPdfUrl} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition">
                                            <Download size={18} className="text-blue-600" />
                                            <span className="text-sm font-medium">Télécharger la Cotation</span>
                                        </a>
                                    )}
                                    {prospect.invoicePdfUrl && (
                                        <a href={prospect.invoicePdfUrl} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition">
                                            <Download size={18} className="text-green-600" />
                                            <span className="text-sm font-medium">Télécharger la Facture</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Next Steps / Payment Options */}
                    {!isActive ? (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                            <h2 className="text-lg font-black text-slate-800 mb-4">Prochaines Étapes</h2>
                            <ol className="space-y-3">
                                <li className={`flex items-start gap-3 ${currentStep >= 0 ? 'text-green-600' : 'text-slate-400'}`}>
                                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <span className="text-sm">Demande de devis soumise</span>
                                </li>
                                <li className={`flex items-start gap-3 ${currentStep >= 1 ? 'text-green-600' : 'text-slate-400'}`}>
                                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <span className="text-sm">Analyse et approbation de la cotation</span>
                                </li>
                                <li className={`flex items-start gap-3 ${currentStep >= 2 ? 'text-green-600' : 'text-slate-400'}`}>
                                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <span className="text-sm">Réception de la facture pro-forma</span>
                                </li>
                                <li className={`flex items-start gap-3 ${currentStep >= 3 ? 'text-green-600' : 'text-slate-400'}`}>
                                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <span className="text-sm">Effectuer le paiement</span>
                                </li>
                                <li className={`flex items-start gap-3 ${currentStep >= 4 ? 'text-green-600' : 'text-slate-400'}`}>
                                    <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <span className="text-sm">Activation du compte</span>
                                </li>
                            </ol>
                        </div>
                    ) : (
                        /* Login Form - Shown when account is active */
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 shadow-sm border border-green-200">
                            <h2 className="text-lg font-black text-green-800 mb-4 flex items-center gap-2">
                                <CheckCircle size={20} />
                                Votre Compte est Prêt!
                            </h2>
                            <p className="text-sm text-green-700 mb-6">
                                Vous pouvez maintenant vous connecter et configurer votre espace SafeEquip.
                            </p>
                            <Link
                                href="/login"
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-xl font-black hover:bg-green-700 transition btn-glow"
                            >
                                Accéder à la Connexion <ArrowRight size={18} className="icon-hover" />
                            </Link>
                        </div>
                    )}
                </div>

                {/* Payment Options - Show when waiting for payment */}
                {(prospect.status === 'QUOTATION_APPROVED' || prospect.status === 'INVOICE_SENT') && (
                    <PaymentOptionsSection prospect={prospect} />
                )}

                {/* Payment Proof Submitted */}
                {prospect.paymentProofUrl && prospect.status === 'PAYMENT_SUBMITTED' && (
                    <div className="mt-8 bg-orange-50 rounded-2xl p-6 border border-orange-200">
                        <div className="flex items-center gap-3">
                            <Eye size={24} className="text-orange-600" />
                            <div>
                                <h3 className="font-bold text-orange-800">Preuve de Paiement Soumise</h3>
                                <p className="text-sm text-orange-600">
                                    Notre équipe vérifie votre paiement. Vous recevrez une confirmation sous 24-48h.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Support Section */}
                <div className="mt-8 bg-slate-100 rounded-2xl p-6 text-center">
                    <h3 className="font-bold text-slate-700 mb-2">Besoin d&apos;aide?</h3>
                    <p className="text-sm text-slate-500 mb-4">Notre équipe est disponible pour vous accompagner.</p>
                    <div className="flex items-center justify-center gap-6 text-sm">
                        <a href="mailto:support@safeequip.io" className="flex items-center gap-2 text-blue-600 hover:underline">
                            <Mail size={16} /> support@safeequip.io
                        </a>
                        <a href="tel:+243000000000" className="flex items-center gap-2 text-blue-600 hover:underline">
                            <Phone size={16} /> +243 XXX XXX XXX
                        </a>
                    </div>
                </div>
            </main>
        </div>
    );
}
