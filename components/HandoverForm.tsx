"use client";

import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Save, AlertTriangle, Fuel, Target, CheckCircle } from 'lucide-react';
import { publishHandover } from '@/lib/dataPublishing';

// Mock des équipes
const TEAMS = [
    { id: 'alpha', name: 'Équipe Alpha', dept: 'Extraction' },
    { id: 'delta', name: 'Équipe Delta', dept: 'Raffinerie' },
    { id: 'gamma', name: 'Équipe Gamma', dept: 'Process' },
    { id: 'zulu', name: 'Équipe Zulu', dept: 'Transport' },
];

export default function HandoverForm() {
    const [formData, setFormData] = useState({
        teamId: 'alpha',
        shift: 'day',
        tonnageTarget: 850,
        tonnageAchieved: '',
        fuelBudget: 2500,
        fuelUsed: '',
        incidents: '',
        ppeViolations: 0,
        lateArrivals: 0,
    });

    const [showSuccess, setShowSuccess] = useState(false);
    const [lastScore, setLastScore] = useState<number | null>(null);
    const [lastImpact, setLastImpact] = useState<number | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const tonnage = parseFloat(formData.tonnageAchieved as string) || 0;
        const fuel = parseFloat(formData.fuelUsed as string) || 0;

        try {
            // Appel au module de publication ASSETFORCE
            const result = await publishHandover({
                teamId: formData.teamId,
                shift: formData.shift,
                tonnage: tonnage,
                fuelUsed: fuel,
                incidents: formData.incidents || 'Aucun'
            });

            // Calcul des scores locaux pour affichage
            const capacity = Math.min(100, Math.round((tonnage / formData.tonnageTarget) * 100));
            const efficiency = Math.max(0, 100 - Math.round(((fuel - formData.fuelBudget) / formData.fuelBudget) * 50));
            const discipline = Math.max(0, 100 - (formData.ppeViolations * 10) - (formData.lateArrivals * 5));
            const compliance = formData.incidents ? 70 : 100;
            const overall = Math.round((capacity * 0.3) + (efficiency * 0.25) + (discipline * 0.25) + (compliance * 0.2));

            // Sauvegarder dans localStorage
            const newHandover = {
                id: `HN-${Date.now()}`,
                date: new Date().toISOString().split('T')[0],
                ...formData,
                tonnageAchieved: tonnage,
                fuelUsed: fuel,
                scores: { capacity, efficiency, discipline, compliance, overall },
                status: 'VALIDATED',
                createdAt: new Date().toISOString(),
            };

            const existing = JSON.parse(localStorage.getItem('assetforce_handovers') || '[]');
            localStorage.setItem('assetforce_handovers', JSON.stringify([newHandover, ...existing]));

            // Dispatch event pour le Ticker Financier
            window.dispatchEvent(new CustomEvent('handover-submitted', { detail: newHandover }));

            setLastScore(result.newScore);
            setLastImpact(result.impact$);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 4000);

            // Reset form
            setFormData({
                ...formData,
                tonnageAchieved: '',
                fuelUsed: '',
                incidents: '',
                ppeViolations: 0,
                lateArrivals: 0,
            });

        } catch (err) {
            console.error("Erreur publication:", err);
            alert("⚠️ Erreur de liaison PostgreSQL - Mode simulation actif");
        }
    };

    return (
        <div className="bg-slate-900 border border-white/10 rounded-[32px] p-8 max-w-2xl mx-auto shadow-2xl relative overflow-hidden">
            {/* Success Overlay */}
            {showSuccess && (
                <div className="absolute inset-0 bg-slate-900/95 z-10 flex flex-col items-center justify-center gap-4 animate-pulse">
                    <CheckCircle size={64} className="text-emerald-400" />
                    <p className="text-2xl font-black text-white">Succès Zeus !</p>
                    <div className={`text-5xl font-black ${lastScore && lastScore >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {lastScore}%
                    </div>
                    <div className={`text-2xl font-black ${lastImpact && lastImpact >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        Impact: {lastImpact && lastImpact >= 0 ? '+' : ''}${lastImpact?.toLocaleString()}
                    </div>
                    <p className="text-sm text-slate-500">Injecté dans ASSETFORCE & Ticker Financier</p>
                </div>
            )}

            <div className="flex items-center gap-4 mb-8">
                <div className="bg-blue-500/20 p-3 rounded-2xl">
                    <ClipboardCheck className="text-blue-400" size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-white">Digital Handover Note</h2>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Source de Vérité AssetForce</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase">Équipe</label>
                        <select
                            value={formData.teamId}
                            onChange={(e) => setFormData({ ...formData, teamId: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500"
                        >
                            {TEAMS.map(t => (
                                <option key={t.id} value={t.id}>{t.name} - {t.dept}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase">Shift</label>
                        <select
                            value={formData.shift}
                            onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500"
                        >
                            <option value="day">Jour (06h - 18h)</option>
                            <option value="night">Nuit (18h - 06h)</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2">
                        <Target size={12} className="text-blue-400" /> Tonnage Réalisé (Tonnes)
                        <span className="text-slate-600">- Cible: {formData.tonnageTarget}T</span>
                    </label>
                    <input
                        type="number"
                        placeholder="Ex: 847"
                        value={formData.tonnageAchieved}
                        onChange={(e) => setFormData({ ...formData, tonnageAchieved: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-blue-500"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2">
                        <Fuel size={12} className="text-amber-400" /> Carburant Consommé (Litres)
                        <span className="text-slate-600">- Budget: {formData.fuelBudget}L</span>
                    </label>
                    <input
                        type="number"
                        placeholder="Ex: 1200"
                        value={formData.fuelUsed}
                        onChange={(e) => setFormData({ ...formData, fuelUsed: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-amber-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-red-400 uppercase">Violations EPI</label>
                        <input
                            type="number"
                            min="0"
                            value={formData.ppeViolations}
                            onChange={(e) => setFormData({ ...formData, ppeViolations: parseInt(e.target.value) || 0 })}
                            className="w-full bg-slate-800 border border-red-500/30 rounded-xl p-3 text-white font-bold outline-none focus:border-red-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-orange-400 uppercase">Retards</label>
                        <input
                            type="number"
                            min="0"
                            value={formData.lateArrivals}
                            onChange={(e) => setFormData({ ...formData, lateArrivals: parseInt(e.target.value) || 0 })}
                            className="w-full bg-slate-800 border border-orange-500/30 rounded-xl p-3 text-white font-bold outline-none focus:border-orange-500"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-black text-red-400 uppercase flex items-center gap-2">
                        <AlertTriangle size={12} /> Incidents ou Retards
                    </label>
                    <textarea
                        placeholder="Décrivez les goulots d'étranglement..."
                        value={formData.incidents}
                        onChange={(e) => setFormData({ ...formData, incidents: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white font-bold outline-none focus:border-red-500 h-24 resize-none"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-3 uppercase text-sm tracking-widest"
                >
                    <Save size={18} /> Valider la Passation
                </button>
            </form>
        </div>
    );
}
