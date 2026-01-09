"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ClipboardList, TrendingUp, TrendingDown, BarChart3, PieChart, Calendar,
    AlertTriangle, CheckCircle, Clock, Users, MapPin, Building2, Filter,
    Download, ChevronDown, Activity, Target, Award, AlertOctagon
} from 'lucide-react';

// Hook pour obtenir l'utilisateur et son companyId
function useCurrentUser() {
    const [user, setUser] = useState<any>(null);
    const [companyId, setCompanyId] = useState<string | null>(null);

    useEffect(() => {
        const session = localStorage.getItem('safeequip_session');
        if (session) {
            const userData = JSON.parse(session);
            setUser(userData);

            const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
            if (userData.email === SUPER_ADMIN_EMAIL) {
                const override = localStorage.getItem('safeequip_admin_override_company');
                setCompanyId(override || userData.companyId);
            } else {
                setCompanyId(userData.companyId);
            }
        }
    }, []);

    return { user, companyId };
}

// Mock Data pour statistiques
const generateStats = (companyId: string | null) => {
    // Stats différentes selon la compagnie
    const baseStats = companyId === 'c4' ? {
        totalIncidents: 23,
        nearMisses: 12,
        firstAid: 5,
        incidents: 4,
        accidents: 2,
        environmental: 0,
        daysWithoutIncident: 8,
        avgResponseTime: 2.1,
        closureRate: 87,
        trifRate: 0.42,
    } : {
        totalIncidents: 45,
        nearMisses: 22,
        firstAid: 10,
        incidents: 8,
        accidents: 3,
        environmental: 2,
        daysWithoutIncident: 3,
        avgResponseTime: 1.8,
        closureRate: 92,
        trifRate: 0.31,
    };

    return baseStats;
};

// Mock Location Stats
const generateLocationStats = (companyId: string | null) => {
    if (companyId === 'c4') {
        return [
            { location: 'Mine Pit - Kamoa', incidents: 8, severity: 'high' },
            { location: 'Usine de Traitement', incidents: 6, severity: 'medium' },
            { location: 'Zone Stockage', incidents: 4, severity: 'low' },
            { location: 'Administration', incidents: 3, severity: 'low' },
            { location: 'Cantine', incidents: 2, severity: 'low' },
        ];
    }
    return [
        { location: 'Zone A - Extraction', incidents: 12, severity: 'high' },
        { location: 'Atelier Mécanique', incidents: 9, severity: 'medium' },
        { location: 'Fuel Station', incidents: 7, severity: 'high' },
        { location: 'Parking Principal', incidents: 6, severity: 'low' },
        { location: 'Cantine', incidents: 5, severity: 'low' },
        { location: 'Administration', incidents: 4, severity: 'low' },
        { location: 'Zone B - Processing', incidents: 2, severity: 'medium' },
    ];
};

// Mock Monthly Trends (last 6 months)
const MONTHLY_TRENDS = [
    { month: 'Août', incidents: 8, nearMisses: 4, closureRate: 88 },
    { month: 'Sept', incidents: 6, nearMisses: 5, closureRate: 90 },
    { month: 'Oct', incidents: 10, nearMisses: 7, closureRate: 85 },
    { month: 'Nov', incidents: 5, nearMisses: 6, closureRate: 94 },
    { month: 'Déc', incidents: 7, nearMisses: 8, closureRate: 91 },
    { month: 'Jan', incidents: 4, nearMisses: 5, closureRate: 92 },
];

// Top Contributing Causes
const CAUSES = [
    { cause: 'Manque de vigilance', count: 12, percentage: 27 },
    { cause: 'Équipement défectueux', count: 8, percentage: 18 },
    { cause: 'Procédure non respectée', count: 7, percentage: 16 },
    { cause: 'Conditions environnementales', count: 6, percentage: 13 },
    { cause: 'Formation insuffisante', count: 5, percentage: 11 },
    { cause: 'Autre', count: 7, percentage: 15 },
];

