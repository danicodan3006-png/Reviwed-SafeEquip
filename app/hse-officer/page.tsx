"use client";

import React, { useState, useEffect } from 'react';
import {
    AlertTriangle, FileText, ClipboardCheck, MapPin, Clock,
    CheckCircle, XCircle, AlertCircle, Plus, ArrowRight,
    Shield, Eye, TrendingUp, Users, Calendar, ChevronRight,
    Target, Zap, Bell, Activity, BarChart3, Award, ArrowUp, ArrowDown, Filter, ShieldCheck, Loader2
} from 'lucide-react';
import { useCurrentUser, getCurrentCompanyId } from '@/lib/useCurrentUser';
import { getIncidents } from '@/lib/actions/hr';
import Link from 'next/link';

// --- EPSYLON SEED DATA (fallback) ---
import { HSE_INCIDENTS, SITE_ZONES, EMPLOYEES } from '@/lib/seed';

// Types HSE
interface HSEIncident {
    id: string;
    title: string;
    location: string;
    severity: string;
    status: string;
    reportedAt: string;
    category: string;
}

interface HSEInspection {
    id: string;
    title: string;
    location: string;
    dueDate: string;
    status: string;
    type: string;
}

interface HSEAlert {
    id: string;
    message: string;
    zone: string;
    level: string;
    time: string;
}

