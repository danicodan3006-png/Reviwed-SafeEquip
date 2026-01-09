"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Diamond, TrendingUp, Users, DollarSign, Award, AlertTriangle,
    ChevronRight, Activity, Target, Zap, Crown, Star, ArrowUp, ArrowDown,
    Trophy, Flame, Shield, Eye
} from 'lucide-react';

// Financial Ticker Data
const FINANCIAL_TICKER = [
    { id: 1, type: 'gain', category: 'Capacity', amount: 2450, description: 'Shift A - Cobalt Output +12%', time: '08:32' },
    { id: 2, type: 'loss', category: 'Discipline', amount: -890, description: 'Unauthorized Break - Team Bravo', time: '09:15' },
    { id: 3, type: 'gain', category: 'Efficiency', amount: 1200, description: 'Maintenance Ahead of Schedule', time: '10:45' },
    { id: 4, type: 'loss', category: 'Compliance', amount: -450, description: 'PPE Violation - Zone 3', time: '11:20' },
    { id: 5, type: 'gain', category: 'Capacity', amount: 3100, description: 'Night Shift Record - 847 Tonnes', time: '06:00' },
];

// Leaderboard Data (Wall of Fame & Shame)
const TEAMS_LEADERBOARD = [
    { rank: 1, name: 'Équipe Alpha', dept: 'Extraction', score: 94, trend: 'up', pillars: { capacity: 96, efficiency: 92, discipline: 95, compliance: 93 } },
    { rank: 2, name: 'Équipe Delta', dept: 'Raffinerie', score: 91, trend: 'up', pillars: { capacity: 89, efficiency: 94, discipline: 90, compliance: 91 } },
    { rank: 3, name: 'Équipe Gamma', dept: 'Process', score: 88, trend: 'stable', pillars: { capacity: 85, efficiency: 90, discipline: 88, compliance: 89 } },
    { rank: 4, name: 'Équipe Bravo', dept: 'Maintenance', score: 82, trend: 'down', pillars: { capacity: 80, efficiency: 85, discipline: 78, compliance: 85 } },
    { rank: 5, name: 'Équipe Echo', dept: 'Logistique', score: 78, trend: 'down', pillars: { capacity: 75, efficiency: 80, discipline: 76, compliance: 81 } },
    // Wall of Shame
    { rank: 6, name: 'Équipe Zulu', dept: 'Transport', score: 58, trend: 'down', pillars: { capacity: 55, efficiency: 60, discipline: 52, compliance: 65 }, shame: true },
    { rank: 7, name: 'Équipe Kilo', dept: 'Stockage', score: 45, trend: 'down', pillars: { capacity: 40, efficiency: 48, discipline: 42, compliance: 50 }, shame: true },
];

// 4 Pillars Configuration
const PILLARS = [
    { key: 'capacity', name: 'Capacité', icon: Target, color: 'blue' },
    { key: 'efficiency', name: 'Efficacité', icon: Zap, color: 'emerald' },
    { key: 'discipline', name: 'Discipline', icon: Shield, color: 'amber' },
    { key: 'compliance', name: 'Conformité', icon: Award, color: 'purple' },
];