export default function HSEDataPage() {
    const { user, companyId } = useCurrentUser();
    const [period, setPeriod] = useState('month');

    const stats = generateStats(companyId);
    const locationStats = generateLocationStats(companyId);
    const maxLocationIncidents = Math.max(...locationStats.map(l => l.incidents));

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            {/* HEADER */}
            <header className="mb-8 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-3 rounded-2xl shadow-lg">
                        <ClipboardList className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">HSE Data</h1>
                        <p className="text-sm text-slate-400 font-bold">Analyse et statistiques de sécurité</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {/* Period Selector */}
                    <div className="relative">
                        <select
                            value={period}
                            onChange={e => setPeriod(e.target.value)}
                            className="appearance-none px-5 py-3 pr-10 bg-white border border-slate-200 rounded-xl font-bold text-sm outline-none shadow-sm"
                        >
                            <option value="week">Cette Semaine</option>
                            <option value="month">Ce Mois</option>
                            <option value="quarter">Ce Trimestre</option>
                            <option value="year">Cette Année</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                    <button className="inline-flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-700 transition">
                        <Download size={16} /> Exporter
                    </button>
                </div>
            </header>

            {/* MAIN KPIs */}
            <section className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                {/* TRIF Rate */}
                <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-[32px] p-6 text-white shadow-xl">
                    <div className="flex items-center justify-between mb-4">
                        <Target className="text-white/70" size={24} />
                        <span className="text-[9px] font-black uppercase bg-white/20 px-2 py-1 rounded-full">TRIF</span>
                    </div>
                    <p className="text-4xl font-black mb-1">{stats.trifRate}</p>
                    <p className="text-sm text-white/70 font-bold">Taux Fréquence</p>
                    <div className="mt-3 flex items-center gap-1 text-green-200">
                        <TrendingDown size={14} />
                        <span className="text-xs font-bold">-12% vs mois dernier</span>
                    </div>
                </div>

                {/* Total Incidents */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <AlertTriangle className="text-orange-500" size={24} />
                        <span className="text-[9px] font-black uppercase text-slate-400">Total</span>
                    </div>
                    <p className="text-4xl font-black text-slate-800 mb-1">{stats.totalIncidents}</p>
                    <p className="text-sm text-slate-400 font-bold">Incidents</p>
                </div>

                {/* Closure Rate */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <CheckCircle className="text-green-500" size={24} />
                        <span className="text-[9px] font-black uppercase text-green-600 bg-green-50 px-2 py-1 rounded-full">Bon</span>
                    </div>
                    <p className="text-4xl font-black text-slate-800 mb-1">{stats.closureRate}%</p>
                    <p className="text-sm text-slate-400 font-bold">Taux Clôture</p>
                </div>

                {/* Avg Response Time */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <Clock className="text-blue-500" size={24} />
                        <span className="text-[9px] font-black uppercase text-slate-400">Moyen</span>
                    </div>
                    <p className="text-4xl font-black text-slate-800 mb-1">{stats.avgResponseTime}h</p>
                    <p className="text-sm text-slate-400 font-bold">Temps Réponse</p>
                </div>

                {/* Days Without Incident */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <Award className="text-amber-500" size={24} />
                        <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Objectif: 30</span>
                    </div>
                    <p className="text-4xl font-black text-slate-800 mb-1">{stats.daysWithoutIncident}</p>
                    <p className="text-sm text-slate-400 font-bold">Jours Sans Incident</p>
                </div>
            </section>

            {/* BREAKDOWN BY TYPE */}
            <section className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                    <p className="text-sm font-bold text-blue-600 mb-1">Near Miss</p>
                    <p className="text-2xl font-black text-blue-800">{stats.nearMisses}</p>
                </div>
                <div className="bg-yellow-50 rounded-2xl p-4 border border-yellow-100">
                    <p className="text-sm font-bold text-yellow-600 mb-1">First Aid</p>
                    <p className="text-2xl font-black text-yellow-800">{stats.firstAid}</p>
                </div>
                <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                    <p className="text-sm font-bold text-orange-600 mb-1">Incidents</p>
                    <p className="text-2xl font-black text-orange-800">{stats.incidents}</p>
                </div>
                <div className="bg-red-50 rounded-2xl p-4 border border-red-100">
                    <p className="text-sm font-bold text-red-600 mb-1">Accidents</p>
                    <p className="text-2xl font-black text-red-800">{stats.accidents}</p>
                </div>
                <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
                    <p className="text-sm font-bold text-green-600 mb-1">Environmental</p>
                    <p className="text-2xl font-black text-green-800">{stats.environmental}</p>
                </div>
            </section>

            {/* CHARTS SECTION */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Monthly Trend Chart */}
                <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100">
                        <h2 className="text-lg font-black text-slate-800">Tendance Mensuelle</h2>
                        <p className="text-sm text-slate-400">Évolution sur 6 mois</p>
                    </div>
                    <div className="p-8">
                        {/* Simple Bar Chart Visualization */}
                        <div className="flex items-end justify-between h-48 gap-4">
                            {MONTHLY_TRENDS.map((data, idx) => (
                                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="w-full flex flex-col items-center gap-1">
                                        <div
                                            className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-500"
                                            style={{ height: `${(data.incidents / 12) * 100}%`, minHeight: '20px' }}
                                            title={`Incidents: ${data.incidents}`}
                                        >
                                            <p className="text-[10px] font-black text-white text-center pt-1">{data.incidents}</p>
                                        </div>
                                        <div
                                            className="w-full bg-gradient-to-t from-amber-500 to-amber-400 rounded-t-lg transition-all hover:from-amber-600 hover:to-amber-500"
                                            style={{ height: `${(data.nearMisses / 12) * 100}%`, minHeight: '15px' }}
                                            title={`Near Misses: ${data.nearMisses}`}
                                        >
                                            <p className="text-[10px] font-black text-white text-center pt-1">{data.nearMisses}</p>
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400">{data.month}</p>
                                </div>
                            ))}
                        </div>
                        {/* Legend */}
                        <div className="flex items-center justify-center gap-6 mt-6">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                                <span className="text-xs font-bold text-slate-500">Incidents</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-amber-500 rounded-sm"></div>
                                <span className="text-xs font-bold text-slate-500">Near Misses</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Top Causes */}
                <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100">
                        <h2 className="text-lg font-black text-slate-800">Causes Principales</h2>
                        <p className="text-sm text-slate-400">Facteurs contributifs</p>
                    </div>
                    <div className="p-8 space-y-4">
                        {CAUSES.map((cause, idx) => (
                            <div key={idx}>
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-sm font-bold text-slate-700">{cause.cause}</span>
                                    <span className="text-sm font-black text-slate-500">{cause.percentage}%</span>
                                </div>
                                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all ${idx === 0 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                                                idx === 1 ? 'bg-gradient-to-r from-orange-500 to-amber-500' :
                                                    'bg-gradient-to-r from-blue-500 to-indigo-500'
                                            }`}
                                        style={{ width: `${cause.percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* LOCATION ANALYSIS */}
            <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden mb-8">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-black text-slate-800">Analyse par Zone</h2>
                        <p className="text-sm text-slate-400">Répartition géographique des incidents</p>
                    </div>
                    <MapPin className="text-slate-400" size={24} />
                </div>
                <div className="p-8">
                    <div className="space-y-4">
                        {locationStats.map((loc, idx) => (
                            <div key={idx} className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${loc.severity === 'high' ? 'bg-red-100' :
                                        loc.severity === 'medium' ? 'bg-orange-100' : 'bg-green-100'
                                    }`}>
                                    <MapPin size={18} className={
                                        loc.severity === 'high' ? 'text-red-600' :
                                            loc.severity === 'medium' ? 'text-orange-600' : 'text-green-600'
                                    } />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-bold text-slate-700">{loc.location}</span>
                                        <span className="text-sm font-black text-slate-500">{loc.incidents} incidents</span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${loc.severity === 'high' ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                                                    loc.severity === 'medium' ? 'bg-gradient-to-r from-orange-400 to-amber-400' :
                                                        'bg-gradient-to-r from-green-400 to-emerald-400'
                                                }`}
                                            style={{ width: `${(loc.incidents / maxLocationIncidents) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* QUICK SUMMARY CARDS */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Safety Performance */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-[32px] p-6 text-white">
                    <div className="flex items-center gap-3 mb-4">
                        <Activity className="text-blue-400" size={24} />
                        <h3 className="font-black">Performance Sécurité</h3>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-white/70 text-sm">Objectif mensuel</span>
                            <span className="font-black text-green-400">Atteint</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-white/70 text-sm">Tendance</span>
                            <span className="font-black text-green-400 flex items-center gap-1">
                                <TrendingDown size={14} /> Amélioration
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-white/70 text-sm">Score sécurité</span>
                            <span className="font-black text-white">A+</span>
                        </div>
                    </div>
                </div>

                {/* Actions Summary */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                        <CheckCircle className="text-green-500" size={24} />
                        <h3 className="font-black text-slate-800">Actions Correctives</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-green-50 rounded-xl">
                            <p className="text-2xl font-black text-green-600">18</p>
                            <p className="text-[10px] font-bold text-green-600 uppercase">Terminées</p>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-xl">
                            <p className="text-2xl font-black text-orange-600">7</p>
                            <p className="text-[10px] font-bold text-orange-600 uppercase">En cours</p>
                        </div>
                        <div className="text-center p-3 bg-slate-50 rounded-xl">
                            <p className="text-2xl font-black text-slate-600">4</p>
                            <p className="text-[10px] font-bold text-slate-500 uppercase">En attente</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-xl">
                            <p className="text-2xl font-black text-red-600">2</p>
                            <p className="text-[10px] font-bold text-red-600 uppercase">En retard</p>
                        </div>
                    </div>
                </div>

                {/* Training Needs */}
                <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                        <AlertOctagon className="text-purple-500" size={24} />
                        <h3 className="font-black text-slate-800">Besoins Formation</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">Basé sur l'analyse des causes</p>
                    <ul className="space-y-2">
                        <li className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            <span className="text-slate-600">Sensibilisation vigilance</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <span className="text-slate-600">Inspection équipement</span>
                        </li>
                        <li className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-slate-600">Procédures opérationnelles</span>
                        </li>
                    </ul>
                    <Link href="/planning" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-purple-600 hover:text-purple-700">
                        Planifier formations →
                    </Link>
                </div>
            </section>
        </div>
    );
}
