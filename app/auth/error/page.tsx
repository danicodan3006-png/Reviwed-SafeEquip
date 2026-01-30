'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Shield, AlertTriangle, XCircle, Info } from 'lucide-react';

function ErrorContent() {
    const searchParams = useSearchParams();
    const error = searchParams.get('error');

    const errorMessages: Record<string, { title: string; description: string; icon: any }> = {
        Configuration: {
            title: 'Erreur de configuration',
            description: 'Un problème de configuration a été détecté. Contactez votre administrateur système.',
            icon: AlertTriangle,
        },
        AccessDenied: {
            title: 'Accès refusé',
            description: 'Vous n\'avez pas les permissions nécessaires pour accéder à cette ressource.',
            icon: XCircle,
        },
        Verification: {
            title: 'Erreur de vérification',
            description: 'Le lien de vérification est invalide ou a expiré. Demandez un nouveau lien.',
            icon: AlertTriangle,
        },
        Default: {
            title: 'Erreur d\'authentification',
            description: 'Une erreur inattendue s\'est produite lors de la connexion.',
            icon: Info,
        },
    };

    const errorInfo = errorMessages[error || 'Default'] || errorMessages.Default;
    const ErrorIcon = errorInfo.icon;

    return (
        <>
            <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/20 rounded-full mb-4">
                    <ErrorIcon className="w-8 h-8 text-red-400" />
                </div>
                <h2 className="text-2xl font-black text-white mb-3">{errorInfo.title}</h2>
                <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
                    {errorInfo.description}
                </p>

                {error && (
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-6">
                        <p className="text-xs text-slate-500 font-mono">
                            Code d'erreur: <span className="text-red-400">{error}</span>
                        </p>
                    </div>
                )}

                <div className="space-y-3">
                    <Link
                        href="/auth/login"
                        className="block w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        Retour à la connexion
                    </Link>

                    <Link
                        href="/auth/forgot-password"
                        className="block w-full py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 transition-all"
                    >
                        Mot de passe oublié ?
                    </Link>
                </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800">
                <p className="text-center text-xs text-slate-500 font-bold">
                    Besoin d'aide ? Contactez votre administrateur système
                </p>
            </div>
        </>
    );
}

export default function AuthErrorPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-6">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(239,68,68,0.1),transparent_50%)]" />

            {/* Animated Orbs */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-red-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse delay-1000" />

            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl mb-4 shadow-lg shadow-red-500/50">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">SafeEquip</h1>
                </div>

                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl p-8">
                    <Suspense fallback={<div className="text-center py-8 text-slate-400">Chargement...</div>}>
                        <ErrorContent />
                    </Suspense>
                </div>

                <p className="text-center text-xs text-slate-600 mt-6 font-bold">
                    © {new Date().getFullYear()} SafeEquip Mining Solutions
                </p>
            </div>
        </div>
    );
}
