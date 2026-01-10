"use client";

import React, { useState, useEffect, useTransition } from 'react';
import Link from 'next/link';
import {
    Diamond, TrendingUp, Users, DollarSign, Award, AlertTriangle,
    ChevronRight, Activity, Target, Zap, Crown, Star, ArrowUp, ArrowDown,
    Trophy, Flame, Shield, Eye, FileText, ClipboardCheck, Settings, Send, Loader2, Save, Edit2,
    AlertOctagon, Bell, Clock, Calendar, ShieldAlert, UserCheck, ClipboardList, Scale, CheckCircle2, XCircle
} from 'lucide-react';
import { getDepartments, updateKPI } from '@/lib/actions/teamsKpis';
import { createAttendance, getPendingAttendances, validateAttendance, getAttendanceStats } from '@/lib/actions/attendance';
import { getPendingDisputes, resolveDispute, getDisputeStats } from '@/lib/actions/disputes';
import { getAgentsByTeam } from '@/lib/actions/hr';

// ═══════════════════════════════════════════════════════════════
// ANTI-THEFT SYSTEM - Valeurs suspectes
// ═══════════════════════════════════════════════════════════════
interface SuspiciousEntry {
    id: string;
    kpiName: string;
    team: string;
    reportedValue: number;
    expectedRange: { min: number; max: number };
    deviation: number; // % above expected
    timestamp: string;
    status: 'SUSPICIOUS_HIGH' | 'SUSPICIOUS_LOW' | 'CONFIRMED_THEFT' | 'CLEARED';
    severity: 'warning' | 'critical';
}

