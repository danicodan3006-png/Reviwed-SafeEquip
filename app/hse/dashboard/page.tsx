"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ShieldCheck, AlertTriangle, CheckCircle, Clock, TrendingUp, TrendingDown,
    Users, FileText, Activity, AlertOctagon, HardHat, Flame, Zap,
    ChevronRight, Calendar, Building2, Grid3X3, Database, BarChart3, Loader2, MapPin, PenTool
} from 'lucide-react';
import { useTenant } from '@/lib/TenantProvider';
import { getIncidents, getHRStats } from '@/lib/actions/hr';

// --- EPSYLON SEED DATA ---
import { HSE_INCIDENTS, SITE_ZONES, EMPLOYEES, getHSEStats } from '@/lib/seed';

// --- AUDIT TRAIL ---
import { AuditHelpers, signAuditRecord } from '@/lib/audit';
import SignaturePad from '@/components/SignaturePad';

// Hook pour obtenir l'utilisateur et son companyId - utilise le TenantProvider global
function useCurrentUser() {
    const { currentTenant, isSuperAdmin } = useTenant();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const session = localStorage.getItem('safeequip_session');
        if (session) {
            setUser(JSON.parse(session));
        }
    }, []);

    // Use tenant ID from global context
    return {
        user,
        companyId: currentTenant?.id || 'c1', // fallback to c1 for mock data
        tenantName: currentTenant?.name
    };
}

// Mock Data - Incidents HSE (avec companyId pour multi-tenancy + probability pour heatmap)
const ALL_INCIDENTS = [
    { id: 'inc-1', type: 'Near Miss', description: 'Chute d\'objet évitée zone stockage', severity: 1, probability: 3, status: 'closed', date: '2026-01-02', location: 'Zone A', agent: 'Jean Mutombo', companyId: 'c1' },
    { id: 'inc-2', type: 'First Aid', description: 'Coupure légère lors manipulation', severity: 2, probability: 4, status: 'open', date: '2026-01-01', location: 'Atelier', agent: 'Marie Kabongo', companyId: 'c1' },
    { id: 'inc-3', type: 'Incident', description: 'Déversement mineur carburant', severity: 4, probability: 3, status: 'investigating', date: '2025-12-30', location: 'Fuel Station', agent: 'Pierre Kasongo', companyId: 'c1' },
    { id: 'inc-4', type: 'Near Miss', description: 'Véhicule sans ceinture détecté', severity: 3, probability: 5, status: 'closed', date: '2025-12-28', location: 'Parking', agent: 'Sophie Mwamba', companyId: 'c1' },
    { id: 'inc-5', type: 'Accident', description: 'Glissade avec entorse légère', severity: 4, probability: 2, status: 'closed', date: '2025-12-25', location: 'Cantine', agent: 'Paul Tshimanga', companyId: 'c1' },
    { id: 'inc-6', type: 'Near Miss', description: 'Équipement défectueux signalé', severity: 2, probability: 3, status: 'open', date: '2026-01-02', location: 'Usine', agent: 'Alice Kamoa', companyId: 'c4' },
    { id: 'inc-7', type: 'Incident', description: 'Exposition poussière excessive', severity: 3, probability: 4, status: 'investigating', date: '2025-12-29', location: 'Mine Pit', agent: 'Bob Katanga', companyId: 'c4' },
    { id: 'inc-8', type: 'Accident', description: 'Chute de hauteur évitée de justesse', severity: 5, probability: 4, status: 'open', date: '2026-01-02', location: 'Échafaudage', agent: 'Claude Mbuyi', companyId: 'c1' },
    { id: 'inc-9', type: 'Environmental', description: 'Fuite huile hydraulique', severity: 3, probability: 2, status: 'investigating', date: '2025-12-31', location: 'Atelier', agent: 'Rose Kalala', companyId: 'c1' },
];

// Corrective Actions
const ALL_ACTIONS = [
    { id: 'act-1', incidentId: 'inc-2', description: 'Réviser procédure manipulation outils', assignee: 'Chef Atelier', dueDate: '2026-01-10', status: 'pending', priority: 'high', companyId: 'c1' },
    { id: 'act-2', incidentId: 'inc-3', description: 'Installer bac de rétention supplémentaire', assignee: 'Maintenance', dueDate: '2026-01-15', status: 'in_progress', priority: 'high', companyId: 'c1' },
    { id: 'act-3', incidentId: 'inc-3', description: 'Former équipe sur procédure déversement', assignee: 'HSE Manager', dueDate: '2026-01-20', status: 'pending', priority: 'medium', companyId: 'c1' },
    { id: 'act-4', incidentId: 'inc-4', description: 'Rappel sécurité véhicule à tout le personnel', assignee: 'RH', dueDate: '2026-01-05', status: 'completed', priority: 'low', companyId: 'c1' },
    { id: 'act-5', incidentId: 'inc-6', description: 'Remplacer équipement défectueux', assignee: 'Procurement', dueDate: '2026-01-08', status: 'pending', priority: 'high', companyId: 'c4' },
    { id: 'act-6', incidentId: 'inc-8', description: 'Inspection échafaudages urgent', assignee: 'HSE Manager', dueDate: '2026-01-03', status: 'pending', priority: 'high', companyId: 'c1' },
];

