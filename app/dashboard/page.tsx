"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    Users, Calendar, CheckCircle, AlertTriangle, TrendingUp, Filter,
    Clock, Zap, Activity, ChevronRight, Bell, Shield, MapPin, Building2,
    Plane, Gauge, Fuel, Target, BarChart3, Truck, Leaf, FileWarning,
    GraduationCap, ArrowUpRight, ArrowDownRight, Loader2, AlertOctagon, ClipboardCheck
} from 'lucide-react';

// --- HOOKS DYNAMIQUES ---
import { useAlerts } from '@/lib/useAlerts';
import { useMasterCaution } from '@/lib/useMasterCaution';
import { useFinancialTicker } from '@/lib/useFinancialTicker';
import { AlertsPanel, AlertBadge } from '@/components/AlertsPanel';
import { useTenant } from '@/lib/TenantProvider';
import { getHRStats, getAgents, getIncidents, getTrainingSessions } from '@/lib/actions/hr';

// --- EPSYLON SEED DATA ---
import { DEPARTMENTS as EPSYLON_DEPTS, SITE_ZONES, getDashboardStats, getHSEStats, getVMEStats, getDepartmentKPIs, getZoneRiskStatus, HSE_INCIDENTS, VME_EQUIPMENT, EMPLOYEES } from '@/lib/seed';

// --- DEPARTMENTS & ZONES from Epsylon Data ---
const DEPARTMENTS = ['Tous', ...EPSYLON_DEPTS.map(d => d.name)];
const ZONES = ['Toutes', ...SITE_ZONES.map(z => z.name)];

// --- DONNÉES SIMULÉES ---
const DATA_TENDANCE = [
    { name: 'Jan', presence: 120 },
    { name: 'Fév', presence: 135 },
    { name: 'Mar', presence: 160 },
    { name: 'Avr', presence: 145 },
    { name: 'Mai', presence: 190 },
    { name: 'Juin', presence: 210 },
    { name: 'Juil', presence: 170 },
    { name: 'Août', presence: 110 },
    { name: 'Sep', presence: 185 },
    { name: 'Oct', presence: 230 },
    { name: 'Nov', presence: 245 },
    { name: 'Déc', presence: 190 },
];

const TIMELINE_ACTIVITIES = [
    { id: 1, type: 'session', agent: 'Équipe HSE', action: 'Inspection flotte VME complétée', course: '100% conformité', time: 'Il y a 10 min', status: 'success' },
    { id: 2, type: 'session', agent: 'Jean-Pierre MUKENDI', action: 'a obtenu sa certification', course: 'Travail en Hauteur', time: 'Il y a 25 min', status: 'success' },
    { id: 3, type: 'alert', agent: 'Système', action: 'Rappel renouvellement permis', course: '3 agents - J-15', time: 'Il y a 45 min', status: 'info' },
    { id: 4, type: 'session', agent: 'Marie KABONGO', action: 'a validé l\'évaluation', course: 'Sécurité Machine', time: 'Il y a 1h', status: 'success' },
    { id: 5, type: 'session', agent: 'Départment Logistique', action: 'formation groupe terminée', course: 'Conduite Défensive', time: 'Il y a 2h', status: 'success' },
    { id: 6, type: 'session', agent: 'Site Kolwezi', action: 'audit sécurité validé', course: 'Score: 95%', time: 'Il y a 3h', status: 'success' },
];

