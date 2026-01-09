"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // Pour la redirection
import { ShieldCheck, Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        // SIMULATION D'AUTHENTIFICATION (À remplacer par NextAuth plus tard)
        setTimeout(() => {
            if (email === 'admin@safetraining.com' && password === 'admin') {
                // Cas 1 : C'est TOI (Super Admin)
                router.push('/super-admin');
            } else if (email.includes('@') && password.length > 3) {
                // Cas 2 : C'est un CLIENT (ex: MMG)
                router.push('/internal-details');
            } else {
                // Cas 3 : Erreur
                setError('Identifiants incorrects. Essayez admin@safetraining.com / admin');
                setIsLoading(false);
            }
        }, 1500); // Petit délai artificiel pour l'effet "Chargement"
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">

            {/* Container Principal */}
            <div className="bg-white rounded-2xl shadow-2xl flex w-full max-w-4xl overflow-hidden min-h-[600px] animate-in zoom-in duration-300">

                {/* Partie GAUCHE : Formulaire */}
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center relative">

                    <div className="mb-10">
                        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 mb-4">
                            <ShieldCheck className="text-white" size={28} />
                        </div>
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Bienvenue.</h1>
                        <p className="text-slate-500 mt-2">Connectez-vous à votre espace SafeTraining.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Email Professionnel</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="email"
                                    required
                                    placeholder="nom@entreprise.com"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-medium text-slate-700"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Mot de passe</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition font-medium text-slate-700"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium flex items-center gap-2 animate-pulse">
                                <Lock size={16} /> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            {isLoading ? <Loader2 className="animate-spin" size={20} /> : <>Se connecter <ArrowRight size={20} /></>}
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-xs text-slate-400">
                            Protégé par SafeAuth™ Enterprise.<br />
                            <span className="underline cursor-pointer hover:text-blue-600">Mot de passe oublié ?</span>
                        </p>
                    </div>
                </div>

                {/* Partie DROITE : Visuel (Caché sur mobile) */}
                <div className="hidden md:flex w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
                    {/* Effets de fond */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 translate-x-1/2 -translate-y-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full blur-[100px] opacity-20 -translate-x-1/2 translate-y-1/2"></div>

                    <div className="relative z-10">
                        <div className="inline-block px-3 py-1 rounded-full border border-slate-700 bg-slate-800/50 text-xs font-bold text-blue-400 mb-6">
                            NOUVEAU : MODULE PLANIFICATION
                        </div>
                        <h2 className="text-4xl font-bold leading-tight mb-4">Gérez la sécurité de vos équipes.</h2>
                        <p className="text-slate-400 leading-relaxed">
                            La plateforme tout-en-un pour la conformité, la formation et la sécurité sur site minier.
                        </p>
                    </div>

                    {/* Carte Flottante Décorative */}
                    <div className="relative z-10 bg-slate-800/80 backdrop-blur-sm p-4 rounded-xl border border-slate-700 shadow-2xl transform rotate-3 hover:rotate-0 transition duration-500">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold">JK</div>
                            <div>
                                <div className="font-bold text-sm">Jean Kabeya</div>
                                <div className="text-xs text-slate-400">Opérateur Engin</div>
                            </div>
                            <div className="ml-auto bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">ACTIF</div>
                        </div>
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 w-[85%]"></div>
                        </div>
                        <div className="flex justify-between mt-2 text-[10px] text-slate-400">
                            <span>Compliance</span>
                            <span>85%</span>
                        </div>
                    </div>

                    <div className="relative z-10 text-xs text-slate-500">
                        © 2026 SafeEquip Manager. Tous droits réservés.
                    </div>
                </div>

            </div>
        </div>
    );
}