export default function HSEOfficerPage() {
    const { user } = useCurrentUser();
    const companyId = getCurrentCompanyId();
    const [activeTab, setActiveTab] = useState<'incidents' | 'inspections' | 'alerts'>('incidents');
    const [viewMode, setViewMode] = useState<'OFFICER' | 'SUPERVISION'>('OFFICER');
    const [incidentFilter, setIncidentFilter] = useState<'all' | 'open' | 'investigating' | 'closed'>('all');
    const [loading, setLoading] = useState(true);

    // Data states - chargé depuis DB
    const [incidents, setIncidents] = useState<HSEIncident[]>([]);
    const [inspections, setInspections] = useState<HSEInspection[]>([]);
    const [alerts, setAlerts] = useState<HSEAlert[]>([]);

    // Load data from DB
    useEffect(() => {
        const loadData = async () => {
            try {
                const incidentsData = await getIncidents(companyId || undefined);

                // Transform DB incidents to HSE format
                const transformedIncidents: HSEIncident[] = incidentsData.map((inc: any) => ({
                    id: inc.id,
                    title: inc.title || inc.description?.substring(0, 50) || 'Incident',
                    location: inc.location || 'Non spécifié',
                    severity: inc.severity || 'MEDIUM',
                    status: inc.status || 'OPEN',
                    reportedAt: inc.reportedAt ? new Date(inc.reportedAt).toISOString() : new Date().toISOString(),
                    category: inc.type || 'General',
                }));

                setIncidents(transformedIncidents);
                console.log('🛡️ HSE Incidents chargés:', transformedIncidents.length);

                // Alertes générées depuis incidents critiques
                const criticalIncidents = transformedIncidents.filter(i => i.severity === 'CRITICAL' || i.severity === 'HIGH');
                const generatedAlerts: HSEAlert[] = criticalIncidents.slice(0, 3).map((inc, idx) => ({
                    id: `ALT${idx + 1}`,
                    message: inc.title,
                    zone: inc.location,
                    level: inc.severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
                    time: `Il y a ${Math.floor(Math.random() * 30) + 1} min`,
                }));
                setAlerts(generatedAlerts);

            } catch (error) {
                console.error('Erreur chargement incidents HSE:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [companyId]);

    const pendingIncidents = incidents.filter(i => i.status !== 'CLOSED').length;
    const todayInspections = inspections.filter(i => i.dueDate === new Date().toISOString().split('T')[0]).length;
    const criticalAlerts = alerts.filter(a => a.level === 'CRITICAL').length;

    const getSeverityStyle = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return 'bg-red-100 text-red-700 border-red-200';
            case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'MEDIUM': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'LOW': return 'bg-green-100 text-green-700 border-green-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'OPEN': return 'bg-red-500 text-white';
            case 'INVESTIGATING': return 'bg-orange-500 text-white';
            case 'PENDING': return 'bg-yellow-500 text-white';
            case 'SCHEDULED': return 'bg-blue-500 text-white';
            case 'COMPLETED': case 'CLOSED': return 'bg-green-500 text-white';
            default: return 'bg-slate-500 text-white';
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* HEADER */}
            <header className="bg-white border-b border-slate-100 px-10 py-8 sticky top-0 z-30">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-red-500 to-orange-600 p-4 rounded-2xl shadow-lg">
                            <Shield className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Espace HSE Officer</h1>
                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">
                                Tableau de Bord Terrain • {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* MODE TOGGLE */}
                        <div className="flex items-center bg-slate-100 rounded-xl p-1">
                            <button
                                onClick={() => setViewMode('OFFICER')}
                                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition flex items-center gap-2 ${viewMode === 'OFFICER' ? 'bg-red-500 text-white' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Shield size={16} /> Officer
                            </button>
                            <button
                                onClick={() => setViewMode('SUPERVISION')}
                                className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition flex items-center gap-2 ${viewMode === 'SUPERVISION' ? 'bg-purple-500 text-white' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                <Eye size={16} /> Supervision
                            </button>
                        </div>
                        <button className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg hover:bg-red-700 transition">
                            <Plus size={18} /> Signaler Incident
                        </button>
                    </div>
                </div>
            </header>

            <main className="p-10 max-w-[1600px] mx-auto">
                {/* OFFICER VIEW */}
                {viewMode === 'OFFICER' && (
                    <>
                        {/* KPI CARDS */}
                        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center">
                                        <FileText className="text-red-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-slate-800">{pendingIncidents}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Incidents Ouverts</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                                        <ClipboardCheck className="text-blue-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-slate-800">{todayInspections}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Inspections Aujourd'hui</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center">
                                        <AlertTriangle className="text-orange-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-slate-800">{criticalAlerts}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Alertes Critiques</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 shadow-lg text-white">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur">
                                        <Target className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black">12</p>
                                        <p className="text-[10px] font-black uppercase opacity-80">Jours Sans Incident</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* CRITICAL ALERTS BANNER */}
                        {criticalAlerts > 0 && (
                            <section className="mb-8">
                                <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-3xl p-6 text-white flex items-center gap-6">
                                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur animate-pulse">
                                        <Bell className="text-white" size={28} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-black text-lg">⚠️ Alerte Critique Active</p>
                                        <p className="text-sm opacity-90">{alerts.find(a => a.level === 'CRITICAL')?.message}</p>
                                    </div>
                                    <button className="px-6 py-3 bg-white text-red-600 rounded-2xl font-black text-xs uppercase">
                                        Voir Détails
                                    </button>
                                </div>
                            </section>
                        )}

                        {/* TAB NAVIGATION */}
                        <div className="flex gap-2 mb-8">
                            {[
                                { id: 'incidents', label: 'Rapports d\'Incidents', icon: FileText, count: pendingIncidents },
                                { id: 'inspections', label: 'Inspections', icon: ClipboardCheck, count: todayInspections },
                                { id: 'alerts', label: 'Alertes Terrain', icon: AlertTriangle, count: alerts.length },
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-black text-xs uppercase transition ${activeTab === tab.id
                                        ? 'bg-slate-800 text-white shadow-lg'
                                        : 'bg-white text-slate-500 hover:bg-slate-100'
                                        }`}
                                >
                                    <tab.icon size={16} />
                                    {tab.label}
                                    <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100'
                                        }`}>
                                        {tab.count}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* CONTENT AREA */}
                        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                            {/* INCIDENTS TAB */}
                            {activeTab === 'incidents' && (
                                <div>
                                    <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                        <h2 className="text-xl font-black text-slate-800">Incidents à Traiter</h2>
                                        <button className="text-[10px] font-black text-blue-600 uppercase">Voir Tout →</button>
                                    </div>
                                    <div className="divide-y divide-slate-50">
                                        {incidents.map(incident => (
                                            <div key={incident.id} className="px-8 py-6 hover:bg-slate-50/50 transition flex items-center gap-6">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getSeverityStyle(incident.severity)}`}>
                                                    <AlertCircle size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-black text-slate-800">{incident.title}</p>
                                                    <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                                                        <MapPin size={12} /> {incident.location}
                                                        <span className="mx-2">•</span>
                                                        <Clock size={12} /> {new Date(incident.reportedAt).toLocaleString('fr-FR')}
                                                    </p>
                                                </div>
                                                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${getSeverityStyle(incident.severity)} border`}>
                                                    {incident.severity}
                                                </span>
                                                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${getStatusStyle(incident.status)}`}>
                                                    {incident.status}
                                                </span>
                                                <button className="p-2 text-slate-400 hover:text-blue-600 transition">
                                                    <ChevronRight size={20} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* INSPECTIONS TAB */}
                            {activeTab === 'inspections' && (
                                <div>
                                    <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                        <h2 className="text-xl font-black text-slate-800">Planning Inspections</h2>
                                        <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase">
                                            <Plus size={14} /> Planifier
                                        </button>
                                    </div>
                                    <div className="divide-y divide-slate-50">
                                        {inspections.map(insp => (
                                            <div key={insp.id} className="px-8 py-6 hover:bg-slate-50/50 transition flex items-center gap-6">
                                                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                                    <ClipboardCheck className="text-blue-600" size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-black text-slate-800">{insp.title}</p>
                                                    <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                                                        <MapPin size={12} /> {insp.location}
                                                        <span className="mx-2">•</span>
                                                        <Calendar size={12} /> {insp.dueDate}
                                                    </p>
                                                </div>
                                                <span className="px-3 py-1.5 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase">
                                                    {insp.type}
                                                </span>
                                                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${getStatusStyle(insp.status)}`}>
                                                    {insp.status}
                                                </span>
                                                <button className="p-2 text-slate-400 hover:text-blue-600 transition">
                                                    <ChevronRight size={20} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ALERTS TAB */}
                            {activeTab === 'alerts' && (
                                <div>
                                    <div className="px-8 py-6 border-b border-slate-100">
                                        <h2 className="text-xl font-black text-slate-800">Alertes en Temps Réel</h2>
                                    </div>
                                    <div className="divide-y divide-slate-50">
                                        {alerts.map(alert => (
                                            <div key={alert.id} className={`px-8 py-6 flex items-center gap-6 ${alert.level === 'CRITICAL' ? 'bg-red-50' : 'hover:bg-slate-50/50'}`}>
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${alert.level === 'CRITICAL' ? 'bg-red-500 text-white animate-pulse' : 'bg-orange-100 text-orange-600'
                                                    }`}>
                                                    <Zap size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-black text-slate-800">{alert.message}</p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        Zone: {alert.zone} • {alert.time}
                                                    </p>
                                                </div>
                                                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${alert.level === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'
                                                    }`}>
                                                    {alert.level}
                                                </span>
                                                <button className="px-4 py-2 bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase">
                                                    Intervenir
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>

                        {/* FULL INCIDENTS LIST WITH FILTER */}
                        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="text-xl font-black text-slate-800">Historique des Incidents</h2>
                                <div className="flex gap-2">
                                    {[
                                        { id: 'all', label: 'Tous' },
                                        { id: 'open', label: 'Ouverts' },
                                        { id: 'investigating', label: 'Investigation' },
                                        { id: 'closed', label: 'Clôturés' },
                                    ].map(f => (
                                        <button
                                            key={f.id}
                                            onClick={() => setIncidentFilter(f.id as any)}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition ${incidentFilter === f.id ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="divide-y divide-slate-50">
                                {incidents
                                    .filter(i => incidentFilter === 'all' || i.status === incidentFilter.toUpperCase())
                                    .map(incident => (
                                        <div key={incident.id} className="px-8 py-6 hover:bg-slate-50/50 transition flex items-center gap-6">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getSeverityStyle(incident.severity)}`}>
                                                <AlertCircle size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-black text-slate-800">{incident.title}</p>
                                                <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                                                    <MapPin size={12} /> {incident.location}
                                                    <span className="mx-2">•</span>
                                                    <Clock size={12} /> {new Date(incident.reportedAt).toLocaleString('fr-FR')}
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${getSeverityStyle(incident.severity)} border`}>
                                                {incident.severity}
                                            </span>
                                            <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${getStatusStyle(incident.status)}`}>
                                                {incident.status}
                                            </span>
                                            <button className="p-2 text-slate-400 hover:text-blue-600 transition">
                                                <ChevronRight size={20} />
                                            </button>
                                        </div>
                                    ))}
                                {incidents.filter(i => incidentFilter === 'all' || i.status === incidentFilter.toUpperCase()).length === 0 && (
                                    <div className="px-8 py-12 text-center">
                                        <ShieldCheck className="mx-auto text-green-400 mb-3" size={40} />
                                        <p className="text-slate-400 font-bold">Aucun incident trouvé</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    </>
                )}

                {/* SUPERVISION VIEW */}
                {viewMode === 'SUPERVISION' && (
                    <div className="space-y-8">
                        {/* Supervision KPIs */}
                        <section className="grid grid-cols-4 gap-6">
                            <div className="bg-gradient-to-br from-purple-500 to-violet-600 rounded-3xl p-6 shadow-lg text-white">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur">
                                        <Users className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black">6</p>
                                        <p className="text-[10px] font-black uppercase opacity-80">Agents HSE</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center">
                                        <TrendingUp className="text-emerald-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-emerald-600">92%</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Taux Clôture</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                                        <ClipboardCheck className="text-blue-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-slate-800">48</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Inspections/Mois</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center">
                                        <BarChart3 className="text-amber-600" size={24} />
                                    </div>
                                    <div>
                                        <p className="text-3xl font-black text-slate-800">15</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">Incidents/Mois</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* HSE Team Performance */}
                        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                        <Users className="text-purple-600" size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-slate-800">Performance Équipe HSE</h2>
                                        <p className="text-sm text-slate-400">Suivi des agents terrain</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { name: 'Joseph MUTOMBO', role: 'HSE Senior', inspections: 15, incidents: 8, closureRate: 95 },
                                    { name: 'Claire NSIMBA', role: 'HSE Officer', inspections: 12, incidents: 6, closureRate: 92 },
                                    { name: 'Pierre KABEMBA', role: 'HSE Officer', inspections: 10, incidents: 5, closureRate: 88 },
                                    { name: 'Marie LUFUNGULA', role: 'HSE Junior', inspections: 8, incidents: 4, closureRate: 85 },
                                ].map((agent, idx) => (
                                    <div key={idx} className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-black">
                                            {agent.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-slate-800">{agent.name}</p>
                                            <p className="text-[10px] text-slate-400 uppercase">{agent.role}</p>
                                        </div>
                                        <div className="text-center px-4">
                                            <p className="text-lg font-black text-blue-600">{agent.inspections}</p>
                                            <p className="text-[10px] text-slate-400">Inspections</p>
                                        </div>
                                        <div className="text-center px-4">
                                            <p className="text-lg font-black text-amber-600">{agent.incidents}</p>
                                            <p className="text-[10px] text-slate-400">Incidents</p>
                                        </div>
                                        <div className="text-center px-4">
                                            <p className={`text-lg font-black ${agent.closureRate >= 90 ? 'text-emerald-600' : 'text-orange-600'}`}>
                                                {agent.closureRate}%
                                            </p>
                                            <p className="text-[10px] text-slate-400">Clôture</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Monthly Trend */}
                        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
                            <h2 className="text-xl font-black text-slate-800 mb-6">Tendance Mensuelle</h2>
                            <div className="flex items-end gap-4 h-48">
                                {[
                                    { month: 'Sept', value: 8 },
                                    { month: 'Oct', value: 12 },
                                    { month: 'Nov', value: 6 },
                                    { month: 'Déc', value: 9 },
                                    { month: 'Jan', value: 5 },
                                ].map((item, idx) => (
                                    <div key={idx} className="flex-1 flex flex-col items-center">
                                        <div
                                            className="w-full bg-gradient-to-t from-purple-500 to-violet-400 rounded-t-xl transition-all"
                                            style={{ height: `${(item.value / 12) * 150}px` }}
                                        />
                                        <p className="text-xs font-black text-slate-400 mt-2">{item.month}</p>
                                        <p className="text-lg font-black text-slate-800">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}
