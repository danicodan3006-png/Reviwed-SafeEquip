"use client";

import React, { useState, useMemo } from 'react';
import {
    ShieldAlert, Users, Clock, TrendingUp, AlertTriangle, CheckCircle2,
    XCircle, Eye, FileText, Calendar, Target, Zap, Bell, Activity,
    DollarSign, Timer, Radar, Radio, ChevronRight, Scale, UserCheck,
    ArrowUp, ArrowDown, Hourglass
} from 'lucide-react';
import Link from 'next/link';

// --- 1. TRAINERS HEALTH DATA ---
const TRAINERS = [
    { id: 't1', name: 'Jean-Pierre MUKENDI', role: 'Senior', sessionsCompleted: 24, sessionsPlanned: 28, successRate: 92, fieldPresence: 88, dataUpdated: true, status: 'excellent' },
    { id: 't2', name: 'Marie KABONGO', role: 'Junior', sessionsCompleted: 12, sessionsPlanned: 15, successRate: 85, fieldPresence: 78, dataUpdated: true, status: 'good' },
    { id: 't3', name: 'Patrick KASONGO', role: 'Senior', sessionsCompleted: 18, sessionsPlanned: 22, successRate: 78, fieldPresence: 65, dataUpdated: false, status: 'warning' },
    { id: 't4', name: 'Sophie LUNDA', role: 'Junior', sessionsCompleted: 8, sessionsPlanned: 12, successRate: 62, fieldPresence: 55, dataUpdated: false, status: 'critical' },
];

// --- 2. DRIFT DATA (Budget vs Reality) ---
const DRIFT_DATA = {
    hoursPlanned: 1200,
    hoursConsumed: 1450,
    budgetPlanned: 85000,
    budgetConsumed: 102500,
    driftPercentage: 21,
    status: 'over'
};

// --- 3. PENDING ACTIONS ---
const PENDING_ACTIONS = [
    { id: 'pa1', type: 'non_closure', title: 'Session "LOTO" non clôturée', trainer: 'Sophie LUNDA', hours: 72, critical: true },
    { id: 'pa2', type: 'certificate', title: 'Certificats "Hauteur" non générés (8)', trainer: 'Patrick KASONGO', hours: 56, critical: true },
    { id: 'pa3', type: 'non_closure', title: 'Session "Induction" non finalisée', trainer: 'Marie KABONGO', hours: 24, critical: false },
    { id: 'pa4', type: 'approval', title: 'Demande changement niveau (Jaune→Rouge)', dept: 'Process', hours: 18, critical: false },
    { id: 'pa5', type: 'certificate', title: 'Attestations "Incendie" en attente (5)', trainer: 'Jean-Pierre MUKENDI', hours: 12, critical: false },
];

// --- 4. POLICY CHANGE REQUESTS ---
const POLICY_REQUESTS = [
    { id: 'pr1', course: 'Permis Feu Niveau 2', dept: 'Maintenance', currentLevel: 'yellow', requestedLevel: 'red', requestor: 'Chef Maintenance', reason: 'Incidents récents' },
    { id: 'pr2', course: 'Conduite Défensive', dept: 'Mining', currentLevel: 'blue', requestedLevel: 'yellow', requestor: 'Superviseur Mine', reason: 'Nouveaux équipements' },
];

// --- 5. SUPERVISOR SELF-METRICS ---
const SUPERVISOR_METRICS = {
    avgValidationTime: 36, // hours
    pendingApprovals: 3,
    responsiveness: 72, // percentage
    status: 'warning' // 'good' | 'warning' | 'critical'
};