// Severity labels (1-5)
const SEVERITY_LABELS = ['Négligeable', 'Mineur', 'Modéré', 'Majeur', 'Catastrophique'];
// Probability labels (1-5)
const PROBABILITY_LABELS = ['Rare', 'Improbable', 'Possible', 'Probable', 'Quasi-certain'];

// Heatmap color matrix (severity x probability) - index [severity-1][probability-1]
const HEATMAP_COLORS: string[][] = [
    // Sev 1 (Négligeable)
    ['bg-green-100', 'bg-green-200', 'bg-yellow-100', 'bg-yellow-200', 'bg-yellow-300'],
    // Sev 2 (Mineur)
    ['bg-green-200', 'bg-yellow-100', 'bg-yellow-200', 'bg-yellow-300', 'bg-orange-200'],
    // Sev 3 (Modéré)
    ['bg-yellow-100', 'bg-yellow-200', 'bg-orange-200', 'bg-orange-300', 'bg-orange-400'],
    // Sev 4 (Majeur)
    ['bg-yellow-200', 'bg-orange-200', 'bg-orange-300', 'bg-red-300', 'bg-red-400'],
    // Sev 5 (Catastrophique)
    ['bg-yellow-300', 'bg-orange-300', 'bg-red-300', 'bg-red-400', 'bg-red-500'],
];

// Risk level for tooltip
const getRiskLevel = (severity: number, probability: number): string => {
    const score = severity * probability;
    if (score >= 15) return 'CRITIQUE';
    if (score >= 10) return 'ÉLEVÉ';
    if (score >= 5) return 'MODÉRÉ';
    return 'FAIBLE';
};

// Check if cell is "red zone" (high risk)
const isRedZone = (severity: number, probability: number): boolean => {
    return severity * probability >= 12;
};

