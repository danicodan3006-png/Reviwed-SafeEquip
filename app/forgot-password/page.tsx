"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield, Key, ArrowLeft, CheckCircle, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // TODO: Implement password reset logic
        setIsSubmitted(true);
    };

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

            {/* Container */}
            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-24 w-auto mx-auto" />
                    </Link>
                </div>

                {/* Card */}
                <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden">
                    {/* Header with Icon */}
                    <div className="px-10 py-10 text-center border-b border-slate-100">
                        <div className={`w-20 h-20 mx-auto rounded-[28px] flex items-center justify-center mb-6 ${isSubmitted ? 'bg-green-50' : 'bg-blue-50'}`}>
                            {isSubmitted ? (
                                <CheckCircle className="text-green-600" size={40} />
                            ) : (
                                <Key className="text-blue-600" size={40} />
                            )}
                        </div>
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                            {isSubmitted ? 'Email Envoyé !' : 'Mot de passe oublié ?'}
                        </h1>
                        <p className="text-sm text-slate-400 mt-2 max-w-xs mx-auto">
                            {isSubmitted
                                ? 'Vérifiez votre boîte de réception et suivez les instructions.'
                                : 'Entrez votre email et recevez un lien de réinitialisation.'
                            }
                        </p>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-slate-100">
                        <div className={`h-full transition-all duration-500 ${isSubmitted ? 'bg-green-500 w-full' : 'bg-blue-600 w-1/2'}`}></div>
                    </div>

                    {/* Content */}
                    <div className="p-10">
                        {isSubmitted ? (
                            // Success State
                            <div className="text-center">
                                <div className="bg-green-50 border border-green-100 rounded-2xl p-6 mb-6">
                                    <div className="flex items-center justify-center gap-3 mb-3">
                                        <Mail className="text-green-600" size={20} />
                                        <span className="text-sm font-bold text-green-700">Lien envoyé avec succès</span>
                                    </div>
                                    <p className="text-sm text-green-600">
                                        Un email a été envoyé à <span className="font-bold">{email}</span>
                                    </p>
                                </div>
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition"
                                >
                                    <ArrowLeft size={16} /> Retour à la connexion
                                </Link>
                            </div>
                        ) : (
                            // Form State
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Email Field */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Adresse Email</label>
                                    <input
                                        type="email"
                                        placeholder="votre@email.com"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 hover:shadow-2xl transition-all"
                                >
                                    Envoyer le lien de réinitialisation
                                </button>

                                {/* Back Link */}
                                <div className="text-center">
                                    <Link
                                        href="/login"
                                        className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-600 transition"
                                    >
                                        <ArrowLeft size={16} /> Retour à la connexion
                                    </Link>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Bottom Text */}
                <div className="text-center mt-8 space-y-3">
                    <p className="text-xs text-slate-500">
                        © 2026 SafeEquip. Tous droits réservés.
                    </p>
                    <Link href="/" className="inline-flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-400 transition">
                        ← Retour à l'accueil
                    </Link>
                </div>
            </div>
        </div>
    );
}
