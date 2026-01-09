"use client";

import React, { useState } from 'react';
import {
    Eye, TrendingUp, Users, Clock, CheckCircle, AlertTriangle,
    BarChart3, Calendar, ArrowUp, ArrowDown, Activity,
    FileText, Target, Award, ChevronRight, Filter
} from 'lucide-react';
import Link from 'next/link';

// Mock Performance Data
const OFFICERS = [
    { id: 1, name: 'Patrick Mukendi', role: 'HSE Officer Senior', zone: 'Process Plant', reportsCompleted: 24, avgClosureTime: 2.3, inspections: 18, compliance: 94 },
    { id: 2, name: 'Marie Kabongo', role: 'HSE Officer', zone: 'Mining Operations', reportsCompleted: 19, avgClosureTime: 3.1, inspections: 15, compliance: 88 },
    { id: 3, name: 'David Ilunga', role: 'HSE Officer Junior', zone: 'Maintenance', reportsCompleted: 12, avgClosureTime: 4.5, inspections: 10, compliance: 76 },
];

const MONTHLY_STATS = [
    { month: 'Sept', incidents: 8, closed: 7 },
    { month: 'Oct', incidents: 12, closed: 11 },
    { month: 'Nov', incidents: 6, closed: 6 },
    { month: 'Déc', incidents: 9, closed: 7 },
    { month: 'Jan', incidents: 5, closed: 3 },
];

export default function HSESupervisionPage() {
    const [timeRange, setTimeRange] = useState('30d');

    // KPIs
    const totalReports = OFFICERS.reduce((sum, o) => sum + o.reportsCompleted, 0);
    const avgClosureTime = (OFFICERS.reduce((sum, o) => sum + o.avgClosureTime, 0) / OFFICERS.length).toFixed(1);
    const avgCompliance = Math.round(OFFICERS.reduce((sum, o) => sum + o.compliance, 0) / OFFICERS.length);
    const totalInspections = OFFICERS.reduce((sum, o) => sum + o.inspections, 0);

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* HEADER */}
            <header className="bg-white border-b border-slate-100 px-10 py-8 sticky top-0 z-30">
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl shadow-lg">
                            <Eye className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Supervision HSE</h1>
                            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">
                                Performance Équipe • Vue Manager
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <select
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                            className="px-4 py-3 bg-slate-100 rounded-xl font-bold text-sm border-none outline-none"
                        >
                            <option value="7d">7 derniers jours</option>
                            <option value="30d">30 derniers jours</option>
                            <option value="90d">90 derniers jours</option>
                        </select>
                        <Link
                            href="/hse-officer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg hover:bg-red-700 transition"
                        >
                            Vue Terrain →
                        </Link>
                    </div>
                </div>
            </header>

            <main className="p-10 max-w-[1600px] mx-auto space-y-8">
                {/* KPI GRID */}
                <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FileText className="text-blue-600" size={22} />
                            </div>
                            <span className="flex items-center gap-1 text-green-600 text-xs font-black">
                                <ArrowUp size={14} /> +12%
                            </span>
                        </div>
                        <p className="text-3xl font-black text-slate-800">{totalReports}</p>
                        <p className="text-[10px] font-black text-slate-400 uppercase mt-1">Rapports Complétés</p>
                    </div>

                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <Clock className="text-orange-600" size={22} />
                            </div>
                            <span className="flex items-center gap-1 text-green-600 text-xs font-black">
                                <ArrowDown size={14} /> -0.5j
                            </span>
                        </div>
                        <p className="text-3xl font-black text-slate-800">{avgClosureTime}<span className="text-lg text-slate-400">j</span></p>
                        <p className="text-[10px] font-black text-slate-400 uppercase mt-1">Délai Clôture Moyen</p>
                    </div>

                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <Target className="text-green-600" size={22} />
                            </div>
                        </div>
                        <p className="text-3xl font-black text-slate-800">{avgCompliance}<span className="text-lg text-slate-400">%</span></p>
                        <p className="text-[10px] font-black text-slate-400 uppercase mt-1">Conformité Moyenne</p>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 shadow-lg text-white">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
                                <Award className="text-white" size={22} />
                            </div>
                        </div>
                        <p className="text-3xl font-black">{totalInspections}</p>
                        <p className="text-[10px] font-black uppercase mt-1 opacity-80">Inspections Réalisées</p>
                    </div>
                </section>

                {/* CHARTS ROW */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Incidents Chart */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-black text-slate-800">Évolution Incidents</h3>
                            <span className="text-[10px] font-black text-slate-400 uppercase">5 derniers mois</span>
                        </div>
                        <div className="flex items-end gap-4 h-40">
                            {MONTHLY_STATS.map((stat, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="w-full flex flex-col gap-1">
                                        <div
                                            className="w-full bg-red-100 rounded-t-lg transition-all"
                                            style={{ height: `${stat.incidents * 10}px` }}
                                        />
                                        <div
                                            className="w-full bg-green-500 rounded-b-lg transition-all"
                                            style={{ height: `${stat.closed * 10}px` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400">{stat.month}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-center gap-6 mt-4">
                            <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                <span className="w-3 h-3 bg-red-100 rounded" /> Ouverts
                            </span>
                            <span className="flex items-center gap-2 text-xs font-bold text-slate-500">
                                <span className="w-3 h-3 bg-green-500 rounded" /> Clôturés
                            </span>
                        </div>
                    </div>

                    {/* Compliance Gauge */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-black text-slate-800">Score Global Sécurité</h3>
                        </div>
                        <div className="flex items-center justify-center">
                            <div className="relative w-48 h-48">
                                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                                    <circle
                                        cx="50" cy="50" r="40" fill="none"
                                        stroke="url(#gradient)" strokeWidth="12"
                                        strokeDasharray={`${avgCompliance * 2.51} 251`}
                                        strokeLinecap="round"
                                    />
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#22c55e" />
                                            <stop offset="100%" stopColor="#10b981" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-4xl font-black text-slate-800">{avgCompliance}%</span>
                                    <span className="text-[10px] font-black text-green-600 uppercase">Excellent</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* OFFICER PERFORMANCE TABLE */}
                <section className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                        <h2 className="text-xl font-black text-slate-800">Performance par Officer</h2>
                        <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase">
                            <Filter size={14} /> Filtrer
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="text-left px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Officer</th>
                                    <th className="text-left px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Zone</th>
                                    <th className="text-center px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rapports</th>
                                    <th className="text-center px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Délai Moy.</th>
                                    <th className="text-center px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Inspections</th>
                                    <th className="text-center px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Conformité</th>
                                    <th className="text-right px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {OFFICERS.map(officer => (
                                    <tr key={officer.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                                                    <Users className="text-indigo-600" size={18} />
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-800">{officer.name}</p>
                                                    <p className="text-[10px] text-slate-400">{officer.role}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5 text-sm font-bold text-slate-600">{officer.zone}</td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-lg font-black text-slate-800">{officer.reportsCompleted}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black ${officer.avgClosureTime <= 3 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                                }`}>
                                                {officer.avgClosureTime}j
                                            </span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <span className="text-lg font-black text-slate-800">{officer.inspections}</span>
                                        </td>
                                        <td className="px-4 py-5 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${officer.compliance >= 90 ? 'bg-green-500' : officer.compliance >= 80 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                                        style={{ width: `${officer.compliance}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-black text-slate-800">{officer.compliance}%</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button className="p-2 text-slate-400 hover:text-indigo-600 transition">
                                                <ChevronRight size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}
