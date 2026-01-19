"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');

    // Load remembered email on mount
    useEffect(() => {
        const rememberedEmail = localStorage.getItem('safeequip_remembered_email');
        if (rememberedEmail) {
            setEmail(rememberedEmail);
            setRememberMe(true);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // First, check registered users from localStorage
        const usersJson = localStorage.getItem('safeequip_users');
        const users = usersJson ? JSON.parse(usersJson) : [];

        // Find user with matching email in localStorage
        const localUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

        if (localUser) {
            // User found in localStorage - check password
            if (localUser.password !== password) {
                setError('Mot de passe incorrect.');
                return;
            }

            // Remember email if checkbox is checked
            if (rememberMe) {
                localStorage.setItem('safeequip_remembered_email', email);
            } else {
                localStorage.removeItem('safeequip_remembered_email');
            }

            // Save current session
            localStorage.setItem('safeequip_session', JSON.stringify({
                email: localUser.email,
                name: localUser.name,
                companyId: localUser.companyId,
                companyName: localUser.companyName || 'Société',
                loggedInAt: new Date().toISOString()
            }));

            // Redirect to dashboard
            window.location.href = '/dashboard';
            return;
        }

        // Not found in localStorage - check database for temp credentials
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success && data.user) {
                // Remember email if checkbox is checked
                if (rememberMe) {
                    localStorage.setItem('safeequip_remembered_email', email);
                } else {
                    localStorage.removeItem('safeequip_remembered_email');
                }

                // Save current session
                localStorage.setItem('safeequip_session', JSON.stringify({
                    email: data.user.email,
                    name: data.user.name,
                    companyId: data.user.companyId,
                    companyName: data.user.companyName,
                    prospectId: data.user.prospectId,
                    reference: data.user.reference,
                    setupComplete: data.user.setupComplete,
                    isSuperAdmin: data.user.isSuperAdmin || false,
                    loggedInAt: new Date().toISOString()
                }));

                // Redirect based on setup status
                // If setup is complete, go to dashboard; otherwise go to setup wizard
                if (data.user.setupComplete) {
                    window.location.href = '/dashboard';
                } else {
                    window.location.href = '/setup';
                }
                return;
            }

            // No user found anywhere
            setError('Aucun compte trouvé avec cet email.');
        } catch (err) {
            console.error('Login error:', err);
            setError('Erreur de connexion au serveur.');
        }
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

            {/* Login Container */}
            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-24 w-auto mx-auto" />
                    </Link>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-[32px] shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="px-10 py-8 border-b border-slate-100">
                        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Connexion</h1>
                        <p className="text-sm text-slate-400 mt-1">Accédez à votre espace de gestion.</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-slate-100">
                        <div className="h-full bg-blue-600 w-1/3 transition-all duration-500"></div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-10 space-y-6">
                        {/* Error Message */}
                        {error && (
                            <div className="flex items-center gap-3 bg-red-50 text-red-600 px-4 py-3 rounded-2xl border border-red-100">
                                <AlertCircle size={18} />
                                <span className="text-sm font-bold">{error}</span>
                            </div>
                        )}

                        {/* Email Field */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Adresse Email</label>
                            <input
                                type="email"
                                placeholder="votre@email.com"
                                className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mot de Passe</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 pr-12 placeholder:text-slate-400"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded accent-blue-600"
                                    checked={rememberMe}
                                    onChange={e => setRememberMe(e.target.checked)}
                                />
                                <span className="text-xs font-bold text-slate-500 group-hover:text-slate-700 transition">Se souvenir de moi</span>
                            </label>
                            <Link href="/forgot-password" className="text-xs font-bold text-blue-600 hover:text-blue-700 transition">
                                Mot de passe oublié ?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 hover:shadow-2xl transition-all flex items-center justify-center gap-2"
                        >
                            Se connecter <ArrowRight size={16} />
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="px-10 pb-10 text-center space-y-3">
                        <p className="text-sm text-slate-400">
                            Pas encore de compte ?{' '}
                            <Link href="/register" className="font-bold text-blue-600 hover:text-blue-700 transition">
                                S'inscrire
                            </Link>
                        </p>
                        <p className="mt-2">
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