export default function AssetforcePage() {
    const [tickerPosition, setTickerPosition] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Ticker Animation
    useEffect(() => {
        const interval = setInterval(() => {
            setTickerPosition(prev => (prev + 1) % (FINANCIAL_TICKER.length * 100));
        }, 50);
        return () => clearInterval(interval);
    }, []);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'f' || e.key === 'F') {
                setIsFullscreen(!isFullscreen);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFullscreen]);

    const totalGains = FINANCIAL_TICKER.filter(t => t.type === 'gain').reduce((sum, t) => sum + t.amount, 0);
    const totalLosses = Math.abs(FINANCIAL_TICKER.filter(t => t.type === 'loss').reduce((sum, t) => sum + t.amount, 0));
    const netResult = totalGains - totalLosses;

    return (
        <div className={`min-h-screen bg-slate-950 text-white ${isFullscreen ? 'fixed inset-0 z-[9999]' : ''}`}>
            {/* VISION CEO BANNER */}
            <header className="bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-indigo-600/20 border-b border-white/10 backdrop-blur-sm px-8 py-4">
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-2xl shadow-lg shadow-amber-500/30">
                            <Diamond className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                                💎 ASSETFORCE <span className="text-amber-400">DIAMANT</span>
                            </h1>
                            <p className="text-[10px] text-white/50 font-bold uppercase tracking-[0.3em]">
                                Operational Excellence • Real-Time Accountability
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-white/40 uppercase">Appuyez F pour Plein Écran</span>
                        <Link
                            href="/watchtower"
                            className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 rounded-xl text-sm font-bold transition flex items-center gap-2"
                        >
                            <Eye size={16} /> Watchtower
                        </Link>
                    </div>
                </div>
            </header>

            {/* FINANCIAL TICKER */}
            <div className="bg-slate-900/80 border-b border-white/5 overflow-hidden">
                <div className="flex items-center">
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 shrink-0">
                        <span className="text-[10px] font-black uppercase tracking-widest">💰 TICKER FINANCIER</span>
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <div
                            className="flex gap-8 py-2 animate-marquee whitespace-nowrap"
                            style={{ transform: `translateX(-${tickerPosition}px)` }}
                        >
                            {[...FINANCIAL_TICKER, ...FINANCIAL_TICKER].map((item, idx) => (
                                <span
                                    key={idx}
                                    className={`flex items-center gap-2 text-sm font-bold ${item.type === 'gain' ? 'text-emerald-400' : 'text-red-400'}`}
                                >
                                    {item.type === 'gain' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                    <span className="text-white/60">{item.time}</span>
                                    <span>{item.category}:</span>
                                    <span className="font-black">{item.type === 'gain' ? '+' : ''}${Math.abs(item.amount).toLocaleString()}</span>
                                    <span className="text-white/40">• {item.description}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className={`px-6 py-2 shrink-0 font-black ${netResult >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                        NET: {netResult >= 0 ? '+' : ''}${netResult.toLocaleString()}/shift
                    </div>
                </div>
            </div>

            <main className="p-8 max-w-[1800px] mx-auto space-y-8">
                {/* 4 PILLARS OVERVIEW */}
                <section className="grid grid-cols-4 gap-6">
                    {PILLARS.map((pillar) => {
                        const avgScore = Math.round(
                            TEAMS_LEADERBOARD.reduce((sum, t) => sum + (t.pillars as any)[pillar.key], 0) / TEAMS_LEADERBOARD.length
                        );
                        return (
                            <div key={pillar.key} className="bg-slate-900/50 backdrop-blur border border-white/5 rounded-3xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`w-12 h-12 rounded-xl bg-${pillar.color}-500/20 flex items-center justify-center`}>
                                        <pillar.icon className={`text-${pillar.color}-400`} size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">{pillar.name}</p>
                                        <p className="text-3xl font-black">{avgScore}%</p>
                                    </div>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full bg-gradient-to-r from-${pillar.color}-500 to-${pillar.color}-400 rounded-full transition-all`}
                                        style={{ width: `${avgScore}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </section>

                {/* LEADERBOARD - WALL OF FAME & SHAME */}
                <section className="grid grid-cols-3 gap-8">
                    {/* PODIUM (Top 3) */}
                    <div className="col-span-1 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-3xl p-6">
                        <h2 className="text-lg font-black text-amber-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Trophy size={20} /> Wall of Fame
                        </h2>
                        <div className="space-y-4">
                            {TEAMS_LEADERBOARD.slice(0, 3).map((team, idx) => (
                                <div
                                    key={team.rank}
                                    className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${idx === 0 ? 'bg-gradient-to-r from-amber-500/30 to-orange-500/30 border border-amber-400/50 shadow-lg shadow-amber-500/20' :
                                            idx === 1 ? 'bg-slate-800/50 border border-slate-600/30' :
                                                'bg-slate-800/30'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${idx === 0 ? 'bg-amber-500 text-white' :
                                            idx === 1 ? 'bg-slate-400 text-slate-900' :
                                                'bg-amber-700 text-amber-100'
                                        }`}>
                                        {idx === 0 ? <Crown size={20} /> : team.rank}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-black text-white">{team.name}</p>
                                        <p className="text-[10px] text-white/50">{team.dept}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-amber-400">{team.score}%</p>
                                        {team.trend === 'up' && <ArrowUp size={14} className="text-emerald-400 inline" />}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* FULL RANKING */}
                    <div className="col-span-1 bg-slate-900/50 border border-white/5 rounded-3xl p-6">
                        <h2 className="text-lg font-black text-white/80 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Activity size={20} /> Classement Complet
                        </h2>
                        <div className="space-y-2">
                            {TEAMS_LEADERBOARD.filter(t => !t.shame).map((team) => (
                                <div key={team.rank} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition cursor-pointer">
                                    <span className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center font-black text-sm">{team.rank}</span>
                                    <span className="flex-1 font-bold">{team.name}</span>
                                    <span className={`font-black ${team.score >= 85 ? 'text-emerald-400' : team.score >= 70 ? 'text-amber-400' : 'text-red-400'}`}>
                                        {team.score}%
                                    </span>
                                    <ChevronRight size={16} className="text-white/30" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* WALL OF SHAME */}
                    <div className="col-span-1 bg-gradient-to-br from-red-900/30 to-red-950/50 border border-red-500/20 rounded-3xl p-6">
                        <h2 className="text-lg font-black text-red-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Flame size={20} className="animate-pulse" /> Zone Rouge
                        </h2>
                        <div className="space-y-4">
                            {TEAMS_LEADERBOARD.filter(t => t.shame).map((team) => (
                                <div
                                    key={team.rank}
                                    className="flex items-center gap-4 p-4 rounded-2xl bg-red-950/50 border border-red-500/30 animate-pulse"
                                    style={{ animationDuration: '3s' }}
                                >
                                    <div className="w-10 h-10 rounded-xl bg-red-500/30 flex items-center justify-center">
                                        <AlertTriangle className="text-red-400" size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-black text-red-300">{team.name}</p>
                                        <p className="text-[10px] text-red-400/50">{team.dept}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-red-400">{team.score}%</p>
                                        <span className="text-[9px] font-black bg-red-500/30 text-red-300 px-2 py-0.5 rounded-full">
                                            CRITIQUE
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-[10px] text-red-400/60 mt-4 text-center font-bold">
                            ⚠️ Équipes nécessitant une intervention immédiate
                        </p>
                    </div>
                </section>
            </main>

            {/* CSS Animation */}
            <style jsx>{`
                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 30s linear infinite;
                }
            `}</style>
        </div>
    );
}
