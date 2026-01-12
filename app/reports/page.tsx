"use client";

import React, { useState, useMemo } from 'react';
import {
    TrendingUp, BarChart3, AlertTriangle, Shield, Clock,
    Building2, Users, Layers, ChevronRight, Bell, Zap,
    Activity, Target, CheckCircle2, XCircle, Eye, Filter,
    PieChart as PieIcon, ArrowUp, ArrowDown, Truck, Leaf,
    GraduationCap, AlertCircle, Gauge, MapPin, Factory,
    ClipboardCheck, FileWarning, UserX, Timer, Flame, AlertOctagon
} from 'lucide-react';

// --- SAFEQUIP OPERATIONAL DATA ---

// Departments and Zones
const DEPARTMENTS = ['Tous', 'Process', 'Maintenance', 'Mining', 'HSE', 'Logistique'];
const ZONES = ['Toutes', 'Cobalt', 'RGA', 'Leaching', 'Flotation', 'Utilities', 'Mine Pit'];

// HSE Risks
const HSE_RISKS = [
    { id: 1, title: '12 permis LOTO expirent J-7', zone: 'Maintenance', dept: 'Maintenance', severity: 'critical', daysOpen: 5, owner: 'Jean MBUYI' },
    { id: 2, title: '5 agents sans Induction Générale', zone: 'Cobalt', dept: 'Process', severity: 'critical', daysOpen: 12, owner: 'Marie KABONGO' },
    { id: 3, title: 'Équipement de levage non inspecté', zone: 'Mine Pit', dept: 'Mining', severity: 'high', daysOpen: 3, owner: 'Paul KASONGO' },
    { id: 4, title: 'EPI manquants secteur acide', zone: 'Leaching', dept: 'Process', severity: 'high', daysOpen: 7, owner: 'David LUNDA' },
    { id: 5, title: '3 Near-Miss non clôturés', zone: 'RGA', dept: 'HSE', severity: 'medium', daysOpen: 15, owner: 'Sophie MUTOMBO' },
];

// VME Fleet Status
const VME_STATUS = [
    { id: 1, vehicle: 'CAT 793F #01', type: 'Camion', zone: 'Mine Pit', status: 'operational', lastInspection: '2026-01-05', nextInspection: '2026-02-05', issues: 0 },
    { id: 2, vehicle: 'Komatsu HD785 #03', type: 'Camion', zone: 'Mine Pit', status: 'warning', lastInspection: '2025-12-20', nextInspection: '2026-01-20', issues: 2 },
    { id: 3, vehicle: 'Liebherr LTM 1100 #01', type: 'Grue', zone: 'Maintenance', status: 'critical', lastInspection: '2025-11-15', nextInspection: '2026-01-15', issues: 3 },
    { id: 4, vehicle: 'Toyota Forklift #05', type: 'Chariot', zone: 'Logistique', status: 'operational', lastInspection: '2026-01-08', nextInspection: '2026-02-08', issues: 0 },
    { id: 5, vehicle: 'CAT 390F Excavator', type: 'Pelle', zone: 'Mine Pit', status: 'warning', lastInspection: '2025-12-28', nextInspection: '2026-01-28', issues: 1 },
];

// Infractions
const INFRACTIONS = [
    { id: 1, agent: 'Patrice TSHILOMBO', type: 'Non-port EPI', zone: 'Cobalt', dept: 'Process', date: '2026-01-10', sanction: 'Avertissement', status: 'pending' },
    { id: 2, agent: 'Robert KALALA', type: 'Excès de vitesse VME', zone: 'Mine Pit', dept: 'Mining', date: '2026-01-09', sanction: 'Suspension 1j', status: 'applied' },
    { id: 3, agent: 'Équipe B - Nuit', type: 'Procédure non suivie', zone: 'Leaching', dept: 'Process', date: '2026-01-08', sanction: 'Formation', status: 'pending' },
    { id: 4, agent: 'Michel KABWE', type: 'Permis expiré', zone: 'Maintenance', dept: 'Maintenance', date: '2026-01-07', sanction: 'Blocage travail', status: 'applied' },
];

