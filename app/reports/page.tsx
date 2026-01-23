"use client";

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
    TrendingUp, BarChart3, AlertTriangle, Shield, Clock,
    Building2, Users, Layers, ChevronRight, Bell, Zap,
    Activity, Target, CheckCircle2, XCircle, Eye, Filter,
    PieChart as PieIcon, ArrowUp, ArrowDown, Truck, Leaf,
    GraduationCap, AlertCircle, Gauge, MapPin, Factory,
    ClipboardCheck, FileWarning, UserX, Timer, Flame, AlertOctagon, Loader2
} from 'lucide-react';

// Server Actions - Database Data
import {
    getReportsPageData,
    type HSERisk,
    type VMEStatus,
    type InfractionRecord,
    type TrainingStatusData,
    type PendingApproval,
    type TeamPerformance,
    type EnvironmentIncident
} from '@/lib/actions/reports';

// Tenant Context
import { useTenant } from '@/lib/TenantProvider';

// Departments and Zones (for filters)
const DEPARTMENTS = ['Tous', 'Process', 'Maintenance', 'Mining', 'HSE', 'Logistique'];
const ZONES = ['Toutes', 'Cobalt', 'RGA', 'Leaching', 'Flotation', 'Utilities', 'Mine Pit'];

// Fallback data when database is empty
const FALLBACK_INFRACTIONS: InfractionRecord[] = [
    { id: '1', agent: 'Patrice TSHILOMBO', type: 'Non-port EPI', zone: 'Cobalt', dept: 'Process', date: '2026-01-10', sanction: 'Avertissement', status: 'pending' },
    { id: '2', agent: 'Robert KALALA', type: 'Excès de vitesse VME', zone: 'Mine Pit', dept: 'Mining', date: '2026-01-09', sanction: 'Suspension 1j', status: 'applied' },
];

const FALLBACK_ENVIRONMENT: EnvironmentIncident[] = [
    { id: '1', type: 'Déversement mineur', location: 'Zone stockage', impact: 'low', status: 'resolved', date: '2026-01-08' },
    { id: '2', type: 'Émission poussière excessive', location: 'Mine Pit', impact: 'medium', status: 'monitoring', date: '2026-01-10' },
    { id: '3', type: 'Rejet eau hors norme', location: 'Effluent', impact: 'high', status: 'action_required', date: '2026-01-11' },
];