export default function SupervisionFormateurPage() {
    const [activeTab, setActiveTab] = useState<'trainers' | 'drift' | 'pending' | 'policy'>('trainers');

    // Calculate stats
    const stats = useMemo(() => ({
        totalTrainers: TRAINERS.length,
        criticalTrainers: TRAINERS.filter(t => t.status === 'critical' || t.status === 'warning').length,
        criticalActions: PENDING_ACTIONS.filter(a => a.critical).length,
        policyPending: POLICY_REQUESTS.length
    }), []);

    // Radar Animation Component
    const RadarWave = ({ urgent = false }: { urgent?: boolean }) => (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[200%] rounded-full border ${urgent ? 'border-red-500/30' : 'border-cyan-500/20'} animate-ping`} style={{ animationDuration: '3s' }} />
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] rounded-full border ${urgent ? 'border-red-500/20' : 'border-cyan-500/15'} animate-ping`} style={{ animationDuration: '3s', animationDelay: '1s' }} />
        </div>
    );

    // Level Badge
    const LevelBadge = ({ level }: { level: string }) => {
        const colors: Record<string, string> = {
            red: 'bg-red-500/20 text-red-400 border-red-500/50',
            yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
            blue: 'bg-blue-500/20 text-blue-400 border-blue-500/50',
        };
        return (
            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${colors[level]}`}>
                {level === 'red' ? '🛑 Rouge' : level === 'yellow' ? '🟡 Jaune' : '🔵 Bleu'}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-white">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 relative">
                        <ShieldAlert className="text-white" size={28} />
                        {stats.criticalActions > 0 && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] font-black animate-pulse">
                                {stats.criticalActions}
                            </div>
                        )}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-50 tracking-tight">Supervision Formation</h1>
                        <p className="text-orange-400 text-sm font-bold">Radar de Mission • Ownership & Vigilance</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {SUPERVISOR_METRICS.status !== 'good' && (
                        <div className={`px-4 py-2 rounded-xl flex items-center gap-2 ${SUPERVISOR_METRICS.status === 'critical' ? 'bg-red-500/20 border border-red-500/50' : 'bg-amber-500/20 border border-amber-500/50'
                            }`}>
                            <Hourglass className={SUPERVISOR_METRICS.status === 'critical' ? 'text-red-400' : 'text-amber-400'} size={16} />
                            <span className={`text-xs font-black ${SUPERVISOR_METRICS.status === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                                VOTRE RÉACTIVITÉ: {SUPERVISOR_METRICS.responsiveness}%
                            </span>
                        </div>
                    )}
                    <Link href="/policy-engine" className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-slate-300 hover:bg-slate-700 transition flex items-center gap-2">
                        <Scale size={14} /> Policy Engine
                    </Link>
                </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className="flex gap-2 mb-6 p-1 bg-slate-900/50 rounded-2xl w-fit">
                {[
                    { id: 'trainers', label: 'Santé Formateurs', icon: Users },
                    { id: 'drift', label: 'Drift Alert', icon: Activity },
                    { id: 'pending', label: 'Actions Suspens', icon: Clock, badge: stats.criticalActions },
                    { id: 'policy', label: 'Validation Policy', icon: Scale, badge: stats.policyPending },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase transition flex items-center gap-2 ${activeTab === tab.id
                                ? 'bg-orange-600 text-white shadow-lg'
                                : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        <tab.icon size={14} /> {tab.label}
                        {tab.badge && tab.badge > 0 && (
                            <span className="px-1.5 py-0.5 bg-red-500 rounded-full text-[9px] font-black">{tab.badge}</span>
                        )}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* MAIN CONTENT (2 cols) */}
                <div className="lg:col-span-2 space-y-6">

                    {/* TAB: HEALTH OF TRAINERS */}
                    {activeTab === 'trainers' && (
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 relative overflow-hidden">
                            <RadarWave />
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                                        <Radar className="text-cyan-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-50">Health of Trainers</h3>
                                        <p className="text-xs text-slate-500">Performance individuelle temps réel</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {TRAINERS.map(trainer => (
                                        <div
                                            key={trainer.id}
                                            className={`p-4 rounded-xl border flex items-center gap-4 ${trainer.status === 'excellent' ? 'bg-emerald-500/5 border-emerald-500/20' :
                                                    trainer.status === 'good' ? 'bg-cyan-500/5 border-cyan-500/20' :
                                                        trainer.status === 'warning' ? 'bg-amber-500/5 border-amber-500/20' :
                                                            'bg-red-500/5 border-red-500/20'
                                                }`}
                                        >
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm ${trainer.status === 'excellent' ? 'bg-emerald-500/20 text-emerald-400' :
                                                    trainer.status === 'good' ? 'bg-cyan-500/20 text-cyan-400' :
                                                        trainer.status === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                                                            'bg-red-500/20 text-red-400'
                                                }`}>
                                                {trainer.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-bold text-white">{trainer.name}</p>
                                                    <span className="text-[10px] text-slate-500">({trainer.role})</span>
                                                </div>
                                                <div className="flex gap-4 mt-1 text-[10px]">
                                                    <span className="text-slate-400">Sessions: {trainer.sessionsCompleted}/{trainer.sessionsPlanned}</span>
                                                    <span className="text-slate-400">Terrain: {trainer.fieldPresence}%</span>
                                                    <span className={trainer.dataUpdated ? 'text-emerald-400' : 'text-amber-400'}>
                                                        {trainer.dataUpdated ? '✓ Données à jour' : '⚠ Données périmées'}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <p className={`text-2xl font-black ${trainer.successRate >= 90 ? 'text-emerald-400' :
                                                        trainer.successRate >= 75 ? 'text-cyan-400' :
                                                            trainer.successRate >= 60 ? 'text-amber-400' :
                                                                'text-red-400'
                                                    }`}>{trainer.successRate}%</p>
                                                <p className="text-[10px] text-slate-500">Réussite</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: DRIFT ALERT */}
                    {activeTab === 'drift' && (
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 relative overflow-hidden">
                            {DRIFT_DATA.status === 'over' && <RadarWave urgent />}
                            <div className="relative z-10">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                                        <Activity className="text-red-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-50">Drift Alert</h3>
                                        <p className="text-xs text-slate-500">Écart Budget/Heures prévu vs consommé</p>
                                    </div>
                                    <span className="ml-auto px-3 py-1.5 bg-red-500/20 border border-red-500/50 rounded-xl text-xs font-black text-red-400">
                                        +{DRIFT_DATA.driftPercentage}% DÉPASSEMENT
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    {/* Hours Drift */}
                                    <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Clock className="text-blue-400" size={18} />
                                            <span className="text-sm font-black text-slate-300">Heures Formation</span>
                                        </div>
                                        <div className="flex justify-between mb-3">
                                            <div>
                                                <p className="text-[10px] text-slate-500">Planifié</p>
                                                <p className="text-xl font-black text-slate-400">{DRIFT_DATA.hoursPlanned}h</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-slate-500">Consommé</p>
                                                <p className="text-xl font-black text-red-400">{DRIFT_DATA.hoursConsumed}h</p>
                                            </div>
                                        </div>
                                        <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-blue-500 to-red-500 rounded-full" style={{ width: `${Math.min((DRIFT_DATA.hoursConsumed / DRIFT_DATA.hoursPlanned) * 100, 100)}%` }} />
                                        </div>
                                        <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                                            <ArrowUp size={12} /> +{DRIFT_DATA.hoursConsumed - DRIFT_DATA.hoursPlanned}h de dépassement
                                        </p>
                                    </div>

                                    {/* Budget Drift */}
                                    <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
                                        <div className="flex items-center gap-2 mb-4">
                                            <DollarSign className="text-emerald-400" size={18} />
                                            <span className="text-sm font-black text-slate-300">Budget Formation</span>
                                        </div>
                                        <div className="flex justify-between mb-3">
                                            <div>
                                                <p className="text-[10px] text-slate-500">Planifié</p>
                                                <p className="text-xl font-black text-slate-400">${(DRIFT_DATA.budgetPlanned / 1000).toFixed(0)}k</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-slate-500">Consommé</p>
                                                <p className="text-xl font-black text-red-400">${(DRIFT_DATA.budgetConsumed / 1000).toFixed(1)}k</p>
                                            </div>
                                        </div>
                                        <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-emerald-500 to-red-500 rounded-full" style={{ width: `${Math.min((DRIFT_DATA.budgetConsumed / DRIFT_DATA.budgetPlanned) * 100, 100)}%` }} />
                                        </div>
                                        <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                                            <ArrowUp size={12} /> +${((DRIFT_DATA.budgetConsumed - DRIFT_DATA.budgetPlanned) / 1000).toFixed(1)}k surcoût
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB: PENDING ACTIONS */}
                    {activeTab === 'pending' && (
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                    <Timer className="text-amber-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-50">Actions en Suspens</h3>
                                    <p className="text-xs text-slate-500">Bloqueurs de conformité à résoudre</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {PENDING_ACTIONS.map(action => (
                                    <div
                                        key={action.id}
                                        className={`p-4 rounded-xl border flex items-center gap-4 ${action.hours > 48 ? 'bg-red-500/10 border-red-500/30 animate-pulse' :
                                                action.critical ? 'bg-amber-500/10 border-amber-500/30' :
                                                    'bg-slate-800/30 border-slate-700'
                                            }`}
                                    >
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.hours > 48 ? 'bg-red-500/30' : action.critical ? 'bg-amber-500/30' : 'bg-slate-700'
                                            }`}>
                                            {action.type === 'non_closure' ? <XCircle className={action.hours > 48 ? 'text-red-400' : 'text-amber-400'} size={18} /> :
                                                action.type === 'certificate' ? <FileText className={action.hours > 48 ? 'text-red-400' : 'text-amber-400'} size={18} /> :
                                                    <Bell className="text-slate-400" size={18} />}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-white text-sm">{action.title}</p>
                                            <p className="text-[10px] text-slate-500">
                                                {action.trainer ? `Formateur: ${action.trainer}` : `Département: ${action.dept}`}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-lg font-black ${action.hours > 48 ? 'text-red-400' : action.hours > 24 ? 'text-amber-400' : 'text-slate-400'}`}>
                                                {action.hours}h
                                            </p>
                                            <p className="text-[10px] text-slate-500">en attente</p>
                                        </div>
                                        <button className="px-3 py-2 bg-slate-700 hover:bg-orange-600 rounded-xl text-xs font-black transition">
                                            Résoudre
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: POLICY VALIDATION */}
                    {activeTab === 'policy' && (
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <Scale className="text-purple-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-50">Validation Policy Engine</h3>
                                    <p className="text-xs text-slate-500">Changements de niveaux Rouge/Jaune/Bleu</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {POLICY_REQUESTS.map(request => (
                                    <div key={request.id} className="p-5 bg-slate-800/50 rounded-2xl border border-slate-700">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <p className="font-black text-white">{request.course}</p>
                                                <p className="text-xs text-slate-400">Département: {request.dept}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <LevelBadge level={request.currentLevel} />
                                                <ChevronRight size={14} className="text-slate-500" />
                                                <LevelBadge level={request.requestedLevel} />
                                            </div>
                                        </div>
                                        <div className="bg-slate-900/50 rounded-xl p-3 mb-4">
                                            <p className="text-xs text-slate-400">
                                                <span className="text-slate-500">Demandeur:</span> {request.requestor}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                <span className="text-slate-500">Justification:</span> {request.reason}
                                            </p>
                                        </div>
                                        <div className="flex gap-3">
                                            <button className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition">
                                                <CheckCircle2 size={14} /> Approuver
                                            </button>
                                            <button className="flex-1 py-2.5 bg-slate-700 hover:bg-red-600 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition">
                                                <XCircle size={14} /> Rejeter
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* RIGHT COLUMN: Supervisor Self-Mirror */}
                <div className="space-y-6">

                    {/* MIROIR DE SUPERVISION */}
                    <div className={`bg-gradient-to-b rounded-3xl p-6 border ${SUPERVISOR_METRICS.status === 'critical' ? 'from-red-900/30 to-slate-900/50 border-red-500/30' :
                            SUPERVISOR_METRICS.status === 'warning' ? 'from-amber-900/30 to-slate-900/50 border-amber-500/30' :
                                'from-slate-800/50 to-slate-900/50 border-slate-700'
                        }`}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${SUPERVISOR_METRICS.status === 'critical' ? 'bg-red-500/20' :
                                    SUPERVISOR_METRICS.status === 'warning' ? 'bg-amber-500/20' : 'bg-emerald-500/20'
                                }`}>
                                <Eye className={
                                    SUPERVISOR_METRICS.status === 'critical' ? 'text-red-400' :
                                        SUPERVISOR_METRICS.status === 'warning' ? 'text-amber-400' : 'text-emerald-400'
                                } size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-50">Miroir de Supervision</h3>
                                <p className="text-xs text-slate-500">Vos KPIs de réactivité</p>
                            </div>
                        </div>

                        {SUPERVISOR_METRICS.status !== 'good' && (
                            <div className={`p-3 rounded-xl mb-4 ${SUPERVISOR_METRICS.status === 'critical' ? 'bg-red-500/20 border border-red-500/50' : 'bg-amber-500/20 border border-amber-500/50'
                                }`}>
                                <p className={`text-xs font-bold ${SUPERVISOR_METRICS.status === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                                    ⚠️ {SUPERVISOR_METRICS.status === 'critical' ? 'ATTENTION CRITIQUE' : 'ALERTE PERFORMANCE'}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1">
                                    Votre temps de validation dépasse les objectifs. Action requise.
                                </p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Temps moyen validation</span>
                                <span className={`text-lg font-black ${SUPERVISOR_METRICS.avgValidationTime < 24 ? 'text-emerald-400' :
                                        SUPERVISOR_METRICS.avgValidationTime < 48 ? 'text-amber-400' : 'text-red-400'
                                    }`}>{SUPERVISOR_METRICS.avgValidationTime}h</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Approbations en attente</span>
                                <span className="text-lg font-black text-slate-300">{SUPERVISOR_METRICS.pendingApprovals}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Score réactivité</span>
                                <span className={`text-lg font-black ${SUPERVISOR_METRICS.responsiveness >= 85 ? 'text-emerald-400' :
                                        SUPERVISOR_METRICS.responsiveness >= 70 ? 'text-amber-400' : 'text-red-400'
                                    }`}>{SUPERVISOR_METRICS.responsiveness}%</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-700">
                            <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all ${SUPERVISOR_METRICS.responsiveness >= 85 ? 'bg-emerald-500' :
                                            SUPERVISOR_METRICS.responsiveness >= 70 ? 'bg-amber-500' : 'bg-red-500'
                                        }`}
                                    style={{ width: `${SUPERVISOR_METRICS.responsiveness}%` }}
                                />
                            </div>
                            <p className="text-[10px] text-slate-500 text-center mt-2">Objectif: 85% de réactivité</p>
                        </div>
                    </div>

                    {/* QUICK STATS */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-4 border border-slate-800 text-center">
                            <p className="text-2xl font-black text-slate-50">{stats.totalTrainers}</p>
                            <p className="text-[10px] text-slate-500">Formateurs</p>
                        </div>
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-4 border border-amber-500/30 text-center">
                            <p className="text-2xl font-black text-amber-400">{stats.criticalTrainers}</p>
                            <p className="text-[10px] text-slate-500">À surveiller</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