// Environmental Incidents
const ENVIRONMENT_DATA = [
    { id: 1, type: 'Déversement mineur', location: 'Zone stockage', impact: 'low', status: 'resolved', date: '2026-01-08' },
    { id: 2, type: 'Émission poussière excessive', location: 'Mine Pit', impact: 'medium', status: 'monitoring', date: '2026-01-10' },
    { id: 3, type: 'Rejet eau hors norme', location: 'Effluent', impact: 'high', status: 'action_required', date: '2026-01-11' },
];

// Training Status
const TRAINING_STATUS = {
    completed: 78,
    inProgress: 45,
    overdue: 12,
    upcoming: 23,
    byDepartment: [
        { dept: 'Process', completed: 82, pending: 8 },
        { dept: 'Maintenance', completed: 75, pending: 12 },
        { dept: 'Mining', completed: 71, pending: 18 },
        { dept: 'HSE', completed: 95, pending: 2 },
        { dept: 'Logistique', completed: 68, pending: 15 },
    ]
};

// Pending Approvals (CRITICAL)
const PENDING_APPROVALS = [
    { id: 1, type: 'Permis de travail', requester: 'Jean MBUYI', zone: 'Maintenance', waitingDays: 3, urgency: 'critical' },
    { id: 2, type: 'Extension formation', requester: 'Marie KABONGO', zone: 'Cobalt', waitingDays: 5, urgency: 'high' },
    { id: 3, type: 'Autorisation VME', requester: 'Paul KASONGO', zone: 'Mine Pit', waitingDays: 2, urgency: 'medium' },
    { id: 4, type: 'Dérogation EPI', requester: 'David LUNDA', zone: 'Leaching', waitingDays: 7, urgency: 'critical' },
];

// Team Performance
const TEAM_PERFORMANCE = [
    { team: 'Équipe A - Jour', dept: 'Process', score: 92, safety: 98, training: 88, zone: 'Cobalt' },
    { team: 'Équipe B - Nuit', dept: 'Process', score: 78, safety: 85, training: 72, zone: 'Cobalt' },
    { team: 'Équipe Maintenance', dept: 'Maintenance', score: 85, safety: 92, training: 80, zone: 'Maintenance' },
    { team: 'Équipe Mining A', dept: 'Mining', score: 88, safety: 95, training: 82, zone: 'Mine Pit' },
    { team: 'Équipe HSE', dept: 'HSE', score: 96, safety: 100, training: 95, zone: 'Toutes' },
    { team: 'Équipe Logistique', dept: 'Logistique', score: 82, safety: 88, training: 78, zone: 'Utilities' },
];