export default function CEOCockpitPage() {
    const [activeTab, setActiveTab] = useState<'global' | 'hse' | 'vme' | 'formation' | 'infractions' | 'environment'>('global');
    const [selectedDept, setSelectedDept] = useState('Tous');
    const [selectedZone, setSelectedZone] = useState('Toutes');
    const [loading, setLoading] = useState(true);

    // Presentation Mode & Meeting Notes
    const [presentationMode, setPresentationMode] = useState(false);
    const [showNotes, setShowNotes] = useState(false);
    const [meetingNotes, setMeetingNotes] = useState('');
    const [meetingTimer, setMeetingTimer] = useState(0);
    const [timerActive, setTimerActive] = useState(false);

    // Database Data
    const [hseRisks, setHseRisks] = useState<HSERisk[]>([]);
    const [vmeStatus, setVmeStatus] = useState<VMEStatus[]>([]);
    const [infractions, setInfractions] = useState<InfractionRecord[]>(FALLBACK_INFRACTIONS);
    const [trainingStatus, setTrainingStatus] = useState<TrainingStatusData>({
        completed: 0, inProgress: 0, overdue: 0, upcoming: 0, byDepartment: []
    });
    const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
    const [teamPerformance, setTeamPerformance] = useState<TeamPerformance[]>([]);
    const [environmentData, setEnvironmentData] = useState<EnvironmentIncident[]>(FALLBACK_ENVIRONMENT);

    // Tenant context
    const { currentTenant } = useTenant?.() || { currentTenant: null };
    const activeCompanyId = currentTenant?.id || "";

    // Load data from database
    const loadData = useCallback(async () => {
        if (!activeCompanyId) {
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const data = await getReportsPageData(activeCompanyId);

            setHseRisks(data.hseRisks);
            setVmeStatus(data.vmeStatus);
            setTrainingStatus(data.trainingStatus);
            setPendingApprovals(data.pendingApprovals);
            setTeamPerformance(data.teamPerformance);

            // Use fallback if no data
            if (data.infractions.length > 0) setInfractions(data.infractions);
            if (data.environmentIncidents.length > 0) setEnvironmentData(data.environmentIncidents);
        } catch (error) {
            console.error('Error loading reports data:', error);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Calculate filtered data
    const filteredHSE = useMemo(() => hseRisks.filter(r =>
        (selectedDept === 'Tous' || r.dept === selectedDept) &&
        (selectedZone === 'Toutes' || r.zone === selectedZone)
    ), [hseRisks, selectedDept, selectedZone]);

    const filteredVME = useMemo(() => vmeStatus.filter(v =>
        (selectedZone === 'Toutes' || v.zone === selectedZone)
    ), [vmeStatus, selectedZone]);

    const filteredInfractions = useMemo(() => infractions.filter(i =>
        (selectedDept === 'Tous' || i.dept === selectedDept) &&
        (selectedZone === 'Toutes' || i.zone === selectedZone)
    ), [infractions, selectedDept, selectedZone]);

    const filteredTeams = useMemo(() => teamPerformance.filter(t =>
        (selectedDept === 'Tous' || t.dept === selectedDept) &&
        (selectedZone === 'Toutes' || t.zone === selectedZone)
    ), [teamPerformance, selectedDept, selectedZone]);

    // KPI Summary
    const kpis = useMemo(() => ({
        criticalAlerts: hseRisks.filter(r => r.severity === 'critical').length + pendingApprovals.filter(p => p.urgency === 'critical').length,
        vmeIssues: vmeStatus.filter(v => v.status !== 'operational').length,
        pendingInfractions: infractions.filter(i => i.status === 'pending').length,
        overdueTraining: trainingStatus.overdue,
        envIncidents: environmentData.filter(e => e.status === 'action_required').length,
        pendingApprovals: pendingApprovals.length,
    }), [hseRisks, vmeStatus, infractions, trainingStatus, pendingApprovals, environmentData]);

    // AI-Generated Insights based on data
    const criticalInsights = useMemo(() => {
        const insights: { id: number; text: string; type: 'critical' | 'warning' | 'info'; action: string }[] = [];

        if (kpis.criticalAlerts > 0) {
            insights.push({ id: 1, text: `${kpis.criticalAlerts} alertes critiques nécessitent une action immédiate`, type: 'critical', action: 'Voir HSE' });
        }
        if (kpis.overdueTraining > 10) {
            insights.push({ id: 2, text: `${kpis.overdueTraining} formations en retard - risque de non-conformité`, type: 'warning', action: 'Planifier' });
        }
        if (pendingApprovals.some(p => p.waitingDays > 5)) {
            insights.push({ id: 3, text: `Approbations bloquées depuis +5 jours (impact productivité)`, type: 'warning', action: 'Approuver' });
        }
        if (vmeStatus.filter(v => v.status === 'critical').length > 0) {
            insights.push({ id: 4, text: `Équipements critiques hors service - vérifier maintenance`, type: 'critical', action: 'Voir VME' });
        }
        if (teamPerformance.some(t => t.score < 80)) {
            insights.push({ id: 5, text: `Équipes sous-performantes identifiées - coaching recommandé`, type: 'info', action: 'Analyser' });
        }

        return insights.slice(0, 5);
    }, [kpis, pendingApprovals, vmeStatus, teamPerformance]);

    // AI Recommendations
    const aiRecommendations = useMemo(() => {
        const recs: { id: number; text: string; priority: string; department: string }[] = [];

        const overdueHSE = hseRisks.filter(r => r.daysOpen > 10);
        if (overdueHSE.length > 0) {
            recs.push({ id: 1, text: `Prioriser la clôture de ${overdueHSE.length} incident(s) ouvert(s) depuis +10 jours`, priority: 'high', department: 'HSE' });
        }

        const criticalVME = vmeStatus.filter(v => v.status === 'critical');
        if (criticalVME.length > 0) {
            recs.push({ id: 2, text: `Planifier inspection VME urgente pour ${criticalVME.length} équipement(s)`, priority: 'critical', department: 'Maintenance' });
        }

        const lowTeams = teamPerformance.filter(t => t.safety < 90);
        if (lowTeams.length > 0) {
            recs.push({ id: 3, text: `Former ${lowTeams.length} équipe(s) avec score sécurité < 90%`, priority: 'medium', department: 'Formation' });
        }

        return recs.slice(0, 4);
    }, [hseRisks, vmeStatus, teamPerformance]);

    // Timer effect for presentation mode
    React.useEffect(() => {
        let interval: NodeJS.Timeout;
        if (timerActive) {
            interval = setInterval(() => setMeetingTimer(t => t + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [timerActive]);

    const formatTimer = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-purple-400 mx-auto mb-4" />
                    <p className="text-slate-400">Chargement du Cockpit CEO...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen bg-slate-950 font-sans text-white transition-all ${presentationMode ? 'p-4' : 'p-8'}`}>

            {/* HEADER */}
            <div className={`flex justify-between items-end mb-6 ${presentationMode ? 'mb-4' : ''}`}>
                <div>
                    <h1 className={`font-black text-slate-50 tracking-tight ${presentationMode ? 'text-4xl' : 'text-3xl'}`}>Cockpit Opérationnel CEO</h1>
                    {!presentationMode && <p className="text-slate-400 text-sm font-medium mt-1">Tableau de bord temps réel • HSE • VME • Formation • Environnement</p>}
                </div>
                <div className="flex items-center gap-3">
                    {/* PRESENTATION MODE TOGGLE */}
                    <button
                        onClick={() => setPresentationMode(!presentationMode)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${presentationMode
                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                            : 'bg-slate-800 text-slate-300 hover:bg-purple-600 hover:text-white'
                            }`}
                        title="Mode Présentation"
                    >
                        <Eye size={18} />
                        {presentationMode ? 'Quitter Présentation' : 'Mode Réunion'}
                    </button>

                    {/* MEETING TIMER */}
                    {presentationMode && (
                        <div className="flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-2">
                            <button
                                onClick={() => setTimerActive(!timerActive)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${timerActive ? 'bg-red-500' : 'bg-emerald-500'}`}
                            >
                                {timerActive ? <XCircle size={16} /> : <Clock size={16} />}
                            </button>
                            <span className="font-mono text-2xl text-white font-bold">{formatTimer(meetingTimer)}</span>
                            <button onClick={() => setMeetingTimer(0)} className="text-slate-400 hover:text-white">
                                <Activity size={16} />
                            </button>
                        </div>
                    )}

                    {/* NOTES TOGGLE */}
                    <button
                        onClick={() => setShowNotes(!showNotes)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${showNotes
                            ? 'bg-amber-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-amber-600 hover:text-white'
                            }`}
                    >
                        <ClipboardCheck size={18} />
                        Notes
                    </button>

                    {/* CRITICAL PULSE INDICATOR */}
                    {kpis.criticalAlerts > 0 && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-xl animate-pulse">
                            <AlertOctagon className="text-red-500" size={20} />
                            <span className="text-red-400 font-black">{kpis.criticalAlerts} CRITIQUE(S)</span>
                        </div>
                    )}
                    {!presentationMode && <span className="text-xs text-slate-500">{new Date().toLocaleString('fr-FR')}</span>}
                </div>
            </div>

            {/* FILTERS */}
            {!presentationMode && (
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
            )}

            {/* CRITICAL INSIGHTS SECTION */}
            {criticalInsights.length > 0 && (
                <div className={`bg-gradient-to-r from-slate-800/80 to-slate-900/80 border border-slate-700 rounded-2xl p-5 mb-6 ${presentationMode ? 'text-lg' : ''}`}>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                            <Zap className="text-white" size={20} />
                        </div>
                        <div>
                            <h3 className="font-black text-white uppercase tracking-wider">Points d&apos;Attention Aujourd&apos;hui</h3>
                            <p className="text-xs text-slate-400">Insights générés automatiquement depuis la base de données</p>
                        </div>
                    </div>
                    <div className={`grid gap-3 ${presentationMode ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                        {criticalInsights.map(insight => (
                            <div
                                key={insight.id}
                                className={`flex items-center gap-3 p-3 rounded-xl border ${insight.type === 'critical' ? 'bg-red-500/20 border-red-500/50' :
                                    insight.type === 'warning' ? 'bg-amber-500/20 border-amber-500/50' :
                                        'bg-blue-500/20 border-blue-500/50'
                                    }`}
                            >
                                <div className={`w-3 h-3 rounded-full ${insight.type === 'critical' ? 'bg-red-500 animate-pulse' :
                                    insight.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                                    }`} />
                                <p className={`flex-1 font-medium ${presentationMode ? 'text-base' : 'text-sm'} text-white`}>{insight.text}</p>
                                <button className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${insight.type === 'critical' ? 'bg-red-500 text-white' :
                                    insight.type === 'warning' ? 'bg-amber-500 text-black' : 'bg-blue-500 text-white'
                                    }`}>
                                    {insight.action}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* AI RECOMMENDATIONS */}
            {!presentationMode && aiRecommendations.length > 0 && (
                <div className="bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border border-purple-500/30 rounded-2xl p-5 mb-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                            <Target className="text-white" size={20} />
                        </div>
                        <div>
                            <h3 className="font-black text-white uppercase tracking-wider flex items-center gap-2">
                                Recommandations IA
                                <span className="text-[10px] bg-purple-500 px-2 py-0.5 rounded font-bold">LIVE</span>
                            </h3>
                            <p className="text-xs text-slate-400">Actions suggérées basées sur vos données</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {aiRecommendations.map(rec => (
                            <div
                                key={rec.id}
                                className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-purple-500/50 transition group"
                            >
                                <div className={`w-2 h-full min-h-[40px] rounded-full ${rec.priority === 'critical' ? 'bg-red-500' :
                                    rec.priority === 'high' ? 'bg-amber-500' : 'bg-blue-500'
                                    }`} />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-white">{rec.text}</p>
                                    <p className="text-[10px] text-slate-500">{rec.department}</p>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition">
                                    <button className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-[10px] font-bold hover:bg-emerald-500 hover:text-white transition">
                                        Créer Tâche
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MEETING NOTES SIDEBAR */}
            {showNotes && (
                <div className="fixed right-0 top-0 h-full w-96 bg-slate-900 border-l border-slate-700 p-6 z-50 animate-in slide-in-from-right duration-300">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-black text-white text-lg">📝 Notes de Réunion</h3>
                        <button onClick={() => setShowNotes(false)} className="text-slate-400 hover:text-white">
                            <XCircle size={24} />
                        </button>
                    </div>
                    <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        <textarea
                            value={meetingNotes}
                            onChange={(e) => setMeetingNotes(e.target.value)}
                            placeholder="Capturez les décisions et actions de cette réunion..."
                            className="w-full h-96 bg-slate-800 border border-slate-700 rounded-xl p-4 text-white text-sm resize-none outline-none focus:border-amber-500 transition"
                        />
                    </div>
                    <button className="w-full py-3 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-500 transition flex items-center justify-center gap-2">
                        <CheckCircle2 size={18} />
                        Sauvegarder Notes
                    </button>
                </div>
            )}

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
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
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

                    {/* CRITICAL ALERTS BANNER */}
                    {kpis.criticalAlerts > 0 && (
                        <div className="bg-gradient-to-r from-red-900/80 to-red-800/60 border-2 border-red-500 rounded-2xl p-5 animate-pulse">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-red-500/30 rounded-xl flex items-center justify-center animate-bounce">
                                        <Flame className="text-red-400" size={28} />
                                    </div>
                                    <div>
                                        <p className="text-red-400 font-black text-lg uppercase tracking-wider">🚨 ALERTES CRITIQUES ACTIVES</p>
                                        <p className="text-slate-300 text-sm">{hseRisks.filter(r => r.severity === 'critical').length} risques HSE + {pendingApprovals.filter(p => p.urgency === 'critical').length} approbations en attente</p>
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

                    {/* PENDING APPROVALS */}
                    {pendingApprovals.length > 0 && (
                        <div className="bg-gradient-to-r from-cyan-900/50 to-blue-900/50 rounded-2xl border-2 border-cyan-500/50 p-6">
                            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                                <Timer className="text-cyan-400 animate-spin" size={24} style={{ animationDuration: '3s' }} />
                                APPROBATIONS EN ATTENTE - ACTION REQUISE
                            </h3>
                            <div className="space-y-3">
                                {pendingApprovals.map(approval => (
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
                    )}

                    {/* TEAM PERFORMANCE + HSE RISKS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Team Performance */}
                        <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
                            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                                <Users className="text-purple-400" size={20} />
                                Performance Équipes
                            </h3>
                            <div className="space-y-3">
                                {filteredTeams.slice(0, 5).map(team => (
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
                                {filteredTeams.length === 0 && (
                                    <p className="text-slate-500 text-center py-4">Aucune donnée d&apos;équipe disponible</p>
                                )}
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
                                {filteredHSE.length === 0 && (
                                    <p className="text-slate-500 text-center py-4">Aucun risque HSE actif</p>
                                )}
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
                                <div key={risk.id} className={`p-4 flex items-center gap-4 ${risk.severity === 'critical' ? 'bg-red-500/10 animate-pulse' : ''}`}>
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
                            {filteredHSE.length === 0 && (
                                <p className="text-slate-500 text-center py-8">Aucun incident HSE trouvé</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* VME TAB */}
            {activeTab === 'vme' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="bg-emerald-500/20 border border-emerald-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-emerald-400">{vmeStatus.filter(v => v.status === 'operational').length}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Opérationnels</p>
                        </div>
                        <div className="bg-amber-500/20 border border-amber-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-amber-400">{vmeStatus.filter(v => v.status === 'warning').length}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Attention</p>
                        </div>
                        <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-5 text-center animate-pulse">
                            <p className="text-3xl font-black text-red-400">{vmeStatus.filter(v => v.status === 'critical').length}</p>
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
                        {filteredVME.length === 0 && (
                            <p className="text-slate-500 text-center py-8">Aucun équipement VME trouvé</p>
                        )}
                    </div>
                </div>
            )}

            {/* FORMATION TAB */}
            {activeTab === 'formation' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-emerald-500/20 border border-emerald-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-emerald-400">{trainingStatus.completed}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Complétées</p>
                        </div>
                        <div className="bg-blue-500/20 border border-blue-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-blue-400">{trainingStatus.inProgress}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">En Cours</p>
                        </div>
                        <div className="bg-red-500/20 border border-red-500/50 rounded-2xl p-5 text-center animate-pulse">
                            <p className="text-3xl font-black text-red-400">{trainingStatus.overdue}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">En Retard</p>
                        </div>
                        <div className="bg-purple-500/20 border border-purple-500/50 rounded-2xl p-5 text-center">
                            <p className="text-3xl font-black text-purple-400">{trainingStatus.upcoming}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">À Venir</p>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
                        <h3 className="font-bold text-white mb-4">Formation par Département</h3>
                        <div className="space-y-4">
                            {trainingStatus.byDepartment.map(dept => (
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
                            {trainingStatus.byDepartment.length === 0 && (
                                <p className="text-slate-500 text-center py-4">Aucune donnée de formation disponible</p>
                            )}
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
                        {environmentData.map(env => (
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
