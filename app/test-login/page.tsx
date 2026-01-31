"use client";

import React, { useState } from 'react';
import { Shield, ArrowRight } from 'lucide-react';

export default function TestLoginPage() {
    const [email, setEmail] = useState('dan@danmining.cd');
    const [password, setPassword] = useState('SafeEquip2026!');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleTestLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success && data.user) {
                setSuccess('✅ Login successful!');

                // Save to localStorage
                localStorage.setItem('safeequip_session', JSON.stringify({
                    email: data.user.email,
                    name: data.user.name,
                    companyId: data.user.companyId,
                    companyName: data.user.companyName,
                    customRole: data.user.customRole,
                    accessLevel: data.user.accessLevel,
                    loggedInAt: new Date().toISOString()
                }));

                // Redirect after 1 second
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1000);
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err: any) {
            setError('Connection error: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                {/* Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mb-4">
                            <Shield className="w-8 h-8 text-blue-400" />
                        </div>
                        <h1 className="text-3xl font-bold text-white mb-2">SafeEquip Test Login</h1>
                        <p className="text-blue-200">Test du nouveau système d'autorisation</p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleTestLogin} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-blue-200 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="email@example.com"
                                required
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-blue-200 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-blue-300/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
                                <p className="text-red-200 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Success Message */}
                        {success && (
                            <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4">
                                <p className="text-green-200 text-sm">{success}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Connexion...' : 'Se connecter'}
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </form>

                    {/* Info Box */}
                    <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                        <p className="text-blue-200 text-sm mb-2 font-semibold">Credentials de test:</p>
                        <code className="text-xs text-blue-300 block">
                            Email: dan@danmining.cd<br />
                            Password: SafeEquip2026!
                        </code>
                    </div>

                    {/* Back to normal login */}
                    <div className="mt-6 text-center">
                        <a href="/login" className="text-blue-300 hover:text-blue-200 text-sm underline">
                            ← Retour au login normal
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
