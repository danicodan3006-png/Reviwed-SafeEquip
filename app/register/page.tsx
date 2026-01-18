"use client";

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Shield, Eye, EyeOff, ArrowRight, ChevronDown, CheckCircle, X, Lock, AlertTriangle, Sparkles, Crown } from 'lucide-react';

// Master Data (for Company lookup)
const COMPANIES = [
    { id: 'c1', name: 'MMG Kinsevere' },
    { id: 'c2', name: 'EPS' },
    { id: 'c3', name: 'NB Mining' },
    { id: 'c4', name: 'Kamoa Copper' },
    { id: 'c5', name: 'Tenke Fungurume' },
];

function RegisterContent() {
    const searchParams = useSearchParams();
    const inviteToken = searchParams.get('invite');
    const vipToken = searchParams.get('vip');

    // Invitation data (decoded from token)
    const [inviteData, setInviteData] = useState<{
        companyName: string;
        contact: string;
        plan: string;
        domains: string[];
        createdAt: number;
    } | null>(null);

    // VIP Admin data (decoded from vip token)
    const [vipData, setVipData] = useState<{
        type: string;
        companyId: string;
        companyName: string;
        plan: string;
        domains: string[];
        role: string;
        createdAt: number;
        expiresAt: number;
    } | null>(null);

    const [inviteError, setInviteError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        companyId: '',
        password: '',
        acceptTerms: false
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [domainError, setDomainError] = useState('');

    // Decode invite token on mount
    useEffect(() => {
        if (inviteToken) {
            try {
                const decoded = JSON.parse(atob(inviteToken));
                setInviteData(decoded);

                // Find or create company ID
                const existingCompany = COMPANIES.find(c => c.name === decoded.companyName);
                if (existingCompany) {
                    setFormData(prev => ({ ...prev, companyId: existingCompany.id }));
                }
            } catch (e) {
                setInviteError('Lien d\'invitation invalide ou expiré.');
            }
        }

        // Decode VIP token
        if (vipToken) {
            try {
                const decoded = JSON.parse(atob(vipToken));

                // Check expiration
                if (decoded.expiresAt && Date.now() > decoded.expiresAt) {
                    setInviteError('Ce lien d\'invitation VIP a expiré. Veuillez contacter l\'administrateur.');
                    return;
                }

                setVipData(decoded);
                setFormData(prev => ({ ...prev, companyId: decoded.companyId }));
            } catch (e) {
                setInviteError('Lien VIP invalide ou expiré.');
            }
        }
    }, [inviteToken, vipToken]);

    // Get allowed domains from either invite or vip data
    const allowedDomains = vipData?.domains || inviteData?.domains || [];

    const [paymentError, setPaymentError] = useState('');
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [verifiedCompanyName, setVerifiedCompanyName] = useState('');
    const [isCompanyLocked, setIsCompanyLocked] = useState(false);

    // Check if email is whitelisted (paid & authorized) and fetch associated company
    const checkEmailWhitelist = (email: string) => {
        if (!email || !email.includes('@')) {
            setPaymentError('');
            setIsEmailVerified(false);
            setVerifiedCompanyName('');
            setIsCompanyLocked(false);
            return;
        }

        // Get data from localStorage (populated by checkout payment webhook)
        const whitelist = JSON.parse(localStorage.getItem('safeequip_whitelist') || '[]');
        const subscriptions = JSON.parse(localStorage.getItem('safeequip_subscriptions') || '[]');
        const clients = JSON.parse(localStorage.getItem('safeequip_clients') || '[]');
        const prospects = JSON.parse(localStorage.getItem('safeequip_prospects') || '[]');

        // Check if email is in whitelist or has an active subscription
        const whitelistEntry = whitelist.find((w: any) =>
            w.email?.toLowerCase() === email.toLowerCase() && w.status === 'authorized'
        );
        const subscription = subscriptions.find((s: any) =>
            s.email?.toLowerCase() === email.toLowerCase() && s.status === 'active'
        );
        const prospect = prospects.find((p: any) =>
            p.email?.toLowerCase() === email.toLowerCase()
        );

        if (whitelistEntry || subscription) {
            setPaymentError('');
            setIsEmailVerified(true);

            // Try to find associated company name from various sources
            let companyName = '';

            // Check subscription for company info
            if (subscription?.companyName) {
                companyName = subscription.companyName;
            }
            // Check clients table by matching email domain
            if (!companyName && clients.length > 0) {
                const emailDomain = email.split('@')[1]?.toLowerCase();
                const matchedClient = clients.find((c: any) =>
                    c.allowedDomains?.some((d: string) => d.toLowerCase() === emailDomain)
                );
                if (matchedClient) {
                    companyName = matchedClient.name;
                    // Also set companyId
                    setFormData(prev => ({ ...prev, companyId: matchedClient.id }));
                }
            }
            // Check prospects for company context
            if (!companyName && prospect?.company) {
                companyName = prospect.company;
            }

            if (companyName) {
                setVerifiedCompanyName(companyName);
                setIsCompanyLocked(true);
            }
        } else if (!inviteToken && !vipToken) {
            // Only show error for non-invited users
            setPaymentError('Cet email n\'est pas encore activé. Veuillez finaliser votre souscription ou contacter votre administrateur SafeEquip.');
            setIsEmailVerified(false);
            setVerifiedCompanyName('');
            setIsCompanyLocked(false);
        } else {
            setPaymentError('');
            setIsEmailVerified(true); // Invited users bypass payment check
            setVerifiedCompanyName('');
            setIsCompanyLocked(false);
        }
    };

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Validate email domain if invite or VIP
        if (field === 'email' && allowedDomains.length > 0) {
            const emailDomain = value.split('@')[1]?.toLowerCase();
            if (emailDomain && !allowedDomains.some(d => emailDomain === d.toLowerCase())) {
                setDomainError(`Email non autorisé. Domaines acceptés: ${allowedDomains.join(', ')}`);
            } else {
                setDomainError('');
            }
        }

        // Check payment whitelist for email
        if (field === 'email') {
            checkEmailWhitelist(value);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.acceptTerms) {
            alert('Veuillez accepter les conditions d\'utilisation.');
            return;
        }

        // Domain whitelist validation for invite/vip registrations
        if (allowedDomains.length > 0) {
            const emailDomain = formData.email.split('@')[1]?.toLowerCase();
            if (!allowedDomains.some(d => emailDomain === d.toLowerCase())) {
                setDomainError(`Email non autorisé. Domaines acceptés: ${allowedDomains.join(', ')}`);
                return;
            }
        }

        setIsSubmitting(true);

        // Get existing users from localStorage
        const usersJson = localStorage.getItem('safeequip_users');
        const users = usersJson ? JSON.parse(usersJson) : [];

        // Check if email already exists
        const existingUser = users.find((u: any) => u.email.toLowerCase() === formData.email.toLowerCase());
        if (existingUser) {
            alert('Un compte avec cet email existe déjà.');
            setIsSubmitting(false);
            return;
        }

        // Determine company info
        let companyId = formData.companyId;
        let companyName = COMPANIES.find(c => c.id === companyId)?.name || '';

        // If VIP, use vip company
        if (vipData) {
            companyId = vipData.companyId;
            companyName = vipData.companyName;
        }
        // If invited, use invite company
        else if (inviteData && !companyId) {
            companyId = `c${Date.now()}`; // New company from invite
            companyName = inviteData.companyName;
        }

        // Determine role - AUTO CLIENT_ADMIN if VIP
        const role = vipData?.role || 'USER';

        // Add new user
        const newUser = {
            id: Date.now().toString(),
            name: formData.name,
            email: formData.email,
            companyId: companyId,
            companyName: companyName,
            password: formData.password,
            role: role,
            createdAt: new Date().toISOString(),
            invitedBy: vipData ? 'VIP_INVITATION' : inviteData ? 'SUPER_ADMIN' : null
        };

        users.push(newUser);
        localStorage.setItem('safeequip_users', JSON.stringify(users));

        // If VIP, also add to client_admins for permission check
        if (vipData && role === 'CLIENT_ADMIN') {
            const clientAdmins = JSON.parse(localStorage.getItem('safeequip_client_admins') || '{}');
            clientAdmins[formData.email] = companyId;
            localStorage.setItem('safeequip_client_admins', JSON.stringify(clientAdmins));
        }

        // Redirect to login page
        window.location.href = '/login';
    };

    const isVIP = !!vipData;
    const isInvited = !!inviteData;
    // Form is only valid if email is verified (or user is invited/VIP)
    const isFormValid = formData.name && formData.email && (formData.companyId || inviteData || vipData || verifiedCompanyName) && formData.password && formData.acceptTerms && !domainError && !paymentError && (isEmailVerified || isInvited || isVIP);

    // Error state for invalid invite
    if (inviteError) {
        return (
            <div className="min-h-screen bg-slate-800 flex items-center justify-center p-4">
                <div className="bg-white rounded-[32px] p-12 shadow-2xl text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-2xl flex items-center justify-center">
                        <AlertTriangle className="text-red-500" size={40} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-800 mb-4">Lien Invalide</h1>
                    <p className="text-slate-500 mb-6">{inviteError}</p>
                    <Link
                        href="/"
                        className="inline-block px-8 py-4 bg-slate-800 text-white rounded-2xl font-black text-sm uppercase tracking-wide hover:bg-slate-700 transition"
                    >
                        Retour à l'accueil
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-800 flex items-center justify-center p-4 font-sans">
            {/* Background Pattern - Logo with opacity */}
            <div className="absolute inset-0 overflow-hidden">
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: 'url(/safeequip-logo.png)',
                        backgroundSize: '200px',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'repeat'
                    }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900/95 to-slate-800"></div>
            </div>

            {/* Register Container */}
            <div className="relative w-full max-w-lg">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-24 w-auto mx-auto" />
                    </Link>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-[32px] shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className={`px-10 py-8 border-b border-slate-100 flex justify-between items-start ${isVIP ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-none' : ''}`}>
                        <div>
                            <h1 className={`text-2xl font-black tracking-tight ${isVIP ? 'text-white' : 'text-slate-800'}`}>
                                {isVIP ? 'Inscription Admin VIP' : isInvited ? 'Inscription Invité' : 'Inscription'}
                            </h1>
                            <p className={`text-sm mt-1 ${isVIP ? 'text-white/70' : 'text-slate-400'}`}>
                                {isVIP
                                    ? `Administrateur ${vipData?.companyName}`
                                    : isInvited
                                        ? `Rejoignez ${inviteData?.companyName}`
                                        : 'Créez votre compte SafeEquip.'}
                            </p>
                        </div>
                        <Link href="/" className={`transition cursor-pointer p-2 -mr-2 -mt-2 ${isVIP ? 'text-white/50 hover:text-white' : 'text-slate-300 hover:text-slate-500'}`}>
                            <X size={22} />
                        </Link>
                    </div>

                    {/* VIP Badge */}
                    {isVIP && (
                        <div className="mx-10 mt-6 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                                <Sparkles className="text-white" size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-800">Accès Privilégié</p>
                                <p className="text-[10px] text-slate-500">
                                    Rôle: <span className="font-bold text-purple-600">ADMIN CLIENT</span> • {vipData?.companyName}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Invite Badge */}
                    {isInvited && !isVIP && (
                        <div className="mx-10 mt-6 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shrink-0">
                                <Lock className="text-white" size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-800">Invitation Privée</p>
                                <p className="text-[10px] text-slate-500">
                                    Réservé aux emails: <span className="font-bold">{allowedDomains.join(', ')}</span>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-slate-100 mt-6">
                        <div className={`h-full w-1/2 transition-all duration-500 ${isVIP ? 'bg-purple-600' : 'bg-blue-600'}`}></div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-10 space-y-5">
                        {/* Name Field */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom Complet</label>
                            <input
                                type="text"
                                placeholder="Jean Kabeya"
                                className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.name}
                                onChange={e => handleChange('name', e.target.value)}
                                required
                            />
                        </div>

                        {/* Email Field with Domain Validation */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Adresse Email</label>
                            <input
                                type="email"
                                placeholder={allowedDomains.length > 0 ? `votre.nom@${allowedDomains[0]}` : 'votre@email.com'}
                                className={`w-full px-5 py-4 bg-slate-50 border-2 rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 ${domainError ? 'border-red-300 bg-red-50' : 'border-transparent'}`}
                                value={formData.email}
                                onChange={e => handleChange('email', e.target.value)}
                                required
                            />
                            {domainError && (
                                <p className="text-xs text-red-500 font-bold flex items-center gap-1">
                                    <AlertTriangle size={12} /> {domainError}
                                </p>
                            )}
                            {paymentError && (
                                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4 mt-2">
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center shrink-0">
                                            <Lock className="text-white" size={14} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-red-800 mb-1">Accès Non Autorisé</p>
                                            <p className="text-[11px] text-red-600 leading-relaxed">{paymentError}</p>
                                            <Link
                                                href="/checkout"
                                                className="inline-flex items-center gap-1 text-[10px] font-black text-blue-600 hover:text-blue-700 mt-2"
                                            >
                                                Finaliser ma souscription <ArrowRight size={10} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {isEmailVerified && formData.email && !paymentError && !domainError && (
                                <p className="text-xs text-green-600 font-bold flex items-center gap-1">
                                    <CheckCircle size={12} /> Email vérifié et autorisé
                                </p>
                            )}
                        </div>

                        {/* Company - LOCKED for VIP, HIDDEN for invite, VISIBLE for normal */}
                        {isVIP && vipData && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                    <Lock size={10} /> Compagnie (Verrouillée)
                                </label>
                                <div className="w-full px-5 py-4 bg-purple-50 border-2 border-purple-200 rounded-2xl font-bold text-sm text-purple-700">
                                    {vipData.companyName}
                                    <span className="text-[10px] text-purple-400 ml-2 font-normal">({vipData.plan})</span>
                                </div>
                            </div>
                        )}

                        {isInvited && !isVIP && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compagnie</label>
                                <div className="w-full px-5 py-4 bg-slate-100 border-none rounded-2xl font-bold text-sm text-slate-600">
                                    {inviteData?.companyName}
                                    <span className="text-[10px] text-slate-400 ml-2 font-normal">({inviteData?.plan})</span>
                                </div>
                            </div>
                        )}

                        {!isInvited && !isVIP && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                    {isCompanyLocked && <Lock size={10} className="text-green-500" />}
                                    Compagnie {isCompanyLocked && <span className="text-green-500">(Auto-rempli)</span>}
                                </label>

                                {/* Show locked verified company */}
                                {isCompanyLocked && verifiedCompanyName ? (
                                    <div className="w-full px-5 py-4 bg-green-50 border-2 border-green-200 rounded-2xl font-bold text-sm text-green-700 flex items-center justify-between">
                                        <span>{verifiedCompanyName}</span>
                                        <span className="inline-flex items-center gap-1 text-[10px] bg-green-100 text-green-600 px-2 py-1 rounded-lg">
                                            <CheckCircle size={10} /> Vérifié
                                        </span>
                                    </div>
                                ) : (
                                    /* Show dropdown for non-verified emails */
                                    <div className="relative">
                                        <select
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                                            value={formData.companyId}
                                            onChange={e => handleChange('companyId', e.target.value)}
                                            required
                                            disabled={!isEmailVerified && !inviteToken && !vipToken}
                                        >
                                            <option value="">-- Sélectionner votre compagnie --</option>
                                            {COMPANIES.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mot de Passe</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                                    value={formData.password}
                                    onChange={e => handleChange('password', e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Terms Checkbox */}
                        <div className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl">
                            <input
                                type="checkbox"
                                id="terms"
                                className={`w-5 h-5 rounded-lg mt-0.5 ${isVIP ? 'accent-purple-600' : 'accent-blue-600'}`}
                                checked={formData.acceptTerms}
                                onChange={e => handleChange('acceptTerms', e.target.checked)}
                            />
                            <label htmlFor="terms" className="text-sm text-slate-600 leading-tight">
                                J'accepte les <a href="#" className={`font-bold hover:underline ${isVIP ? 'text-purple-600' : 'text-blue-600'}`}>Conditions d'utilisation</a> et la <a href="#" className={`font-bold hover:underline ${isVIP ? 'text-purple-600' : 'text-blue-600'}`}>Politique de confidentialité</a>.
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={!isFormValid || isSubmitting}
                            className={`w-full py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${isFormValid && !isSubmitting
                                ? isVIP
                                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xl shadow-purple-200 hover:shadow-2xl'
                                    : 'bg-blue-600 text-white shadow-xl shadow-blue-200 hover:bg-blue-700 hover:shadow-2xl'
                                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                }`}
                        >
                            {isSubmitting ? 'Création...' : isVIP ? 'Créer mon compte Admin' : 'Créer mon compte'} <ArrowRight size={16} />
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="px-10 pb-10 text-center space-y-2">
                        <p className="text-sm text-slate-400">
                            Déjà un compte ?{' '}
                            <Link href="/login" className={`font-bold transition ${isVIP ? 'text-purple-600 hover:text-purple-700' : 'text-blue-600 hover:text-blue-700'}`}>
                                Se connecter
                            </Link>
                        </p>
                        <p>
                            <Link href="/" className="inline-flex items-center gap-1 text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-600 transition">
                                ← Retour à l'accueil
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Bottom Text */}
                <p className="text-center mt-8 text-xs text-slate-500">
                    © 2026 SafeEquip. Tous droits réservés.
                </p>
            </div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-slate-800 flex items-center justify-center">
                <div className="animate-pulse text-white font-bold">Chargement...</div>
            </div>
        }>
            <RegisterContent />
        </Suspense>
    );
}