export default function DashboardPage() {
    const [activeFilter, setActiveFilter] = useState('week');
    const [showAlertsPanel, setShowAlertsPanel] = useState(false);
    const [loading, setLoading] = useState(true);
    const [dbStats, setDbStats] = useState<any>(null);

    // CEO Cockpit Filters
    const [selectedDepartment, setSelectedDepartment] = useState('Tous');
    const [selectedZone, setSelectedZone] = useState('Toutes');

    // Filtered data based on department/zone selection
    const filteredData = useMemo(() => {
        const deptFilter = selectedDepartment === 'Tous' ? null : selectedDepartment;
        const zoneFilter = selectedZone === 'Toutes' ? null : selectedZone;

        // Filter employees by department
        const filteredEmployees = deptFilter
            ? EMPLOYEES.filter(e => e.department === deptFilter)
            : EMPLOYEES;

        // Filter VME by department
        const filteredVME = deptFilter
            ? VME_EQUIPMENT.filter(v => v.department === deptFilter)
            : VME_EQUIPMENT;

        // Filter incidents by department and zone
        let filteredIncidents = HSE_INCIDENTS;
        if (deptFilter) {
            filteredIncidents = filteredIncidents.filter(i => i.department === deptFilter);
        }
        if (zoneFilter) {
            filteredIncidents = filteredIncidents.filter(i => i.location.includes(zoneFilter));
        }

        return {
            employees: filteredEmployees,
            vme: filteredVME,
            incidents: filteredIncidents,
            openIncidents: filteredIncidents.filter(i => i.status !== 'CLOSED').length,
            vmeActive: filteredVME.filter(v => v.status === 'ACTIVE').length,
            vmeMaintenance: filteredVME.filter(v => v.status === 'MAINTENANCE').length,
        };
    }, [selectedDepartment, selectedZone]);

    // Hot Items - Pending Approvals & Critical Actions (now with filtered counts)
    const hotItems = useMemo(() => [
        { id: 1, type: 'approval', icon: ClipboardCheck, title: 'Validation Permis en attente', count: 3, urgency: 'high', category: 'HSE' },
        { id: 2, type: 'approval', icon: FileWarning, title: 'Incidents non clôturés', count: filteredData.openIncidents, urgency: filteredData.openIncidents > 3 ? 'critical' : 'high', category: 'HSE' },
        { id: 3, type: 'alert', icon: Truck, title: 'Véhicules VME - Maintenance', count: filteredData.vmeMaintenance, urgency: filteredData.vmeMaintenance > 3 ? 'critical' : 'medium', category: 'VME' },
        { id: 4, type: 'training', icon: GraduationCap, title: 'Formations expirantes J-30', count: 8, urgency: 'high', category: 'Training' },
        { id: 5, type: 'env', icon: Leaf, title: 'Alertes Environnement actives', count: 1, urgency: 'medium', category: 'Environment' },
    ], [filteredData]);

    // Team Performance Scores (filtered by department if selected)
    const teamScores = useMemo(() => {
        const hseStats = getHSEStats();
        const allTeams = [
            { team: 'Mining (L. Crabbe)', dept: 'Mining', score: 92, trend: 'up', incidents: hseStats.byType.accident },
            { team: 'Process Plant (J.C. Sindani)', dept: 'Process Plant', score: 94, trend: 'up', incidents: 0 },
            { team: 'Engineering (A. Thiel)', dept: 'Engineering', score: 88, trend: 'down', incidents: 1 },
            { team: 'Security (P. Sinyembo)', dept: 'Security', score: 98, trend: 'stable', incidents: 0 },
            { team: 'Supply Chain (R. De Wet)', dept: 'Supply Chain', score: 95, trend: 'up', incidents: 0 },
            { team: 'Environment (H. Munung)', dept: 'Environment and Community', score: 91, trend: 'up', incidents: 0 },
            { team: 'HR (M. Eliane)', dept: 'Human Ressources', score: 96, trend: 'stable', incidents: 0 },
            { team: 'Medical (O. Sadovyi)', dept: 'Medical', score: 99, trend: 'up', incidents: 0 },
        ];

        if (selectedDepartment !== 'Tous') {
            return allTeams.filter(t => t.dept === selectedDepartment);
        }
        return allTeams.slice(0, 5); // Show top 5 when not filtered
    }, [selectedDepartment]);

    // Tenant context for multi-tenant filtering
    const { currentTenant } = useTenant();

    // Hooks dynamiques
    const { alerts, summary: alertsSummary } = useAlerts();
    const { hasMasterCaution, companyStatus, criticalStatuses, getCautionLevelConfig } = useMasterCaution();
    const { currentItem, summary: financialSummary, formatAmount, isPaused, togglePause, next } = useFinancialTicker();

    // Load real data from database
    useEffect(() => {
        async function loadData() {
            try {
                const companyId = currentTenant?.id;
                const [stats, agents, incidents, sessions] = await Promise.all([
                    getHRStats(companyId),
                    getAgents(companyId, undefined, 10), // Recent agents
                    getIncidents(companyId),
                    getTrainingSessions(companyId),
                ]);
                setDbStats({
                    ...stats,
                    recentAgents: agents,
                    incidents,
                    sessions,
                });
                console.log('📊 Dashboard DB loaded:', { tenant: currentTenant?.name, stats });
            } catch (error) {
                console.error('Error loading dashboard data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [currentTenant?.id]);

    // KPI Values - now from database
    const kpiData = useMemo(() => ({
        totalPresences: dbStats?.totalAgents || 0,
        attendanceRate: companyStatus?.globalScore || (dbStats?.activeAgents && dbStats?.totalAgents ? Math.round((dbStats.activeAgents / dbStats.totalAgents) * 100) : 85),
        sessionsCompleted: dbStats?.sessions || 0,
        absenteeRate: dbStats?.totalAgents ? Math.round(((dbStats.totalAgents - (dbStats.activeAgents || 0)) / dbStats.totalAgents) * 100) : 15,
        complianceRate: companyStatus?.components?.find((c: any) => c.category === 'HSE')?.value || (100 - (dbStats?.openIncidents || 0) * 5),
        activeCerts: dbStats?.trainers ? dbStats.trainers * 10 + (dbStats?.trainingModules || 0) * 5 : 0
    }), [dbStats, companyStatus]);

    // Circular Gauge Component
    const CircularGauge = ({ value, max = 100, size = 120, strokeWidth = 8, color, label, sublabel }: any) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const progress = (value / max) * circumference;
        const offset = circumference - progress;

        return (
            <div className="relative flex flex-col items-center">
                <svg width={size} height={size} className="transform -rotate-90">
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth={strokeWidth}
                    />
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        className="transition-all duration-1000 ease-out"
                        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-slate-50">{typeof value === 'number' ? value.toFixed(0) : value}{max === 100 ? '%' : ''}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{sublabel}</span>
                </div>
            </div>
        );
    };

    // Check if company is new (no data)
    const isNewCompany = !loading && (!dbStats?.totalAgents || dbStats.totalAgents === 0);

    // Welcome Section for New Companies
    const WelcomeSection = () => (
        <div className="mb-8 bg-gradient-to-r from-blue-900/50 to-purple-900/30 backdrop-blur rounded-3xl p-8 border border-blue-500/30 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <span className="text-4xl">🎉</span>
                </div>
                <div className="flex-1">
                    <h2 className="text-2xl font-black text-slate-50 mb-2">
                        Bienvenue sur SafeEquip, {currentTenant?.name || 'Nouvelle Entreprise'} !
                    </h2>
                    <p className="text-slate-400 mb-4">
                        Votre espace de gestion HSE, VME et Formation est prêt. Commencez par configurer votre organisation.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <a href="/resources" className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm rounded-xl transition flex items-center gap-2 shadow-lg shadow-blue-500/30">
                            <Users size={18} /> Ajouter du Personnel
                        </a>
                        <a href="/training" className="px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white font-black text-sm rounded-xl transition flex items-center gap-2">
                            <GraduationCap size={18} /> Créer des Formations
                        </a>
                        <a href="/vme" className="px-5 py-3 bg-slate-700 hover:bg-slate-600 text-white font-black text-sm rounded-xl transition flex items-center gap-2">
                            <Truck size={18} /> Enregistrer des VME
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">

            {/* 💰 FINANCIAL TICKER BANNER */}
            {currentItem && (
                <div
                    className={`mb-4 ${currentItem.isPositive ? 'bg-gradient-to-r from-emerald-900/60 to-emerald-800/40 border-emerald-500/30' : 'bg-gradient-to-r from-red-900/60 to-red-800/40 border-red-500/30'} border rounded-xl p-3 flex items-center gap-4 cursor-pointer hover:opacity-90 transition`}
                    onClick={next}
                >
                    <div className={`w-10 h-10 ${currentItem.isPositive ? 'bg-emerald-500/30' : 'bg-red-500/30'} rounded-lg flex items-center justify-center`}>
                        <span className="text-xl">{currentItem.icon}</span>
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <span className={`text-lg font-black ${currentItem.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                                {currentItem.isPositive ? '+' : '-'}{formatAmount(currentItem.amount, false)}
                            </span>
                            {currentItem.isPositive ?
                                <ArrowUpRight className="text-emerald-400" size={18} /> :
                                <ArrowDownRight className="text-red-400" size={18} />
                            }
                        </div>
                        <p className="text-xs text-slate-400">{currentItem.text}</p>
                    </div>
                    <div className="text-right">
                        <p className={`text-sm font-bold ${financialSummary.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            Net: {formatAmount(financialSummary.netImpact)}
                        </p>
                        <p className="text-[10px] text-slate-500">Impact Journée</p>
                    </div>
                </div>
            )}

            {/* 🚨 MASTER CAUTION - DYNAMIC */}
            {hasMasterCaution && criticalStatuses[0] && (
                <div className="mb-6 bg-gradient-to-r from-amber-900/80 to-red-900/60 border border-amber-500/50 rounded-2xl p-4 flex items-center gap-4 backdrop-blur-sm animate-pulse">
                    <div className="w-14 h-14 bg-amber-500/30 rounded-xl flex items-center justify-center border border-amber-400/50">
                        <AlertTriangle className="text-amber-400" size={28} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-amber-500 text-black text-[10px] font-black uppercase rounded">MASTER CAUTION</span>
                            <span className="text-amber-400 text-xs font-bold">
                                {criticalStatuses[0].entityName} - Score: {criticalStatuses[0].globalScore.toFixed(0)}%
                            </span>
                        </div>
                        <p className="text-sm text-slate-200">
                            {criticalStatuses[0].activeAlerts[0]?.message || 'Score global critique détecté'}
                            <span className="text-red-400 font-black ml-2">
                                ACTION REQUISE
                            </span>
                        </p>
                    </div>
                    <button
                        title="Acquitter l'alerte"
                        className="px-4 py-2 bg-amber-500/20 border border-amber-500/50 rounded-xl text-xs font-black text-amber-400 hover:bg-amber-500/30 transition"
                    >
                        ACKNOWLEDGE
                    </button>
                </div>
            )}

            {/* 🎉 WELCOME SECTION FOR NEW COMPANIES */}
            {isNewCompany && <WelcomeSection />}

            {/* HEADER */}
            <div className="flex justify-between items-end mb-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-50 tracking-tight">CEO Cockpit</h1>
                    <p className="text-slate-400 text-sm font-medium mt-1">Vue opérationnelle • HSE • VME • Environnement • Formation</p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Alerts Badge */}
                    <button
                        onClick={() => setShowAlertsPanel(!showAlertsPanel)}
                        title="Afficher les alertes"
                        className="relative p-2 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-amber-500/50 transition"
                    >
                        <Bell className="text-slate-400" size={20} />
                        <AlertBadge count={alertsSummary.total} />
                    </button>

                    {/* Filter buttons */}
                    <div className="flex gap-2">
                        {['day', 'week', 'month', 'year'].map(f => (
                            <button
                                key={f}
                                onClick={() => setActiveFilter(f)}
                                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition ${activeFilter === f
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-blue-500/50 hover:text-blue-400'
                                    }`}
                            >
                                {f === 'day' ? 'Jour' : f === 'week' ? 'Semaine' : f === 'month' ? 'Mois' : 'Année'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* 🎯 CEO FILTERS BAR - Department & Zone */}
            <div className="mb-6 bg-slate-900/50 backdrop-blur rounded-2xl p-4 border border-slate-800 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    <Building2 className="text-blue-400" size={18} />
                    <span className="text-xs font-black text-slate-400 uppercase">Département:</span>
                    <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        aria-label="Sélectionner un département"
                        className="bg-slate-800 border border-slate-700 text-slate-200 text-sm font-bold rounded-xl px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                    >
                        {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="text-emerald-400" size={18} />
                    <span className="text-xs font-black text-slate-400 uppercase">Zone:</span>
                    <select
                        value={selectedZone}
                        onChange={(e) => setSelectedZone(e.target.value)}
                        aria-label="Sélectionner une zone"
                        className="bg-slate-800 border border-slate-700 text-slate-200 text-sm font-bold rounded-xl px-3 py-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                    >
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                </div>
                <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
                    <Filter size={14} />
                    <span>Filtres actifs: <span className="text-blue-400 font-bold">{selectedDepartment}</span> / <span className="text-emerald-400 font-bold">{selectedZone}</span></span>
                </div>
            </div>

            {/* ALERTS PANEL SLIDEOUT */}
            {showAlertsPanel && (
                <div className="fixed top-0 right-0 h-full w-[450px] bg-slate-900/95 backdrop-blur-xl border-l border-slate-700 z-50 shadow-2xl overflow-y-auto">
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black text-slate-50">Centre d'Alertes</h2>
                            <button
                                onClick={() => setShowAlertsPanel(false)}
                                className="p-2 hover:bg-slate-800 rounded-lg transition"
                            >
                                ✕
                            </button>
                        </div>
                        <AlertsPanel />
                    </div>
                </div>
            )}

            {/* KPI GAUGES ROW - Company Overview */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={95} color="#10b981" sublabel="Score" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-emerald-400 transition-colors">🛡️ Sécurité</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-blue-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={kpiData.complianceRate} color="#3b82f6" sublabel="Conformité" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-blue-400 transition-colors">📋 HSE</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-purple-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={78} max={100} color="#a855f7" sublabel="Achevée" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-purple-400 transition-colors">📚 Formation</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={92} max={100} color="#06b6d4" sublabel="Conforme" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-cyan-400 transition-colors">🚛 Flotte VME</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-amber-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={kpiData.activeCerts} max={1000} color="#f59e0b" sublabel="Actifs" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-amber-400 transition-colors">🎫 Permis</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-green-500/50 transition-all duration-300 text-center card-hover group">
                    <CircularGauge value={kpiData.attendanceRate} color="#22c55e" sublabel="Présents" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase group-hover:text-green-400 transition-colors">👷 Effectifs</p>
                </div>
            </div>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* 🔥 HOT ITEMS - Pending Approvals & Critical Actions (2/3) */}
                <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center animate-pulse">
                                <AlertOctagon className="text-red-400" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-50">Hot Items</h3>
                                <p className="text-xs text-slate-500">Actions urgentes & Approbations en attente</p>
                            </div>
                        </div>
                        <span className="text-xs font-black text-red-400 bg-red-500/20 px-3 py-1 rounded-full animate-pulse">
                            {hotItems.reduce((sum, item) => sum + item.count, 0)} en attente
                        </span>
                    </div>

                    <div className="space-y-3">
                        {hotItems.map((item) => {
                            const Icon = item.icon;
                            const urgencyColors: Record<string, string> = {
                                critical: 'border-red-500/50 bg-red-500/10',
                                high: 'border-amber-500/50 bg-amber-500/10',
                                medium: 'border-blue-500/50 bg-blue-500/10',
                            };
                            const textColors: Record<string, string> = {
                                critical: 'text-red-400',
                                high: 'text-amber-400',
                                medium: 'text-blue-400',
                            };
                            const isCritical = item.urgency === 'critical';

                            return (
                                <div
                                    key={item.id}
                                    className={`flex items-center gap-4 p-4 rounded-2xl border ${urgencyColors[item.urgency]} hover:scale-[1.01] transition-all cursor-pointer ${isCritical ? 'animate-pulse' : ''}`}
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isCritical ? 'bg-red-500/30 animate-pulse' : 'bg-slate-800'}`}>
                                        <Icon className={textColors[item.urgency]} size={24} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-slate-200">{item.title}</p>
                                        <p className="text-xs text-slate-500">{item.category}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-2xl font-black ${textColors[item.urgency]}`}>{item.count}</span>
                                        <p className="text-[10px] text-slate-500 uppercase">en attente</p>
                                    </div>
                                    <ChevronRight className="text-slate-600" size={20} />
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 📊 TEAM PERFORMANCE (1/3) */}
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                <TrendingUp className="text-emerald-400" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-50">Performance Équipes</h3>
                                <p className="text-xs text-slate-500">Scores du jour</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {teamScores.map((team, idx) => {
                            const scoreColor = team.score >= 95 ? 'text-emerald-400' : team.score >= 85 ? 'text-blue-400' : 'text-amber-400';
                            const barColor = team.score >= 95 ? 'bg-emerald-500' : team.score >= 85 ? 'bg-blue-500' : 'bg-amber-500';
                            const trendIcon = team.trend === 'up' ? '↑' : team.trend === 'down' ? '↓' : '→';
                            const trendColor = team.trend === 'up' ? 'text-emerald-400' : team.trend === 'down' ? 'text-red-400' : 'text-slate-400';

                            return (
                                <div key={idx} className="p-3 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold text-slate-200">{team.team}</span>
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xl font-black ${scoreColor}`}>{team.score}%</span>
                                            <span className={`text-sm ${trendColor}`}>{trendIcon}</span>
                                        </div>
                                    </div>
                                    <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${barColor} rounded-full transition-all duration-500`}
                                            style={{ width: `${team.score}%` }}
                                        />
                                    </div>
                                    {team.incidents > 0 && (
                                        <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                                            <AlertTriangle size={10} /> {team.incidents} incident(s) ouvert(s)
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ACTIVITY TIMELINE (1/3) */}
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                <Activity className="text-purple-400" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-50">Activité Live</h3>
                                <p className="text-xs text-slate-500">Timeline temps réel</p>
                            </div>
                        </div>
                        <Bell className="text-slate-500" size={18} />
                    </div>

                    {/* Timeline with luminous connector */}
                    <div className="relative">
                        <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-slate-700" style={{ boxShadow: '0 0 8px rgba(139, 92, 246, 0.5)' }} />

                        <div className="space-y-1">
                            {TIMELINE_ACTIVITIES.map((activity, idx) => {
                                const statusColors: Record<string, string> = {
                                    success: 'bg-emerald-500 shadow-emerald-500/50',
                                    warning: 'bg-amber-500 shadow-amber-500/50',
                                    error: 'bg-red-500 shadow-red-500/50',
                                    info: 'bg-blue-500 shadow-blue-500/50'
                                };
                                return (
                                    <div key={activity.id} className="relative pl-8 py-4 hover:bg-slate-800/30 rounded-xl transition -ml-2 px-4">
                                        <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full ${statusColors[activity.status]} shadow-lg flex items-center justify-center`}>
                                            <div className="w-2 h-2 bg-white rounded-full" />
                                        </div>

                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm text-slate-200">
                                                    <span className="font-medium text-slate-50">{activity.agent}</span>
                                                    {' '}<span className="text-slate-400">{activity.action}</span>
                                                </p>
                                                <p className="text-xs text-blue-400 mt-0.5">{activity.course}</p>
                                            </div>
                                            <span className="text-[10px] text-slate-500 whitespace-nowrap">{activity.time}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

            </div>

            {/* QUICK STATS ROW - Positive Company Highlights */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="bg-gradient-to-br from-emerald-900/50 to-slate-900/50 backdrop-blur rounded-2xl p-5 border border-emerald-700/50 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <Shield className="text-emerald-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-emerald-400">47</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase">Jours sans Incident</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-900/50 to-slate-900/50 backdrop-blur rounded-2xl p-5 border border-purple-700/50 flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <Calendar className="text-purple-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-purple-400">12</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase">Formations Actives</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-cyan-900/50 to-slate-900/50 backdrop-blur rounded-2xl p-5 border border-cyan-700/50 flex items-center gap-4">
                    <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                        <Gauge className="text-cyan-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-cyan-400">98%</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase">Disponibilité Flotte</p>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-amber-900/50 to-slate-900/50 backdrop-blur rounded-2xl p-5 border border-amber-700/50 flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                        <Users className="text-amber-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-amber-400">{kpiData.totalPresences || 142}</p>
                        <p className="text-[10px] text-slate-400 font-black uppercase">Équipe Active</p>
                    </div>
                </div>
            </div>

        </div>
    );
}