export default function CEOCockpitPage() {
    const [activeTab, setActiveTab] = useState<'global' | 'hse' | 'vme' | 'formation' | 'infractions' | 'environment'>('global');
    const [selectedDept, setSelectedDept] = useState('Tous');
    const [selectedZone, setSelectedZone] = useState('Toutes');

    // Calculate filtered data
    const filteredHSE = useMemo(() => HSE_RISKS.filter(r =>
        (selectedDept === 'Tous' || r.dept === selectedDept) &&
        (selectedZone === 'Toutes' || r.zone === selectedZone)
    ), [selectedDept, selectedZone]);

    const filteredVME = useMemo(() => VME_STATUS.filter(v =>
        (selectedZone === 'Toutes' || v.zone === selectedZone)
    ), [selectedZone]);

    const filteredInfractions = useMemo(() => INFRACTIONS.filter(i =>
        (selectedDept === 'Tous' || i.dept === selectedDept) &&
        (selectedZone === 'Toutes' || i.zone === selectedZone)
    ), [selectedDept, selectedZone]);

    const filteredTeams = useMemo(() => TEAM_PERFORMANCE.filter(t =>
        (selectedDept === 'Tous' || t.dept === selectedDept) &&
        (selectedZone === 'Toutes' || t.zone === selectedZone)
    ), [selectedDept, selectedZone]);

    // KPI Summary
    const kpis = useMemo(() => ({
        criticalAlerts: HSE_RISKS.filter(r => r.severity === 'critical').length + PENDING_APPROVALS.filter(p => p.urgency === 'critical').length,
        vmeIssues: VME_STATUS.filter(v => v.status !== 'operational').length,
        pendingInfractions: INFRACTIONS.filter(i => i.status === 'pending').length,
        overdueTraining: TRAINING_STATUS.overdue,
        envIncidents: ENVIRONMENT_DATA.filter(e => e.status === 'action_required').length,
        pendingApprovals: PENDING_APPROVALS.length,
    }), []);

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-white">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-50 tracking-tight">Cockpit Opérationnel CEO</h1>
                    <p className="text-slate-400 text-sm font-medium mt-1">Tableau de bord temps réel • HSE • VME • Formation • Environnement</p>
                </div>
                <div className="flex items-center gap-3">
                    {/* CRITICAL PULSE INDICATOR */}
                    {kpis.criticalAlerts > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-xl animate-pulse">
                            <AlertOctagon className="text-red-500" size={20} />
                            <span className="text-red-400 font-black">{kpis.criticalAlerts} CRITIQUE(S)</span>
                        </div>
                    )}
                    <span className="text-xs text-slate-500">{new Date().toLocaleString('fr-FR')}</span>
                </div>
            </div>

            {/* FILTERS */}
            <div className="flex gap-4 mb-6 flex-wrap">
                <div className="flex items-center gap-2">
                    <Factory className="text-slate-500" size={18} />
                    <select
                        value={selectedDept}
                        onChange={e => setSelectedDept(e.target.value)}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none hover:border-blue-500 transition"
                    >
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="text-slate-500" size={18} />
                    <select
                        value={selectedZone}
                        onChange={e => setSelectedZone(e.target.value)}
                        className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none hover:border-blue-500 transition"
                    >
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                </div>
            </div>

            {/* TABS */}
            <nav className="flex gap-2 mb-6 flex-wrap">
                {[
                    { id: 'global', label: 'Vue Globale', icon: Gauge },
                    { id: 'hse', label: 'HSE & Risques', icon: Shield },
                    { id: 'vme', label: 'VME / Flotte', icon: Truck },
                    { id: 'formation', label: 'Formation', icon: GraduationCap },
                    { id: 'infractions', label: 'Infractions', icon: FileWarning },
                    { id: 'environment', label: 'Environnement', icon: Leaf },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === tab.id
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                            : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 border border-slate-700'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </nav>

            {/* GLOBAL VIEW */}
            {activeTab === 'global' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">

                    {/* CRITICAL ALERTS BANNER - BLINKING */}
                    {kpis.criticalAlerts > 0 && (
                        <div className="bg-gradient-to-r from-red-900/80 to-red-800/60 border-2 border-red-500 rounded-2xl p-5 animate-pulse">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-red-500/30 rounded-xl flex items-center justify-center animate-bounce">
                                        <Flame className="text-red-400" size={28} />
                                    </div>
                                    <div>
                                        <p className="text-red-400 font-black text-lg uppercase tracking-wider">🚨 ALERTES CRITIQUES ACTIVES</p>
                                        <p className="text-slate-300 text-sm">{HSE_RISKS.filter(r => r.severity === 'critical').length} risques HSE + {PENDING_APPROVALS.filter(p => p.urgency === 'critical').length} approbations en attente</p>
                                    </div>
                                </div>
                                <span className="text-4xl font-black text-red-400">{kpis.criticalAlerts}</span>
                            </div>
                        </div>
                    )}

                    {/* KPI TILES */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className={`rounded-2xl p-5 border text-center ${kpis.criticalAlerts > 0 ? 'bg-red-500/20 border-red-500/50 animate-pulse' : 'bg-slate-800/50 border-slate-700'}`}>
                            <AlertOctagon className={`mx-auto mb-2 ${kpis.criticalAlerts > 0 ? 'text-red-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.criticalAlerts > 0 ? 'text-red-400' : 'text-white'}`}>{kpis.criticalAlerts}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Alertes Critiques</p>
                        </div>
                        <div className={`rounded-2xl p-5 border text-center ${kpis.vmeIssues > 0 ? 'bg-amber-500/20 border-amber-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                            <Truck className={`mx-auto mb-2 ${kpis.vmeIssues > 0 ? 'text-amber-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.vmeIssues > 0 ? 'text-amber-400' : 'text-white'}`}>{kpis.vmeIssues}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">VME Problèmes</p>
                        </div>
                        <div className={`rounded-2xl p-5 border text-center ${kpis.pendingInfractions > 0 ? 'bg-orange-500/20 border-orange-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                            <FileWarning className={`mx-auto mb-2 ${kpis.pendingInfractions > 0 ? 'text-orange-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.pendingInfractions > 0 ? 'text-orange-400' : 'text-white'}`}>{kpis.pendingInfractions}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Infractions Pending</p>
                        </div>
                        <div className={`rounded-2xl p-5 border text-center ${kpis.overdueTraining > 0 ? 'bg-purple-500/20 border-purple-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                            <GraduationCap className={`mx-auto mb-2 ${kpis.overdueTraining > 0 ? 'text-purple-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.overdueTraining > 0 ? 'text-purple-400' : 'text-white'}`}>{kpis.overdueTraining}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Formations Retard</p>
                        </div>
                        <div className={`rounded-2xl p-5 border text-center ${kpis.envIncidents > 0 ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                            <Leaf className={`mx-auto mb-2 ${kpis.envIncidents > 0 ? 'text-emerald-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.envIncidents > 0 ? 'text-emerald-400' : 'text-white'}`}>{kpis.envIncidents}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Env. à Traiter</p>
                        </div>
                        <div className={`rounded-2xl p-5 border text-center ${kpis.pendingApprovals > 2 ? 'bg-cyan-500/20 border-cyan-500/50 animate-pulse' : 'bg-slate-800/50 border-slate-700'}`}>
                            <Timer className={`mx-auto mb-2 ${kpis.pendingApprovals > 2 ? 'text-cyan-400' : 'text-slate-400'}`} size={28} />
                            <p className={`text-3xl font-black ${kpis.pendingApprovals > 2 ? 'text-cyan-400' : 'text-white'}`}>{kpis.pendingApprovals}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Approbations</p>
                        </div>
                    </div>

                    {/* PENDING APPROVALS - HOT ZONE */}
                    <div className="bg-gradient-to-r from-cyan-900/50 to-blue-900/50 rounded-2xl border-2 border-cyan-500/50 p-6">
                        <h3 className="font-black text-white mb-4 flex items-center gap-2">
                            <Timer className="text-cyan-400 animate-spin" size={24} style={{ animationDuration: '3s' }} />
                            APPROBATIONS EN ATTENTE - ACTION REQUISE
                        </h3>
                        <div className="space-y-3">
                            {PENDING_APPROVALS.map(approval => (
                                <div key={approval.id} className={`flex items-center justify-between p-4 rounded-xl border ${approval.urgency === 'critical' ? 'bg-red-500/20 border-red-500/50 animate-pulse' :
                                        approval.urgency === 'high' ? 'bg-amber-500/20 border-amber-500/50' :
                                            'bg-slate-700/30 border-slate-600/50'
                                    }`}>
                                    <div>
                                        <p className="font-bold text-white">{approval.type}</p>
                                        <p className="text-xs text-slate-400">{approval.requester} • {approval.zone}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-2xl font-black ${approval.waitingDays > 5 ? 'text-red-400' : approval.waitingDays > 3 ? 'text-amber-400' : 'text-white'
                                            }`}>{approval.waitingDays}j</span>
                                        <p className="text-[10px] text-slate-500">en attente</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* TEAM PERFORMANCE + HSE RISKS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Team Performance */}
                        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
                            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                                <Users className="text-purple-400" size={20} />
                                Performance Équipes
                            </h3>
                            <div className="space-y-3">
                                {filteredTeams.map(team => (
                                    <div key={team.team} className="p-3 bg-slate-700/30 rounded-xl">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="font-bold text-white text-sm">{team.team}</span>
                                            <span className={`text-lg font-black ${team.score >= 90 ? 'text-emerald-400' : team.score >= 80 ? 'text-amber-400' : 'text-red-400'
                                                }`}>{team.score}%</span>
                                        </div>
                                        <div className="flex gap-4 text-[10px]">
                                            <span className="text-slate-400">Sécurité: <span className="text-emerald-400 font-bold">{team.safety}%</span></span>
                                            <span className="text-slate-400">Formation: <span className="text-purple-400 font-bold">{team.training}%</span></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* HSE Risks Preview */}
                        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
                            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                                <AlertTriangle className="text-amber-400" size={20} />
                                Risques HSE Actifs
                            </h3>
                            <div className="space-y-3">
                                {filteredHSE.slice(0, 4).map(risk => (
                                    <div key={risk.id} className={`p-3 rounded-xl border ${risk.severity === 'critical' ? 'bg-red-500/20 border-red-500/50 animate-pulse' :
                                            risk.severity === 'high' ? 'bg-amber-500/20 border-amber-500/50' :
                                                'bg-slate-700/30 border-slate-600/50'
                                        }`}>
                                        <p className="font-bold text-white text-sm">{risk.title}</p>
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-[10px] text-slate-400">{risk.zone} • {risk.owner}</span>
                                            <span className={`text-xs font-black ${risk.daysOpen > 10 ? 'text-red-400' : 'text-amber-400'}`}>
                                                {risk.daysOpen}j ouvert
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* HSE TAB */}
            {activeTab === 'hse' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Shield className="text-amber-400" size={20} />
                                Registre Risques HSE ({filteredHSE.length})
                            </h3>
                            <div className="flex gap-2 text-[10px]">
                                <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded font-bold animate-pulse">
                                    {filteredHSE.filter(r => r.severity === 'critical').length} CRITIQUES
                                </span>
                            </div>
                        </div>
                        <div className="divide-y divide-slate-700/50">
                            {filteredHSE.map(risk => (
                                <div key={risk.id} className={`p-4 flex items-center gap-4 ${risk.severity === 'critical' ? 'bg-red-500/10 animate-pulse' : ''
                                    }`}>
                                    <div className={`w-3 h-3 rounded-full ${risk.severity === 'critical' ? 'bg-red-500 animate-ping' :
                                            risk.severity === 'high' ? 'bg-amber-500' : 'bg-yellow-500'
                                        }`} />
                                    <div className="flex-1">
                                        <p className="font-bold text-white">{risk.title}</p>
                                        <p className="text-xs text-slate-400">{risk.zone} • {risk.dept}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className={`text-xl font-black ${risk.daysOpen > 10 ? 'text-red-400' : 'text-amber-400'}`}>{risk.daysOpen}j</p>
                                        <p className="text-[9px] text-slate-500">ouvert</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-slate-300">{risk.owner}</p>
                                        <p className="text-[10px] text-slate-500">Responsable</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* VME TAB */}
            {activeTab === 'vme' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-emerald-500/20 border border-emerald-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-emerald-400">{VME_STATUS.filter(v => v.status === 'operational').length}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Opérationnels</p>
                        </div>
                        <div className="bg-amber-500/20 border border-amber-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-amber-400">{VME_STATUS.filter(v => v.status === 'warning').length}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Attention</p>
                        </div>
                        <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-5 text-center animate-pulse">
                            <p className="text-3xl font-black text-red-400">{VME_STATUS.filter(v => v.status === 'critical').length}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Critiques</p>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-slate-700/30">
                                <tr>
                                    <th className="text-left px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Véhicule</th>
                                    <th className="text-center px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Zone</th>
                                    <th className="text-center px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Statut</th>
                                    <th className="text-center px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Proch. Inspection</th>
                                    <th className="text-center px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Problèmes</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredVME.map(v => (
                                    <tr key={v.id} className={`border-b border-slate-700/50 ${v.status === 'critical' ? 'bg-red-500/10 animate-pulse' : ''}`}>
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-white">{v.vehicle}</p>
                                            <p className="text-[10px] text-slate-500">{v.type}</p>
                                        </td>
                                        <td className="px-4 py-4 text-center text-sm text-slate-300">{v.zone}</td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black ${v.status === 'operational' ? 'bg-emerald-500/20 text-emerald-400' :
                                                    v.status === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                                                        'bg-red-500/20 text-red-400'
                                                }`}>{v.status.toUpperCase()}</span>
                                        </td>
                                        <td className="px-4 py-4 text-center text-sm text-slate-400">{v.nextInspection}</td>
                                        <td className="px-4 py-4 text-center">
                                            <span className={`text-lg font-black ${v.issues > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{v.issues}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* FORMATION TAB */}
            {activeTab === 'formation' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-emerald-500/20 border border-emerald-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-emerald-400">{TRAINING_STATUS.completed}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Complétées</p>
                        </div>
                        <div className="bg-blue-500/20 border border-blue-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-blue-400">{TRAINING_STATUS.inProgress}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">En Cours</p>
                        </div>
                        <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-5 text-center animate-pulse">
                            <p className="text-3xl font-black text-red-400">{TRAINING_STATUS.overdue}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">En Retard</p>
                        </div>
                        <div className="bg-purple-500/20 border border-purple-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-purple-400">{TRAINING_STATUS.upcoming}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">À Venir</p>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
                        <h3 className="font-bold text-white mb-4">Formation par Département</h3>
                        <div className="space-y-4">
                            {TRAINING_STATUS.byDepartment.map(dept => (
                                <div key={dept.dept}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-300 font-medium">{dept.dept}</span>
                                        <span className={`font-bold ${dept.completed >= 80 ? 'text-emerald-400' : dept.completed >= 70 ? 'text-amber-400' : 'text-red-400'}`}>
                                            {dept.completed}% ({dept.pending} en attente)
                                        </span>
                                    </div>
                                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${dept.completed >= 80 ? 'bg-emerald-500' : dept.completed >= 70 ? 'bg-amber-500' : 'bg-red-500'
                                            }`} style={{ width: `${dept.completed}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* INFRACTIONS TAB */}
            {activeTab === 'infractions' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <FileWarning className="text-orange-400" size={20} />
                                Registre Infractions ({filteredInfractions.length})
                            </h3>
                        </div>
                        <div className="divide-y divide-slate-700/50">
                            {filteredInfractions.map(inf => (
                                <div key={inf.id} className={`p-4 flex items-center gap-4 ${inf.status === 'pending' ? 'bg-orange-500/10' : ''}`}>
                                    <div className="flex-1">
                                        <p className="font-bold text-white">{inf.agent}</p>
                                        <p className="text-sm text-orange-400">{inf.type}</p>
                                        <p className="text-xs text-slate-400">{inf.zone} • {inf.dept} • {inf.date}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-bold text-slate-300">{inf.sanction}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black ${inf.status === 'pending' ? 'bg-orange-500 text-white animate-pulse' : 'bg-emerald-500/20 text-emerald-400'
                                        }`}>
                                        {inf.status === 'pending' ? 'EN ATTENTE' : 'APPLIQUÉE'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ENVIRONMENT TAB */}
            {activeTab === 'environment' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {ENVIRONMENT_DATA.map(env => (
                            <div key={env.id} className={`rounded-2xl border p-5 ${env.status === 'action_required' ? 'bg-red-500/20 border-red-500/50 animate-pulse' :
                                    env.status === 'monitoring' ? 'bg-amber-500/20 border-amber-500/50' :
                                        'bg-emerald-500/20 border-emerald-500/50'
                                }`}>
                                <Leaf className={`mb-3 ${env.status === 'action_required' ? 'text-red-400' :
                                        env.status === 'monitoring' ? 'text-amber-400' : 'text-emerald-400'
                                    }`} size={24} />
                                <p className="font-bold text-white">{env.type}</p>
                                <p className="text-xs text-slate-400 mb-2">{env.location} • {env.date}</p>
                                <span className={`px-2 py-1 rounded text-[10px] font-black ${env.status === 'action_required' ? 'bg-red-500 text-white' :
                                        env.status === 'monitoring' ? 'bg-amber-500 text-black' : 'bg-emerald-500 text-white'
                                    }`}>
                                    {env.status === 'action_required' ? 'ACTION REQUISE' : env.status === 'monitoring' ? 'SURVEILLANCE' : 'RÉSOLU'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}
