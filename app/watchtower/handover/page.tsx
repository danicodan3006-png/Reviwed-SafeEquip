"use client";

import React from 'react';
import HandoverForm from '@/components/HandoverForm';
import { ClipboardList, Info, ShieldAlert } from 'lucide-react';

export default function HandoverPage() {
    return (
        <div className="min-h-screen bg-slate-950 p-8">
            <header className="max-w-2xl mx-auto mb-12">
                <div className="flex items-center gap-4 mb-4">
                    <div className="bg-amber-500/20 p-3 rounded-2xl">
                        <ClipboardList className="text-amber-400" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">
                            UNITÉ DE PASSATION
                        </h1>
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-[0.3em]">
                            Validation Tripartite • Accountability Directe
                        </p>
                    </div>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 flex gap-4 items-start">
                    <ShieldAlert className="text-blue-400 shrink-0" size={20} />
                    <p className="text-xs text-blue-200/70 leading-relaxed">
                        Maître Zeus, chaque donnée saisie ici impacte instantanément le
                        <span className="text-blue-400 font-bold"> Ticker Financier </span>
                        et le score de performance de l'équipe sélectionnée.
                    </p>
                </div>
            </header>

            <main>
                <HandoverForm />
            </main>

            <footer className="max-w-2xl mx-auto mt-8 text-center">
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                    Système de Contrôle Zeus v1.0 • Sécurisé par Antigravity
                </p>
            </footer>
        </div>
    );
}