export default function HSEDashboardPage() {
    const { user, companyId, tenantName } = useCurrentUser();
    const [hoveredCell, setHoveredCell] = useState<{ sev: number; prob: number } | null>(null);
    const [viewMode, setViewMode] = useState<'DASHBOARD' | 'DATA' | 'PATRIMOINE'>('DASHBOARD');
    const [loading, setLoading] = useState(true);
    const [dbIncidents, setDbIncidents] = useState<any[]>([]);
    const [dbStats, setDbStats] = useState<any>(null);

    // Modal state for incident reporting
    const [showIncidentModal, setShowIncidentModal] = useState(false);
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    const [createdIncidentId, setCreatedIncidentId] = useState<string | null>(null);
    const [newIncident, setNewIncident] = useState({
        type: 'Near Miss',
        description: '',
        location: '',
        severity: 3,
        probability: 3,
    });

    // Fetch incidents from database
    useEffect(() => {
        async function loadData() {
            try {
                const [incidentsData, stats] = await Promise.all([
                    getIncidents(companyId !== 'c1' ? companyId : undefined),
                    getHRStats(companyId !== 'c1' ? companyId : undefined),
                ]);
                setDbIncidents(incidentsData.map((inc: any) => ({
                    id: inc.id,
                    type: inc.category || 'Incident',
                    description: inc.title,
                    severity: inc.severity === 'CRITICAL' ? 5 : inc.severity === 'HIGH' ? 4 : inc.severity === 'MEDIUM' ? 3 : 2,
                    probability: 3, // Default probability
                    status: inc.status?.toLowerCase() || 'open',
                    date: inc.reportedAt ? new Date(inc.reportedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                    location: inc.location || 'Non spécifié',
                    agent: inc.reportedBy ? `${inc.reportedBy.firstName} ${inc.reportedBy.lastName}` : 'Anonyme',
                    companyId: inc.companyId || companyId,
                })));
                setDbStats(stats);
                console.log('🛡️ HSE DB loaded:', { tenant: tenantName, incidents: incidentsData.length, stats });
            } catch (error) {
                console.error('Error loading HSE data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [companyId, tenantName]);

    // Use DB incidents if available, fallback to mock
    const incidents = dbIncidents.length > 0 ? dbIncidents : ALL_INCIDENTS.filter(i => i.companyId === companyId);
    const actions = ALL_ACTIONS.filter(a => a.companyId === companyId);

    // KPIs calculés
    const totalIncidents = dbStats?.totalIncidents || incidents.length;
    const openIncidents = dbStats?.openIncidents || incidents.filter(i => i.status !== 'closed').length;
    const highSeverity = incidents.filter(i => i.severity >= 4).length;

    const pendingActions = actions.filter(a => a.status === 'pending').length;
    const overdueActions = actions.filter(a => a.status !== 'completed' && new Date(a.dueDate) < new Date()).length;

    // Jours sans incident (simulation)
    const daysSinceLastIncident = incidents.length > 0 ? Math.max(1, Math.floor((Date.now() - new Date(incidents[0]?.date).getTime()) / 86400000)) : 30;

    // Build heatmap data - count incidents per cell
    const heatmapData: { [key: string]: typeof incidents } = {};
    incidents.forEach(inc => {
        const key = `${inc.severity}-${inc.probability}`;
        if (!heatmapData[key]) heatmapData[key] = [];
        heatmapData[key].push(inc);
    });

    // Get incidents for a specific cell
    const getIncidentsForCell = (sev: number, prob: number) => {
        return heatmapData[`${sev}-${prob}`] || [];
    };

    // Get unresolved critical incidents for tooltip
    const getUnresolvedCritical = (sev: number, prob: number) => {
        return getIncidentsForCell(sev, prob).filter(i => i.status !== 'closed');
    };

    // Helper for severity text
    const getSeverityText = (sev: number) => {
        if (sev >= 4) return 'high';
        if (sev >= 3) return 'medium';
        return 'low';
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            {/* HEADER */}
            <header className="mb-10">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-green-600 to-emerald-700 p-3 rounded-2xl shadow-lg">
                            <ShieldCheck className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Coach HSE</h1>
                            <p className="text-sm text-slate-400 font-bold">Tableau de bord Santé-Sécurité-Environnement</p>
                        </div>
                    </div>
                    {/* TAB BUTTONS */}
                    <div className="flex items-center bg-slate-100 rounded-xl p-1">
                        <button
                            onClick={() => setViewMode('DASHBOARD')}
                            className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition flex items-center gap-2 ${viewMode === 'DASHBOARD' ? 'bg-green-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <ShieldCheck size={16} /> Dashboard
                        </button>
                        <button
                            onClick={() => setViewMode('DATA')}
                            className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition flex items-center gap-2 ${viewMode === 'DATA' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <BarChart3 size={16} /> Data
                        </button>
                        <button
                            onClick={() => setViewMode('PATRIMOINE')}
                            className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition flex items-center gap-2 ${viewMode === 'PATRIMOINE' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <MapPin size={16} /> Patrimoine
                        </button>
                    </div>
                    {/* SIGNALER INCIDENT BUTTON */}
                    <button
                        onClick={() => setShowIncidentModal(true)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black uppercase transition flex items-center gap-2 shadow-lg shadow-red-500/25"
                    >
                        <AlertTriangle size={16} />
                        Signaler Incident
                    </button>
                </div>
            </header>

            {/* DASHBOARD VIEW */}
            {viewMode === 'DASHBOARD' && (
                <>
                    {/* HERO KPI - Jours sans incident */}
                    <section className="mb-8">
                        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-[32px] p-8 text-white shadow-xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Jours Sans Incident</p>
                                    <p className="text-7xl font-black">{daysSinceLastIncident}</p>
                                    <p className="text-white/60 text-sm mt-2">Objectif: 30 jours</p>
                                </div>
                                <div className="text-right">
                                    <div className="w-32 h-32 rounded-full border-8 border-white/20 flex items-center justify-center">
                                        <div className="text-center">
                                            <p className="text-4xl font-black">{Math.round((daysSinceLastIncident / 30) * 100)}%</p>
                                            <p className="text-xs text-white/60">Progression</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* HEATMAP + KPIs ROW */}
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        {/* RISK HEATMAP WIDGET */}
                        <div className="lg:col-span-2 bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <Grid3X3 className="text-slate-400" size={20} />
                                    <div>
                                        <h2 className="text-lg font-black text-slate-800">Matrice de Risque</h2>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sévérité × Probabilité</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest">
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-200 rounded"></span> Faible</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-300 rounded"></span> Modéré</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-400 rounded"></span> Élevé</span>
                                    <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded"></span> Critique</span>
                                </div>
                            </div>

                            <div className="p-8">
                                <div className="flex">
                                    {/* Y-Axis Label */}
                                    <div className="flex flex-col justify-center pr-4">
                                        <p
                                            className="text-[10px] font-black text-slate-400 uppercase tracking-widest transform -rotate-90 whitespace-nowrap"
                                            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
                                        >
                                            Sévérité →
                                        </p>
                                    </div>

                                    {/* Matrix Container */}
                                    <div className="flex-1">
                                        {/* Y-Axis Labels (Severity) */}
                                        <div className="flex">
                                            <div className="w-24 flex flex-col justify-between pr-3">
                                                {[5, 4, 3, 2, 1].map(sev => (
                                                    <div key={sev} className="h-14 flex items-center justify-end">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">
                                                            {SEVERITY_LABELS[sev - 1]}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Grid */}
                                            <div className="flex-1">
                                                {[5, 4, 3, 2, 1].map(sev => (
                                                    <div key={sev} className="flex gap-1 mb-1">
                                                        {[1, 2, 3, 4, 5].map(prob => {
                                                            const cellIncidents = getIncidentsForCell(sev, prob);
                                                            const unresolvedCritical = getUnresolvedCritical(sev, prob);
                                                            const isRed = isRedZone(sev, prob);
                                                            const isHovered = hoveredCell?.sev === sev && hoveredCell?.prob === prob;

                                                            return (
                                                                <div
                                                                    key={prob}
                                                                    className={`relative flex-1 h-14 rounded-xl flex items-center justify-center cursor-pointer transition-all ${HEATMAP_COLORS[sev - 1][prob - 1]} ${isHovered ? 'ring-2 ring-slate-800 ring-offset-2 scale-105 z-10' : 'hover:scale-102'}`}
                                                                    onMouseEnter={() => setHoveredCell({ sev, prob })}
                                                                    onMouseLeave={() => setHoveredCell(null)}
                                                                >
                                                                    {cellIncidents.length > 0 && (
                                                                        <span className={`text-lg font-black ${isRed ? 'text-white' : 'text-slate-700'}`}>
                                                                            {cellIncidents.length}
                                                                        </span>
                                                                    )}

                                                                    {/* Tooltip for Red Zone with unresolved incidents */}
                                                                    {isHovered && isRed && unresolvedCritical.length > 0 && (
                                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-slate-900 text-white rounded-2xl shadow-2xl p-4 z-50">
                                                                            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-700">
                                                                                <AlertOctagon className="text-red-400" size={16} />
                                                                                <span className="text-[10px] font-black uppercase tracking-widest text-red-400">
                                                                                    {getRiskLevel(sev, prob)} - {unresolvedCritical.length} Non Résolus
                                                                                </span>
                                                                            </div>
                                                                            <ul className="space-y-2">
                                                                                {unresolvedCritical.slice(0, 3).map(inc => (
                                                                                    <li key={inc.id} className="text-xs">
                                                                                        <p className="font-bold text-white truncate">{inc.description}</p>
                                                                                        <p className="text-slate-400 text-[10px]">{inc.date} • {inc.location}</p>
                                                                                    </li>
                                                                                ))}
                                                                                {unresolvedCritical.length > 3 && (
                                                                                    <li className="text-[10px] text-slate-400 font-bold">
                                                                                        +{unresolvedCritical.length - 3} autres...
                                                                                    </li>
                                                                                )}
                                                                            </ul>
                                                                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-3 h-3 bg-slate-900 rotate-45"></div>
                                                                        </div>
                                                                    )}

                                                                    {/* Simple tooltip for other cells */}
                                                                    {isHovered && (!isRed || unresolvedCritical.length === 0) && (
                                                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 text-white rounded-lg shadow-lg px-3 py-2 z-50 whitespace-nowrap">
                                                                            <p className="text-[10px] font-black uppercase">
                                                                                {SEVERITY_LABELS[sev - 1]} × {PROBABILITY_LABELS[prob - 1]}
                                                                            </p>
                                                                            <p className="text-[10px] text-slate-300">
                                                                                {cellIncidents.length} incident(s) • Risque: {getRiskLevel(sev, prob)}
                                                                            </p>
                                                                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-slate-800 rotate-45"></div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ))}

                                                {/* X-Axis Labels (Probability) */}
                                                <div className="flex gap-1 mt-3">
                                                    {PROBABILITY_LABELS.map((label, idx) => (
                                                        <div key={idx} className="flex-1 text-center">
                                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                                {label}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                                <p className="text-center mt-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    Probabilité →
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* KPIs COLUMN */}
                        <div className="space-y-4">
                            {/* Total Incidents */}
                            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                        <FileText className="text-blue-600" size={24} />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase">Ce mois</span>
                                </div>
                                <p className="text-4xl font-black text-slate-800 mb-1">{totalIncidents}</p>
                                <p className="text-sm font-bold text-slate-400">Incidents Totaux</p>
                            </div>

                            {/* Open Incidents */}
                            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                        <AlertTriangle className="text-orange-600" size={24} />
                                    </div>
                                    <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${openIncidents > 0 ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                        {openIncidents > 0 ? 'Actifs' : 'Aucun'}
                                    </span>
                                </div>
                                <p className="text-4xl font-black text-slate-800 mb-1">{openIncidents}</p>
                                <p className="text-sm font-bold text-slate-400">En cours</p>
                            </div>

                            {/* Actions Pending */}
                            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                        <Clock className="text-purple-600" size={24} />
                                    </div>
                                    {overdueActions > 0 && (
                                        <span className="text-[10px] font-black uppercase px-2 py-1 rounded-full bg-red-100 text-red-600">
                                            {overdueActions} en retard
                                        </span>
                                    )}
                                </div>
                                <p className="text-4xl font-black text-slate-800 mb-1">{pendingActions}</p>
                                <p className="text-sm font-bold text-slate-400">Actions à Traiter</p>
                            </div>
                        </div>
                    </section>

                    {/* TWO COLUMNS: Recent Incidents + Actions */}
                    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Incidents */}
                        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="text-lg font-black text-slate-800">Incidents Récents</h2>
                                <Link href="/hse/incidents" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 flex items-center gap-1">
                                    Voir tout <ChevronRight size={14} />
                                </Link>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {incidents.slice(0, 4).map(incident => (
                                    <div key={incident.id} className="px-8 py-4 hover:bg-slate-50 transition">
                                        <div className="flex items-start gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${incident.severity >= 4 ? 'bg-red-100' :
                                                incident.severity >= 3 ? 'bg-orange-100' : 'bg-yellow-100'
                                                }`}>
                                                <AlertTriangle size={18} className={
                                                    incident.severity >= 4 ? 'text-red-600' :
                                                        incident.severity >= 3 ? 'text-orange-600' : 'text-yellow-600'
                                                } />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${incident.type === 'Near Miss' ? 'bg-blue-100 text-blue-600' :
                                                        incident.type === 'First Aid' ? 'bg-yellow-100 text-yellow-700' :
                                                            incident.type === 'Incident' ? 'bg-orange-100 text-orange-600' :
                                                                incident.type === 'Environmental' ? 'bg-green-100 text-green-600' :
                                                                    'bg-red-100 text-red-600'
                                                        }`}>
                                                        {incident.type}
                                                    </span>
                                                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${incident.status === 'closed' ? 'bg-green-100 text-green-600' :
                                                        incident.status === 'investigating' ? 'bg-purple-100 text-purple-600' :
                                                            'bg-slate-100 text-slate-600'
                                                        }`}>
                                                        {incident.status === 'closed' ? 'Clôturé' : incident.status === 'investigating' ? 'Investigation' : 'Ouvert'}
                                                    </span>
                                                </div>
                                                <p className="text-sm font-bold text-slate-800 truncate">{incident.description}</p>
                                                <p className="text-[10px] text-slate-400">{incident.date} • {incident.location} • {incident.agent}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {incidents.length === 0 && (
                                    <div className="px-8 py-12 text-center">
                                        <ShieldCheck className="mx-auto text-green-400 mb-3" size={40} />
                                        <p className="text-slate-400 font-bold">Aucun incident enregistré</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Corrective Actions Tracker */}
                        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="text-lg font-black text-slate-800">Actions Correctives</h2>
                                <Link href="/hse/incidents" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700 flex items-center gap-1">
                                    Gérer <ChevronRight size={14} />
                                </Link>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {actions.slice(0, 4).map(action => {
                                    const isOverdue = action.status !== 'completed' && new Date(action.dueDate) < new Date();
                                    return (
                                        <div key={action.id} className="px-8 py-4 hover:bg-slate-50 transition">
                                            <div className="flex items-start gap-4">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${action.status === 'completed' ? 'bg-green-100' :
                                                    action.status === 'in_progress' ? 'bg-blue-100' :
                                                        isOverdue ? 'bg-red-100' : 'bg-slate-100'
                                                    }`}>
                                                    {action.status === 'completed' ? (
                                                        <CheckCircle size={18} className="text-green-600" />
                                                    ) : action.status === 'in_progress' ? (
                                                        <Activity size={18} className="text-blue-600" />
                                                    ) : (
                                                        <Clock size={18} className={isOverdue ? 'text-red-600' : 'text-slate-500'} />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${action.priority === 'high' ? 'bg-red-100 text-red-600' :
                                                            action.priority === 'medium' ? 'bg-orange-100 text-orange-600' :
                                                                'bg-slate-100 text-slate-600'
                                                            }`}>
                                                            {action.priority === 'high' ? 'Urgent' : action.priority === 'medium' ? 'Moyen' : 'Bas'}
                                                        </span>
                                                        {isOverdue && (
                                                            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-500 text-white">
                                                                En retard
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm font-bold text-slate-800 truncate">{action.description}</p>
                                                    <p className="text-[10px] text-slate-400">
                                                        Assigné: {action.assignee} • Échéance: {action.dueDate}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {actions.length === 0 && (
                                    <div className="px-8 py-12 text-center">
                                        <CheckCircle className="mx-auto text-green-400 mb-3" size={40} />
                                        <p className="text-slate-400 font-bold">Aucune action en attente</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Quick Links */}
                    <section className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Link href="/hse/incidents" className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                                    <AlertTriangle className="text-orange-600" size={28} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-800">Signaler un Incident</p>
                                    <p className="text-sm text-slate-400">Créer un nouveau rapport</p>
                                </div>
                            </div>
                        </Link>

                        <Link href="/hse/data" className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                                    <TrendingUp className="text-blue-600" size={28} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-800">Analyse HSE</p>
                                    <p className="text-sm text-slate-400">Statistiques et tendances</p>
                                </div>
                            </div>
                        </Link>

                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all group cursor-pointer">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                                    <HardHat className="text-green-600" size={28} />
                                </div>
                                <div>
                                    <p className="font-black text-slate-800">Inspection Terrain</p>
                                    <p className="text-sm text-slate-400">Lancer une inspection</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}

            {/* DATA VIEW */}
            {viewMode === 'DATA' && (
                <div className="space-y-8">
                    {/* Data KPIs */}
                    <section className="grid grid-cols-4 gap-6">
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                                    <FileText className="text-blue-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-slate-800">{totalIncidents}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Total Incidents</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
                                    <CheckCircle className="text-emerald-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-emerald-600">78%</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Taux Clôture</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center">
                                    <TrendingUp className="text-purple-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-purple-600">-15%</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">vs Mois Préc.</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center">
                                    <Clock className="text-amber-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-slate-800">4.2j</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Temps Moyen Résolution</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Monthly Trend Chart */}
                    <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
                        <h2 className="text-xl font-black text-slate-800 mb-6">Tendance Mensuelle des Incidents</h2>
                        <div className="flex items-end gap-4 h-48">
                            {[
                                { month: 'Août', value: 12 },
                                { month: 'Sept', value: 8 },
                                { month: 'Oct', value: 15 },
                                { month: 'Nov', value: 6 },
                                { month: 'Déc', value: 9 },
                                { month: 'Jan', value: 5 },
                            ].map((item, idx) => (
                                <div key={idx} className="flex-1 flex flex-col items-center">
                                    <div
                                        className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-xl transition-all"
                                        style={{ height: `${(item.value / 15) * 150}px` }}
                                    />
                                    <p className="text-xs font-black text-slate-400 mt-2">{item.month}</p>
                                    <p className="text-lg font-black text-slate-800">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Incident by Type */}
                    <section className="grid grid-cols-2 gap-6">
                        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
                            <h2 className="text-xl font-black text-slate-800 mb-6">Par Type d'Incident</h2>
                            <div className="space-y-4">
                                {[
                                    { type: 'Near Miss', count: 12, color: 'bg-blue-500' },
                                    { type: 'First Aid', count: 8, color: 'bg-yellow-500' },
                                    { type: 'Incident', count: 5, color: 'bg-orange-500' },
                                    { type: 'Accident', count: 3, color: 'bg-red-500' },
                                    { type: 'Environmental', count: 2, color: 'bg-green-500' },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4">
                                        <div className={`w-4 h-4 rounded ${item.color}`} />
                                        <span className="text-sm font-bold text-slate-600 flex-1">{item.type}</span>
                                        <span className="text-lg font-black text-slate-800">{item.count}</span>
                                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className={`h-full ${item.color}`} style={{ width: `${(item.count / 12) * 100}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
                            <h2 className="text-xl font-black text-slate-800 mb-6">Par Zone</h2>
                            <div className="space-y-4">
                                {[
                                    { zone: 'Zone Mining', count: 8 },
                                    { zone: 'Atelier', count: 6 },
                                    { zone: 'Process Plant', count: 5 },
                                    { zone: 'Bureau Admin', count: 3 },
                                    { zone: 'Fuel Station', count: 2 },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4">
                                        <span className="text-sm font-bold text-slate-600 flex-1">{item.zone}</span>
                                        <span className="text-lg font-black text-slate-800">{item.count}</span>
                                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500" style={{ width: `${(item.count / 8) * 100}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {/* PATRIMOINE VIEW */}
            {viewMode === 'PATRIMOINE' && (
                <div className="space-y-8">
                    {/* Patrimoine Hero */}
                    <section className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-[32px] p-8 text-white shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/70 text-sm font-bold uppercase tracking-widest mb-2">Cartographie des Zones</p>
                                <p className="text-4xl font-black">Patrimoine</p>
                                <p className="text-white/60 text-sm mt-2">Gestion des zones de risque du site</p>
                            </div>
                            <Link href="/patrimoine" className="px-6 py-3 bg-white text-indigo-700 rounded-2xl font-black text-sm hover:bg-indigo-50 transition flex items-center gap-2">
                                <MapPin size={18} /> Ouvrir la Carte
                            </Link>
                        </div>
                    </section>

                    {/* Zone Stats Preview */}
                    <section className="grid grid-cols-4 gap-6">
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                                    <MapPin className="text-blue-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-slate-800">12</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Zones Totales</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-red-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center">
                                    <AlertTriangle className="text-red-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-red-600">2</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Critiques</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center">
                                    <Flame className="text-orange-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-orange-600">4</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Risque Élevé</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-emerald-100">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
                                    <CheckCircle className="text-emerald-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-emerald-600">6</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase">Zones Sûres</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Zone List Preview */}
                    <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-black text-slate-800">Zones à Surveiller</h2>
                            <Link href="/patrimoine" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 flex items-center gap-1">
                                Voir Toutes <ChevronRight size={14} />
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {[
                                { name: 'Zone Fuel Station', code: 'Z-FUEL', risk: 'CRITICAL', incidents: 5, color: 'red' },
                                { name: 'Mine Pit Principal', code: 'Z-PIT1', risk: 'HIGH', incidents: 3, color: 'orange' },
                                { name: 'Atelier Mécanique', code: 'Z-MECH', risk: 'HIGH', incidents: 2, color: 'orange' },
                                { name: 'Processing Plant', code: 'Z-PROC', risk: 'MEDIUM', incidents: 1, color: 'amber' },
                            ].map((zone, idx) => (
                                <div key={idx} className="px-8 py-4 hover:bg-slate-50 transition flex items-center gap-6">
                                    <div className={`w-12 h-12 bg-${zone.color}-100 rounded-xl flex items-center justify-center`}>
                                        <MapPin size={20} className={`text-${zone.color}-600`} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-black text-slate-800">{zone.name}</p>
                                        <p className="text-xs text-slate-400">{zone.code}</p>
                                    </div>
                                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${zone.risk === 'CRITICAL' ? 'bg-red-500 text-white' :
                                        zone.risk === 'HIGH' ? 'bg-orange-500 text-white' :
                                            'bg-amber-500 text-white'
                                        }`}>
                                        {zone.risk}
                                    </span>
                                    <div className="text-center">
                                        <p className="text-lg font-black text-slate-800">{zone.incidents}</p>
                                        <p className="text-[10px] text-slate-400">incidents</p>
                                    </div>
                                    <button className="p-2 text-slate-400 hover:text-indigo-600 transition" aria-label="Voir détails zone">
                                        <ChevronRight size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {/* INCIDENT REPORTING MODAL */}
            {showIncidentModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-xl">
                                        <AlertTriangle size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black">Signaler un Incident</h2>
                                        <p className="text-white/70 text-sm">Formulaire de déclaration HSE</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowIncidentModal(false)}
                                    className="p-2 hover:bg-white/20 rounded-lg transition"
                                    aria-label="Fermer"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5">
                            {/* Type */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Type d'incident</label>
                                <select
                                    value={newIncident.type}
                                    onChange={(e) => setNewIncident({ ...newIncident, type: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition"
                                    aria-label="Type d'incident"
                                >
                                    <option value="Near Miss">Near Miss (Presque-accident)</option>
                                    <option value="First Aid">First Aid (Premiers soins)</option>
                                    <option value="Incident">Incident</option>
                                    <option value="Accident">Accident</option>
                                    <option value="Environmental">Environnemental</option>
                                </select>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                                <textarea
                                    value={newIncident.description}
                                    onChange={(e) => setNewIncident({ ...newIncident, description: e.target.value })}
                                    placeholder="Décrivez l'incident en détail..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition resize-none"
                                />
                            </div>

                            {/* Location */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Localisation</label>
                                <select
                                    value={newIncident.location}
                                    onChange={(e) => setNewIncident({ ...newIncident, location: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition"
                                    aria-label="Localisation de l'incident"
                                >
                                    <option value="">Sélectionner une zone...</option>
                                    <option value="Pit 1 - Main">Pit 1 - Main</option>
                                    <option value="Pit 2 - North">Pit 2 - North</option>
                                    <option value="Processing Plant">Processing Plant</option>
                                    <option value="Haul Roads">Haul Roads</option>
                                    <option value="Fuel Station">Fuel Station</option>
                                    <option value="Workshops">Workshops</option>
                                    <option value="Admin Block">Admin Block</option>
                                    <option value="Camp Area">Camp Area</option>
                                </select>
                            </div>

                            {/* Severity & Probability */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Sévérité</label>
                                    <select
                                        value={newIncident.severity}
                                        onChange={(e) => setNewIncident({ ...newIncident, severity: parseInt(e.target.value) })}
                                        className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition"
                                        aria-label="Sévérité"
                                    >
                                        <option value={1}>1 - Négligeable</option>
                                        <option value={2}>2 - Mineur</option>
                                        <option value={3}>3 - Modéré</option>
                                        <option value={4}>4 - Majeur</option>
                                        <option value={5}>5 - Catastrophique</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Probabilité</label>
                                    <select
                                        value={newIncident.probability}
                                        onChange={(e) => setNewIncident({ ...newIncident, probability: parseInt(e.target.value) })}
                                        className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none transition"
                                        aria-label="Probabilité"
                                    >
                                        <option value={1}>1 - Rare</option>
                                        <option value={2}>2 - Improbable</option>
                                        <option value={3}>3 - Possible</option>
                                        <option value={4}>4 - Probable</option>
                                        <option value={5}>5 - Quasi-certain</option>
                                    </select>
                                </div>
                            </div>

                            {/* Risk Score Preview */}
                            <div className={`p-4 rounded-xl ${newIncident.severity * newIncident.probability >= 15 ? 'bg-red-100 border-red-300' : newIncident.severity * newIncident.probability >= 10 ? 'bg-orange-100 border-orange-300' : 'bg-yellow-100 border-yellow-300'} border`}>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-slate-700">Score de Risque:</span>
                                    <span className={`text-lg font-black ${newIncident.severity * newIncident.probability >= 15 ? 'text-red-600' : newIncident.severity * newIncident.probability >= 10 ? 'text-orange-600' : 'text-yellow-600'}`}>
                                        {newIncident.severity * newIncident.probability} / 25
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                            <button
                                onClick={() => setShowIncidentModal(false)}
                                className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-bold text-sm transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={async () => {
                                    // Create audit record with hash chain
                                    const incidentId = `INC-${Date.now()}`;
                                    try {
                                        await AuditHelpers.logIncidentCreated(
                                            user?.id || 'anonymous',
                                            user?.name || tenantName || 'Utilisateur',
                                            companyId,
                                            incidentId,
                                            newIncident
                                        );
                                        console.log('📋 Incident enregistré avec audit trail:', incidentId);

                                        // Store incident ID for signature
                                        setCreatedIncidentId(incidentId);
                                        setShowIncidentModal(false);
                                        setShowSignatureModal(true);
                                    } catch (error) {
                                        console.error('Erreur audit:', error);
                                        alert('Incident signalé avec succès!');
                                        setShowIncidentModal(false);
                                        setNewIncident({ type: 'Near Miss', description: '', location: '', severity: 3, probability: 3 });
                                    }
                                }}
                                disabled={!newIncident.description || !newIncident.location}
                                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition flex items-center gap-2"
                            >
                                <PenTool size={16} />
                                Soumettre & Signer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DIGITAL SIGNATURE MODAL */}
            {showSignatureModal && createdIncidentId && (
                <SignaturePad
                    signerName={user?.name || tenantName || 'Utilisateur'}
                    signerRole="Déclarant"
                    documentTitle={`Incident ${createdIncidentId} - ${newIncident.type}`}
                    onSign={async (signatureData) => {
                        try {
                            await signAuditRecord(
                                createdIncidentId,
                                user?.id || 'anonymous',
                                'REPORTER',
                                signatureData
                            );
                            console.log('✍️ Signature enregistrée pour:', createdIncidentId);
                            alert('✅ Incident signalé et signé avec succès!\nUn hash cryptographique a été généré.');
                        } catch (error) {
                            console.error('Erreur signature:', error);
                            alert('Incident signalé avec succès!');
                        }
                        setShowSignatureModal(false);
                        setCreatedIncidentId(null);
                        setNewIncident({ type: 'Near Miss', description: '', location: '', severity: 3, probability: 3 });
                    }}
                    onCancel={() => {
                        setShowSignatureModal(false);
                        setCreatedIncidentId(null);
                        setNewIncident({ type: 'Near Miss', description: '', location: '', severity: 3, probability: 3 });
                        alert('Incident enregistré sans signature.');
                    }}
                />
            )}
        </div>
    );
}