const SUSPICIOUS_ENTRIES: SuspiciousEntry[] = [
    { id: 's1', kpiName: 'Diesel Consommé', team: 'Équipe Zulu', reportedValue: 4500, expectedRange: { min: 1000, max: 2000 }, deviation: 125, timestamp: '2026-01-10 05:30', status: 'SUSPICIOUS_HIGH', severity: 'critical' },
    { id: 's2', kpiName: 'Explosifs Utilisés', team: 'Équipe Bravo', reportedValue: 850, expectedRange: { min: 150, max: 300 }, deviation: 183, timestamp: '2026-01-10 04:15', status: 'SUSPICIOUS_HIGH', severity: 'critical' },
    { id: 's3', kpiName: 'Huile Hydraulique', team: 'Équipe Echo', reportedValue: 320, expectedRange: { min: 50, max: 150 }, deviation: 113, timestamp: '2026-01-09 22:00', status: 'SUSPICIOUS_HIGH', severity: 'warning' },
];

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
    const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'HANDOVER' | 'TARGETS' | 'ALERTS' | 'TERRAIN' | 'VALIDATION'>('DASHBOARD');
    const [isPending, startTransition] = useTransition();
    const [departments, setDepartments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingKPI, setEditingKPI] = useState<string | null>(null);
    const [editValue, setEditValue] = useState<number>(0);
    const [suspiciousAlerts, setSuspiciousAlerts] = useState(SUSPICIOUS_ENTRIES);
    const [pendingAttendances, setPendingAttendances] = useState<any[]>([]);
    const [pendingDisputes, setPendingDisputes] = useState<any[]>([]);
    const [attendanceStats, setAttendanceStats] = useState<any>(null);
    const [disputeStats, setDisputeStats] = useState<any>(null);
    const [showHandoverForm, setShowHandoverForm] = useState(false);
    const [critiqueComments, setCritiqueComments] = useState('');

    // Pointage Digital - États
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [teamAgents, setTeamAgents] = useState<any[]>([]);
    const [pointageStatus, setPointageStatus] = useState<Record<string, 'PRESENT' | 'ABSENT' | null>>({});
    const [loadingAgents, setLoadingAgents] = useState(false);

    // Load data from DB
    useEffect(() => {
        async function loadData() {
            try {
                const [deptData, attendanceData, disputeData, attStats, dispStats] = await Promise.all([
                    getDepartments(),
                    getPendingAttendances(),
                    getPendingDisputes(),
                    getAttendanceStats(),
                    getDisputeStats(),
                ]);
                setDepartments(deptData);
                setPendingAttendances(attendanceData);
                setPendingDisputes(disputeData);
                setAttendanceStats(attStats);
                setDisputeStats(dispStats);
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Ticker Animation
    useEffect(() => {
        const interval = setInterval(() => {
            setTickerPosition(prev => (prev + 1) % (FINANCIAL_TICKER.length * 100));
        }, 50);
        return () => clearInterval(interval);
    }, []);

    // Charger agents quand team sélectionnée
    useEffect(() => {
        if (selectedTeamId) {
            setLoadingAgents(true);
            getAgentsByTeam(selectedTeamId)
                .then((agents) => {
                    setTeamAgents(agents);
                    // Initialiser pointage à null
                    const initialStatus: Record<string, null> = {};
                    agents.forEach((a: any) => { initialStatus[a.id] = null; });
                    setPointageStatus(initialStatus);
                })
                .finally(() => setLoadingAgents(false));
        } else {
            setTeamAgents([]);
            setPointageStatus({});
        }
    }, [selectedTeamId]);

    // Toggle pointage
    const togglePointage = (agentId: string, status: 'PRESENT' | 'ABSENT') => {
        setPointageStatus(prev => ({
            ...prev,
            [agentId]: prev[agentId] === status ? null : status
        }));
    };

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
                        {/* TAB BUTTONS */}
                        <div className="flex items-center bg-slate-800/50 rounded-xl p-1">
                            <button
                                onClick={() => setActiveTab('DASHBOARD')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'DASHBOARD' ? 'bg-amber-500 text-white' : 'text-white/60 hover:text-white'}`}
                            >
                                <Activity size={16} /> Dashboard
                            </button>
                            <button
                                onClick={() => setActiveTab('TERRAIN')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 relative ${activeTab === 'TERRAIN' ? 'bg-blue-500 text-white' : 'text-white/60 hover:text-white'}`}
                            >
                                <UserCheck size={16} /> Terrain
                            </button>
                            <button
                                onClick={() => setActiveTab('VALIDATION')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 relative ${activeTab === 'VALIDATION' ? 'bg-purple-500 text-white' : 'text-white/60 hover:text-white'}`}
                            >
                                <Scale size={16} /> Validation
                                {(pendingAttendances.length > 0 || pendingDisputes.length > 0) && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                                        {pendingAttendances.length + pendingDisputes.length}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab('TARGETS')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'TARGETS' ? 'bg-emerald-500 text-white' : 'text-white/60 hover:text-white'}`}
                            >
                                <Target size={16} /> Cibles
                            </button>
                            <button
                                onClick={() => setActiveTab('ALERTS')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 relative ${activeTab === 'ALERTS' ? 'bg-red-500 text-white' : 'text-white/60 hover:text-white'}`}
                            >
                                <AlertOctagon size={16} /> Anti-Theft
                                {suspiciousAlerts.filter(a => a.status === 'SUSPICIOUS_HIGH').length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                                        {suspiciousAlerts.filter(a => a.status === 'SUSPICIOUS_HIGH').length}
                                    </span>
                                )}
                            </button>
                        </div>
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

            {/* FINANCIAL GAUGES */}
            <div className="bg-slate-900/80 border-b border-white/5 px-8 py-4">
                <div className="flex items-center gap-6">
                    <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 rounded-xl shrink-0">
                        <span className="text-[10px] font-black uppercase tracking-widest">💰 INDICATEURS</span>
                    </div>
                    <div className="flex-1 flex items-center gap-4">
                        {FINANCIAL_TICKER.map((item) => {
                            const maxAmount = 3500;
                            const percentage = Math.min(100, (Math.abs(item.amount) / maxAmount) * 100);
                            return (
                                <div key={item.id} className="flex items-center gap-3 flex-1">
                                    <div className="flex flex-col items-center">
                                        <span className={`text-[9px] font-black ${item.type === 'gain' ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {item.category}
                                        </span>
                                        <div className="w-4 h-16 bg-slate-700 rounded-full overflow-hidden flex flex-col-reverse">
                                            <div
                                                className={`w-full rounded-full transition-all ${item.type === 'gain' ? 'bg-gradient-to-t from-emerald-500 to-emerald-400' : 'bg-gradient-to-t from-red-500 to-red-400'}`}
                                                style={{ height: `${percentage}%` }}
                                            />
                                        </div>
                                        <span className={`text-[10px] font-black mt-1 ${item.type === 'gain' ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {item.type === 'gain' ? '+' : ''}${(item.amount / 1000).toFixed(1)}k
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className={`px-6 py-3 rounded-2xl shrink-0 font-black text-lg ${netResult >= 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                        NET: {netResult >= 0 ? '+' : ''}${netResult.toLocaleString()}
                    </div>
                </div>
            </div>

            <main className="p-8 max-w-[1800px] mx-auto space-y-8">
                {activeTab === 'DASHBOARD' && (
                    <>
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
                    </>
                )}

                {/* HANDOVER TAB */}
                {activeTab === 'HANDOVER' && (
                    <section className="space-y-6">
                        {/* HEADER + NEW HANDOVER */}
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                📋 Digital Handover
                            </h2>
                            <div className="flex gap-3">
                                <Link
                                    href="/teams-kpis"
                                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-sm font-bold flex items-center gap-2 transition"
                                >
                                    <Settings size={16} />
                                    Configurer KPIs
                                </Link>
                                <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold flex items-center gap-2 transition">
                                    <FileText size={16} />
                                    Nouveau Handover
                                </button>
                            </div>
                        </div>

                        {/* STATS */}
                        <div className="grid grid-cols-3 gap-6">
                            <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
                                <p className="text-[10px] text-white/50 font-black uppercase mb-2">Dernier Handover</p>
                                <p className="font-bold text-white">Shift A → Shift B</p>
                                <p className="text-xs text-white/50 mt-1">Aujourd'hui, 06:00</p>
                                <div className="flex gap-2 mt-3">
                                    <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-bold">✓ Validé</span>
                                </div>
                            </div>
                            <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
                                <p className="text-[10px] text-white/50 font-black uppercase mb-2">En Attente</p>
                                <p className="text-3xl font-black text-amber-400">2</p>
                                <p className="text-xs text-white/50 mt-1">Handovers à valider</p>
                            </div>
                            <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
                                <p className="text-[10px] text-white/50 font-black uppercase mb-2">Impact Financier</p>
                                <p className="text-2xl font-black text-emerald-400">+$12,450</p>
                                <p className="text-xs text-white/50 mt-1">Cette semaine</p>
                            </div>
                        </div>

                        {/* DYNAMIC HANDOVER FORM PREVIEW */}
                        <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/20 rounded-3xl p-6">
                            <h3 className="text-sm font-black text-white/80 mb-4 flex items-center gap-2">
                                <ClipboardCheck size={16} /> Formulaire Handover (basé sur Teams KPIs)
                            </h3>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="text-[10px] font-bold text-white/50 uppercase block mb-1">Tonnage Extrait</label>
                                    <div className="flex items-center gap-2">
                                        <input type="number" placeholder="0" className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
                                        <span className="text-xs text-white/50">tonnes</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-white/50 uppercase block mb-1">Rendement Machine</label>
                                    <div className="flex items-center gap-2">
                                        <input type="number" placeholder="0" className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
                                        <span className="text-xs text-white/50">%</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-white/50 uppercase block mb-1">Consommation Diesel</label>
                                    <div className="flex items-center gap-2">
                                        <input type="number" placeholder="0" className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
                                        <span className="text-xs text-white/50">litres</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-white/50 uppercase block mb-1">Heures Productives</label>
                                    <div className="flex items-center gap-2">
                                        <input type="number" placeholder="0" className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
                                        <span className="text-xs text-white/50">heures</span>
                                    </div>
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="text-[10px] font-bold text-white/50 uppercase block mb-1">Notes / Observations</label>
                                <textarea placeholder="Observations importantes pour l'équipe suivante..." className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 h-20 resize-none" />
                            </div>
                            <div className="flex gap-3">
                                <button className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold transition">
                                    Brouillon
                                </button>
                                <button className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition flex items-center justify-center gap-2">
                                    <Send size={16} />
                                    Soumettre Handover
                                </button>
                            </div>
                        </div>

                        {/* Handover History */}
                        <div className="bg-slate-800/30 rounded-2xl p-4 border border-slate-700/30">
                            <h3 className="text-sm font-black text-white/80 mb-4 flex items-center gap-2">
                                <ClipboardCheck size={16} /> Historique des Handovers
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">✓</span>
                                        <div>
                                            <p className="font-bold text-white text-sm">Shift A → Shift B</p>
                                            <p className="text-[10px] text-white/50">Jean Dupont • Aujourd'hui 06:00</p>
                                        </div>
                                    </div>
                                    <span className="text-emerald-400 font-black text-sm">+$2,450</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center text-emerald-400">✓</span>
                                        <div>
                                            <p className="font-bold text-white text-sm">Shift B → Shift C</p>
                                            <p className="text-[10px] text-white/50">Marie Martin • Hier 14:00</p>
                                        </div>
                                    </div>
                                    <span className="text-emerald-400 font-black text-sm">+$1,890</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                                    <div className="flex items-center gap-3">
                                        <span className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center text-amber-400 animate-pulse">⏳</span>
                                        <div>
                                            <p className="font-bold text-white text-sm">Shift C → Shift A</p>
                                            <p className="text-[10px] text-white/50">Pierre Durand • En attente</p>
                                        </div>
                                    </div>
                                    <button className="px-3 py-1.5 bg-indigo-500 text-white rounded-lg text-xs font-bold hover:bg-indigo-400 transition">
                                        Valider
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* ═══ TAB: TARGETS (Dynamic Targets) ═══ */}
                {activeTab === 'TARGETS' && (
                    <section className="space-y-6">
                        <div className="bg-gradient-to-r from-emerald-500/20 to-green-500/20 border border-emerald-500/30 rounded-3xl p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-emerald-500/20 p-3 rounded-xl">
                                        <Target className="text-emerald-400" size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black">🎯 Cibles Dynamiques</h2>
                                        <p className="text-white/50 text-sm">Modifiez les objectifs KPI par équipe en temps réel</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
                                    <Activity size={14} className="text-emerald-400 animate-pulse" />
                                    <span className="text-emerald-400 text-xs font-black">Connecté DB</span>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                                <span className="ml-3 text-white/60">Chargement des données...</span>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {departments.map((dept: any) => (
                                    <div key={dept.id} className="bg-slate-900/50 border border-white/10 rounded-3xl p-6">
                                        <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                                            {dept.name}
                                        </h3>
                                        {dept.sections.map((section: any) => (
                                            <div key={section.id} className="ml-4 mb-4">
                                                <h4 className="text-sm font-bold text-white/60 mb-3">{section.name}</h4>
                                                <div className="grid grid-cols-2 gap-4">
                                                    {section.teams.map((team: any) => (
                                                        <div key={team.id} className="bg-slate-800/50 border border-white/5 rounded-2xl p-4">
                                                            <div className="flex items-center justify-between mb-3">
                                                                <h5 className="font-black text-white">{team.name}</h5>
                                                                <span className="text-xs text-white/40">{team.members} membres</span>
                                                            </div>
                                                            <div className="space-y-2">
                                                                {team.kpis.slice(0, 4).map((kpi: any) => (
                                                                    <div key={kpi.id} className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg group">
                                                                        <div className="flex-1">
                                                                            <span className="text-xs font-bold text-white/80">{kpi.name}</span>
                                                                            <span className="text-[10px] text-white/40 ml-2">({kpi.unit})</span>
                                                                        </div>
                                                                        {editingKPI === kpi.id ? (
                                                                            <div className="flex items-center gap-2">
                                                                                <input
                                                                                    type="number"
                                                                                    value={editValue}
                                                                                    onChange={(e) => setEditValue(parseFloat(e.target.value) || 0)}
                                                                                    className="w-20 bg-slate-700 border border-emerald-500 rounded px-2 py-1 text-sm font-mono text-white"
                                                                                    autoFocus
                                                                                />
                                                                                <button
                                                                                    onClick={() => {
                                                                                        startTransition(async () => {
                                                                                            await updateKPI(kpi.id, { targetValue: editValue });
                                                                                            const data = await getDepartments();
                                                                                            setDepartments(data);
                                                                                            setEditingKPI(null);
                                                                                        });
                                                                                    }}
                                                                                    disabled={isPending}
                                                                                    className="p-1 bg-emerald-500 rounded text-white hover:bg-emerald-400 transition"
                                                                                >
                                                                                    {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                                                                </button>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-mono font-bold text-emerald-400">{kpi.targetValue}</span>
                                                                                <button
                                                                                    onClick={() => {
                                                                                        setEditingKPI(kpi.id);
                                                                                        setEditValue(kpi.targetValue);
                                                                                    }}
                                                                                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-slate-700 rounded transition"
                                                                                >
                                                                                    <Edit2 size={12} className="text-white/60" />
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {team.kpis.length > 4 && (
                                                                    <p className="text-[10px] text-white/30 text-center">+{team.kpis.length - 4} autres KPIs</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                                {departments.length === 0 && (
                                    <div className="text-center py-12 text-white/40">
                                        <Target size={48} className="mx-auto mb-4 opacity-30" />
                                        <p>Aucun département trouvé. Veuillez d'abord configurer les équipes.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                )}

                {/* ═══ TAB: ALERTS (Anti-Theft System) ═══ */}
                {activeTab === 'ALERTS' && (
                    <section className="space-y-6">
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-3xl p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-red-500/20 p-3 rounded-xl animate-pulse">
                                        <ShieldAlert className="text-red-400" size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black flex items-center gap-2">
                                            🚨 ANTI-THEFT SYSTEM
                                            <span className="text-red-400">VIGILANCE</span>
                                        </h2>
                                        <p className="text-white/50 text-sm">Détection automatique des valeurs suspectes sur consommables</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-3xl font-black text-red-400">{suspiciousAlerts.filter(a => a.status === 'SUSPICIOUS_HIGH').length}</p>
                                        <p className="text-[10px] text-white/40 font-bold uppercase">Alertes Actives</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Alerts List */}
                        <div className="space-y-4">
                            {suspiciousAlerts.map((alert) => (
                                <div
                                    key={alert.id}
                                    className={`rounded-2xl border p-5 transition-all ${alert.severity === 'critical'
                                        ? 'bg-gradient-to-r from-red-500/10 to-red-500/5 border-red-500/40 shadow-lg shadow-red-500/10'
                                        : 'bg-gradient-to-r from-amber-500/10 to-amber-500/5 border-amber-500/30'
                                        }`}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className={`p-3 rounded-xl ${alert.severity === 'critical' ? 'bg-red-500/20' : 'bg-amber-500/20'}`}>
                                                <AlertOctagon className={alert.severity === 'critical' ? 'text-red-400' : 'text-amber-400'} size={24} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-black text-white text-lg">{alert.kpiName}</h3>
                                                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${alert.status === 'SUSPICIOUS_HIGH' ? 'bg-red-500/30 text-red-300' :
                                                        alert.status === 'CONFIRMED_THEFT' ? 'bg-red-600/50 text-white' :
                                                            'bg-emerald-500/30 text-emerald-300'
                                                        }`}>
                                                        {alert.status.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-white/60 text-sm mb-3">{alert.team} • {alert.timestamp}</p>
                                                <div className="flex items-center gap-6">
                                                    <div>
                                                        <p className="text-[10px] text-white/40 uppercase font-bold">Valeur Reportée</p>
                                                        <p className="text-xl font-black text-red-400">{alert.reportedValue.toLocaleString()}</p>
                                                    </div>
                                                    <div className="text-white/30">→</div>
                                                    <div>
                                                        <p className="text-[10px] text-white/40 uppercase font-bold">Plage Attendue</p>
                                                        <p className="text-lg font-bold text-emerald-400">{alert.expectedRange.min} - {alert.expectedRange.max}</p>
                                                    </div>
                                                    <div className="ml-4 px-4 py-2 bg-red-500/20 rounded-xl border border-red-500/30">
                                                        <p className="text-[10px] text-white/40 uppercase font-bold">Déviation</p>
                                                        <p className="text-xl font-black text-red-400">+{alert.deviation}%</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <button
                                                onClick={() => {
                                                    setSuspiciousAlerts(prev => prev.map(a =>
                                                        a.id === alert.id ? { ...a, status: 'CONFIRMED_THEFT' } : a
                                                    ));
                                                }}
                                                className="px-4 py-2 bg-red-500 hover:bg-red-400 text-white rounded-xl text-xs font-black transition flex items-center gap-2"
                                            >
                                                <AlertOctagon size={14} /> Confirmer Vol
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSuspiciousAlerts(prev => prev.map(a =>
                                                        a.id === alert.id ? { ...a, status: 'CLEARED' } : a
                                                    ));
                                                }}
                                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-2"
                                            >
                                                <Shield size={14} /> Libérer
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {suspiciousAlerts.filter(a => a.status === 'SUSPICIOUS_HIGH').length === 0 && (
                                <div className="text-center py-12 bg-slate-900/50 rounded-3xl border border-white/5">
                                    <Shield size={48} className="mx-auto mb-4 text-emerald-400 opacity-50" />
                                    <p className="text-white/60 font-bold">Aucune alerte suspecte active</p>
                                    <p className="text-white/30 text-sm">Le système surveille les consommables en temps réel</p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* ═══ TAB: TERRAIN (Superviseur - Pointage + Critique) ═══ */}
                {activeTab === 'TERRAIN' && (
                    <section className="space-y-6">
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-3xl p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-blue-500/20 p-3 rounded-xl">
                                        <UserCheck className="text-blue-400" size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black flex items-center gap-2">
                                            👷 SUPERVISEUR TERRAIN
                                        </h2>
                                        <p className="text-white/50 text-sm">Workflow complet: Pointage → Critique Sortant → Rapport Handover</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="px-3 py-1 bg-blue-500/20 rounded-xl text-blue-400 text-xs font-bold">1. Pointage</span>
                                    <ChevronRight size={16} className="text-white/30" />
                                    <span className="px-3 py-1 bg-amber-500/20 rounded-xl text-amber-400 text-xs font-bold">2. Critique</span>
                                    <ChevronRight size={16} className="text-white/30" />
                                    <span className="px-3 py-1 bg-indigo-500/20 rounded-xl text-indigo-400 text-xs font-bold">3. Handover</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {/* Pointage Digital - AGENTS RÉELS */}
                            <div className="bg-slate-900/50 border border-blue-500/30 rounded-3xl p-5">
                                <h3 className="text-lg font-black text-white mb-3 flex items-center gap-2">
                                    <ClipboardList size={20} className="text-blue-400" />
                                    📋 Pointage Digital
                                </h3>

                                {/* Sélecteur d'équipe */}
                                <div className="mb-4">
                                    <label className="text-xs text-white/50 block mb-2">Sélectionner équipe</label>
                                    <select
                                        value={selectedTeamId || ''}
                                        onChange={(e) => setSelectedTeamId(e.target.value || null)}
                                        className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm"
                                    >
                                        <option value="">-- Choisir une équipe --</option>
                                        {departments.flatMap((dept: any) =>
                                            dept.sections?.flatMap((section: any) =>
                                                section.teams?.map((team: any) => (
                                                    <option key={team.id} value={team.id}>
                                                        {team.name} ({team.members} agents)
                                                    </option>
                                                ))
                                            ) || []
                                        )}
                                    </select>
                                </div>

                                {/* Liste des agents */}
                                {loadingAgents ? (
                                    <div className="text-center py-8">
                                        <Loader2 className="animate-spin mx-auto text-blue-400" size={24} />
                                        <p className="text-white/40 text-xs mt-2">Chargement agents...</p>
                                    </div>
                                ) : selectedTeamId && teamAgents.length > 0 ? (
                                    <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                        {teamAgents.map((agent: any) => (
                                            <div key={agent.id} className={`flex items-center justify-between p-2 rounded-lg transition ${pointageStatus[agent.id] === 'PRESENT' ? 'bg-emerald-500/20 border border-emerald-500/30' :
                                                    pointageStatus[agent.id] === 'ABSENT' ? 'bg-red-500/20 border border-red-500/30' :
                                                        'bg-slate-800/50'
                                                }`}>
                                                <div className="flex-1">
                                                    <span className="text-sm text-white font-medium">{agent.lastName} {agent.firstName}</span>
                                                    <span className="text-[10px] text-white/40 ml-2">{agent.matricule}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={() => togglePointage(agent.id, 'PRESENT')}
                                                        className={`p-1.5 rounded-lg transition ${pointageStatus[agent.id] === 'PRESENT'
                                                                ? 'bg-emerald-500 text-white'
                                                                : 'bg-emerald-500/20 hover:bg-emerald-500/40'
                                                            }`}
                                                    >
                                                        <CheckCircle2 size={14} className={pointageStatus[agent.id] === 'PRESENT' ? 'text-white' : 'text-emerald-400'} />
                                                    </button>
                                                    <button
                                                        onClick={() => togglePointage(agent.id, 'ABSENT')}
                                                        className={`p-1.5 rounded-lg transition ${pointageStatus[agent.id] === 'ABSENT'
                                                                ? 'bg-red-500 text-white'
                                                                : 'bg-red-500/20 hover:bg-red-500/40'
                                                            }`}
                                                    >
                                                        <XCircle size={14} className={pointageStatus[agent.id] === 'ABSENT' ? 'text-white' : 'text-red-400'} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : selectedTeamId ? (
                                    <div className="text-center py-6 text-white/40">
                                        <Users className="mx-auto mb-2 opacity-30" size={32} />
                                        <p className="text-xs">Aucun agent dans cette équipe</p>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 text-white/40">
                                        <Users className="mx-auto mb-2 opacity-30" size={32} />
                                        <p className="text-xs">Sélectionnez une équipe</p>
                                    </div>
                                )}

                                {/* Compteur et bouton soumettre */}
                                {selectedTeamId && teamAgents.length > 0 && (
                                    <div className="mt-4 pt-3 border-t border-white/10">
                                        <div className="flex items-center justify-between mb-3 text-xs">
                                            <span className="text-emerald-400 font-bold">
                                                ✓ {Object.values(pointageStatus).filter(s => s === 'PRESENT').length} Présents
                                            </span>
                                            <span className="text-red-400 font-bold">
                                                ✗ {Object.values(pointageStatus).filter(s => s === 'ABSENT').length} Absents
                                            </span>
                                            <span className="text-white/40">
                                                {Object.values(pointageStatus).filter(s => s === null).length} Non pointés
                                            </span>
                                        </div>
                                        <button
                                            disabled={Object.values(pointageStatus).some(s => s === null)}
                                            className="w-full py-2 bg-blue-500 hover:bg-blue-400 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition"
                                        >
                                            Valider Pointage →
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Zone Critique (Entrant) */}
                            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-6">
                                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                                    <AlertTriangle size={20} className="text-amber-400" />
                                    ⚖️ Zone Critique (Entrant)
                                </h3>
                                <p className="text-white/50 text-sm mb-4">Vérifiez les données du superviseur sortant</p>

                                {/* Mock handover to review */}
                                <div className="space-y-3">
                                    <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl">
                                        <div className="flex items-center justify-between mb-3">
                                            <h4 className="font-bold text-amber-400">Handover Shift A → B</h4>
                                            <span className="px-2 py-1 bg-amber-500/20 rounded-lg text-[10px] font-black text-amber-400">EN ATTENTE</span>
                                        </div>
                                        <p className="text-white/50 text-xs mb-3">Soumis par: Jean Dupont • 06:00</p>

                                        {/* KPI to review */}
                                        <div className="space-y-2 mb-3">
                                            <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg">
                                                <span className="text-xs text-white/60">Production (tonnes)</span>
                                                <span className="font-mono font-bold text-white">847</span>
                                            </div>
                                            <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg">
                                                <span className="text-xs text-white/60">Diesel (litres)</span>
                                                <span className="font-mono font-bold text-amber-400">2,450</span>
                                            </div>
                                        </div>

                                        {/* Zone Commentaires */}
                                        <div className="mb-3">
                                            <label className="text-[10px] text-white/50 block mb-1">Commentaires / Observations</label>
                                            <textarea
                                                value={critiqueComments}
                                                onChange={(e) => setCritiqueComments(e.target.value)}
                                                className="w-full bg-slate-900/50 border border-white/10 rounded-lg p-2 text-xs text-white resize-none h-14"
                                                placeholder="Vos observations sur le handover sortant..."
                                            ></textarea>
                                        </div>

                                        <div className="flex gap-2">
                                            <button className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1">
                                                <CheckCircle2 size={14} /> Valider
                                            </button>
                                            <button className="flex-1 py-2 bg-red-500 hover:bg-red-400 text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1">
                                                <AlertTriangle size={14} /> Contester
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. Mon Handover (Rapport) */}
                            <div className="bg-slate-900/50 border border-indigo-500/30 rounded-3xl p-5">
                                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                                    <FileText size={20} className="text-indigo-400" />
                                    📝 Mon Handover
                                </h3>
                                <p className="text-white/50 text-xs mb-4">Remplissez votre rapport de fin de shift</p>

                                <div className="space-y-3">
                                    {/* KPI Inputs */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-white/60">Production (T)</span>
                                            <input type="number" className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-xs text-white font-mono text-right" placeholder="0" />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-white/60">Diesel (L)</span>
                                            <input type="number" className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-xs text-white font-mono text-right" placeholder="0" />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-white/60">Explosifs (kg)</span>
                                            <input type="number" className="w-20 bg-slate-800 border border-white/10 rounded px-2 py-1 text-xs text-white font-mono text-right" placeholder="0" />
                                        </div>
                                    </div>

                                    {/* Auto-évaluation */}
                                    <div>
                                        <label className="text-xs text-white/60 block mb-1">Auto-évaluation / Notes</label>
                                        <textarea
                                            className="w-full bg-slate-800 border border-white/10 rounded-lg p-2 text-xs text-white resize-none h-16"
                                            placeholder="Décrivez votre shift, alertes, recommandations..."
                                        ></textarea>
                                    </div>

                                    {/* Score auto */}
                                    <div className="flex items-center justify-between p-2 bg-indigo-500/10 rounded-lg">
                                        <span className="text-xs text-white/60">Impact Financier Estimé</span>
                                        <span className="font-mono font-bold text-emerald-400">+$1,250</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setShowHandoverForm(true)}
                                    className="w-full mt-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
                                >
                                    <Send size={14} /> Soumettre Handover
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* ═══ TAB: VALIDATION (Coordinateur QA/QC) ═══ */}
                {activeTab === 'VALIDATION' && (
                    <section className="space-y-6">
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-3xl p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-purple-500/20 p-3 rounded-xl">
                                        <Scale className="text-purple-400" size={28} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black flex items-center gap-2">
                                            ⚖️ COORDINATEUR QA/QC
                                        </h2>
                                        <p className="text-white/50 text-sm">Validation Comptages + Arbitrage Conflits</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-center px-4 py-2 bg-slate-800/50 rounded-xl">
                                        <p className="text-2xl font-black text-blue-400">{pendingAttendances.length}</p>
                                        <p className="text-[9px] text-white/40 font-bold">POINTAGES</p>
                                    </div>
                                    <div className="text-center px-4 py-2 bg-slate-800/50 rounded-xl">
                                        <p className="text-2xl font-black text-red-400">{pendingDisputes.length}</p>
                                        <p className="text-[9px] text-white/40 font-bold">CONFLITS</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            {/* Validation Comptages */}
                            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-6">
                                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                                    <ClipboardCheck size={20} className="text-blue-400" />
                                    📊 Validation Comptages
                                </h3>

                                {pendingAttendances.length > 0 ? (
                                    <div className="space-y-3">
                                        {pendingAttendances.map((att: any) => (
                                            <div key={att.id} className="p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-bold text-white">{att.team?.name || 'Équipe'}</h4>
                                                    <span className="text-xs text-white/40">{att.shiftType}</span>
                                                </div>
                                                <div className="flex items-center gap-4 mb-3">
                                                    <div className="text-center">
                                                        <p className="text-lg font-black text-emerald-400">{att.totalPresent}</p>
                                                        <p className="text-[9px] text-white/40">Présents</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="text-lg font-black text-red-400">{att.totalAbsent}</p>
                                                        <p className="text-[9px] text-white/40">Absents</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => startTransition(async () => {
                                                            await validateAttendance(att.id, 'Coordinateur');
                                                            const data = await getPendingAttendances();
                                                            setPendingAttendances(data);
                                                        })}
                                                        disabled={isPending}
                                                        className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-xs font-bold transition"
                                                    >
                                                        {isPending ? <Loader2 size={14} className="animate-spin mx-auto" /> : '✓ Valider'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-white/40">
                                        <CheckCircle2 size={40} className="mx-auto mb-2 opacity-30" />
                                        <p>Aucun pointage en attente</p>
                                    </div>
                                )}
                            </div>

                            {/* Gestion Conflits */}
                            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-6">
                                <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                                    <AlertTriangle size={20} className="text-red-400" />
                                    ⚔️ Gestion Conflits
                                </h3>

                                {pendingDisputes.length > 0 ? (
                                    <div className="space-y-3">
                                        {pendingDisputes.map((dispute: any) => (
                                            <div key={dispute.id} className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-bold text-white">{dispute.contestedKpi}</h4>
                                                    <span className={`px-2 py-0.5 rounded text-[9px] font-black ${dispute.severity === 'CRITICAL' ? 'bg-red-500/30 text-red-300' :
                                                        dispute.severity === 'MAJOR' ? 'bg-orange-500/30 text-orange-300' :
                                                            'bg-amber-500/30 text-amber-300'
                                                        }`}>{dispute.severity}</span>
                                                </div>
                                                <p className="text-white/50 text-xs mb-2">Par: {dispute.raisedBy}</p>
                                                <div className="flex items-center gap-4 mb-3 text-sm">
                                                    <div>
                                                        <span className="text-white/40">Sortant: </span>
                                                        <span className="text-amber-400 font-bold">{dispute.originalValue}</span>
                                                    </div>
                                                    <span className="text-white/20">vs</span>
                                                    <div>
                                                        <span className="text-white/40">Entrant: </span>
                                                        <span className="text-blue-400 font-bold">{dispute.contestedValue}</span>
                                                    </div>
                                                </div>
                                                <p className="text-white/60 text-xs mb-3 italic">"{dispute.reason}"</p>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => startTransition(async () => {
                                                            await resolveDispute(dispute.id, {
                                                                resolution: 'APPROVED_INCOMING',
                                                                resolvedBy: 'Coordinateur'
                                                            });
                                                            const data = await getPendingDisputes();
                                                            setPendingDisputes(data);
                                                        })}
                                                        disabled={isPending}
                                                        className="flex-1 py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-xl text-[10px] font-bold transition"
                                                    >
                                                        Approuver Entrant
                                                    </button>
                                                    <button
                                                        onClick={() => startTransition(async () => {
                                                            await resolveDispute(dispute.id, {
                                                                resolution: 'MAINTAINED_OUTGOING',
                                                                resolvedBy: 'Coordinateur'
                                                            });
                                                            const data = await getPendingDisputes();
                                                            setPendingDisputes(data);
                                                        })}
                                                        disabled={isPending}
                                                        className="flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-white rounded-xl text-[10px] font-bold transition"
                                                    >
                                                        Maintenir Sortant
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-white/40">
                                        <Scale size={40} className="mx-auto mb-2 opacity-30" />
                                        <p>Aucun conflit à arbitrer</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                )}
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

            {/* ═══ MODAL: FORMULAIRE HANDOVER ═══ */}
            {showHandoverForm && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8">
                    <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center">
                                    <FileText className="text-indigo-400" size={24} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-white">📋 Nouveau Handover</h2>
                                    <p className="text-white/50 text-sm">Remplissez votre rapport de fin de shift</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowHandoverForm(false)}
                                className="p-2 hover:bg-slate-800 rounded-xl transition"
                            >
                                <XCircle className="text-white/50" size={24} />
                            </button>
                        </div>

                        {/* Team & Shift Selection */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="text-xs text-white/60 block mb-2">Équipe</label>
                                <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm">
                                    <option>Équipe Alpha</option>
                                    <option>Équipe Bravo</option>
                                    <option>Équipe Delta</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs text-white/60 block mb-2">Shift</label>
                                <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white text-sm">
                                    <option>Shift A → Shift B</option>
                                    <option>Shift B → Shift C</option>
                                    <option>Shift C → Shift A</option>
                                </select>
                            </div>
                        </div>

                        {/* KPIs Grid */}
                        <div className="mb-6">
                            <label className="text-xs text-white/60 block mb-3">📊 Données de Production</label>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Production (tonnes)</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Diesel (litres)</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Explosifs (kg)</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Huile (litres)</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Heures Machine</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                                <div className="p-4 bg-slate-800/50 rounded-xl">
                                    <label className="text-[10px] text-white/40 block mb-2">Incidents HSE</label>
                                    <input type="number" className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-lg" placeholder="0" />
                                </div>
                            </div>
                        </div>

                        {/* Auto-évaluation */}
                        <div className="mb-6">
                            <label className="text-xs text-white/60 block mb-2">💬 Auto-évaluation & Notes</label>
                            <textarea
                                className="w-full bg-slate-800 border border-white/10 rounded-xl p-4 text-white resize-none h-24"
                                placeholder="Décrivez le déroulement de votre shift, les alertes éventuelles, recommandations pour l'équipe suivante..."
                            ></textarea>
                        </div>

                        {/* Impact Preview */}
                        <div className="flex items-center justify-between p-4 bg-indigo-500/10 rounded-xl mb-6">
                            <span className="text-white/60">Impact Financier Estimé</span>
                            <span className="text-2xl font-black text-emerald-400">+$1,250</span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowHandoverForm(false)}
                                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => {
                                    // TODO: Submit handover
                                    alert('Handover soumis avec succès!');
                                    setShowHandoverForm(false);
                                }}
                                className="flex-1 py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl font-bold transition flex items-center justify-center gap-2"
                            >
                                <Send size={18} /> Soumettre Handover
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
