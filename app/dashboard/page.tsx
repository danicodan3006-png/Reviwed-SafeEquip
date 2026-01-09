"use client";

import React, { useState, useMemo } from 'react';
import {
    Users, Calendar, CheckCircle, AlertTriangle, TrendingUp, Filter,
    Clock, Zap, Activity, ChevronRight, Bell, Shield,
    Plane, Gauge, Fuel, Target, BarChart3
} from 'lucide-react';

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
    { id: 1, type: 'session', agent: 'Jean-Pierre MUKENDI', action: 'a terminé la formation', course: 'Travail en Hauteur', time: 'Il y a 12 min', status: 'success' },
    { id: 2, type: 'alert', agent: 'Système', action: 'Alerte permis expirant', course: '5 agents HSE', time: 'Il y a 25 min', status: 'warning' },
    { id: 3, type: 'session', agent: 'Marie KABONGO', action: 'a été certifié', course: 'Habilitation B1', time: 'Il y a 45 min', status: 'success' },
    { id: 4, type: 'absence', agent: 'Patrick KASONGO', action: 'absence non justifiée', course: 'Conduite Défensive', time: 'Il y a 1h', status: 'error' },
    { id: 5, type: 'session', agent: 'David MWAMBA', action: 'a réservé une session', course: 'Induction Générale', time: 'Il y a 2h', status: 'info' },
    { id: 6, type: 'session', agent: 'Sophie LUNDA', action: 'a validé l\'évaluation', course: 'Lutte Incendie', time: 'Il y a 3h', status: 'success' },
];

// Workforce metrics (simulated)
const WORKFORCE_METRICS = {
    trainingNeed: 1450,
    trainerCapacity: 1200,
    utilizationRate: 121,
    isOverloaded: true
};

export default function DashboardPage() {
    const [activeFilter, setActiveFilter] = useState('week');

    // KPI Values
    const kpiData = {
        totalPresences: 2450,
        attendanceRate: 85,
        sessionsCompleted: 124,
        absenteeRate: 15,
        complianceRate: 78,
        activeCerts: 892
    };

    // Circular Gauge Component
    const CircularGauge = ({ value, max = 100, size = 120, strokeWidth = 8, color, label, sublabel }: any) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const progress = (value / max) * circumference;
        const offset = circumference - progress;

        return (
            <div className="relative flex flex-col items-center">
                <svg width={size} height={size} className="transform -rotate-90">
                    {/* Background circle */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth={strokeWidth}
                    />
                    {/* Progress circle with glow */}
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
                    <span className="text-2xl font-black text-slate-50">{value}{max === 100 ? '%' : ''}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{sublabel}</span>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">

            {/* AIRBUS WARNING CENTER */}
            {WORKFORCE_METRICS.isOverloaded && (
                <div className="mb-6 bg-gradient-to-r from-amber-900/80 to-red-900/60 border border-amber-500/50 rounded-2xl p-4 flex items-center gap-4 backdrop-blur-sm animate-pulse">
                    <div className="w-14 h-14 bg-amber-500/30 rounded-xl flex items-center justify-center border border-amber-400/50">
                        <AlertTriangle className="text-amber-400" size={28} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-amber-500 text-black text-[10px] font-black uppercase rounded">MASTER CAUTION</span>
                            <span className="text-amber-400 text-xs font-bold">Surcharge Détectée</span>
                        </div>
                        <p className="text-sm text-slate-200">
                            <strong>Besoin: {WORKFORCE_METRICS.trainingNeed}h</strong> vs <strong>Capacité: {WORKFORCE_METRICS.trainerCapacity}h</strong> —
                            Taux d'utilisation à <span className="text-red-400 font-black">{WORKFORCE_METRICS.utilizationRate}%</span>.
                            Action requise: Ajuster le plan de vol ou mobiliser des ressources externes.
                        </p>
                    </div>
                    <button className="px-4 py-2 bg-amber-500/20 border border-amber-500/50 rounded-xl text-xs font-black text-amber-400 hover:bg-amber-500/30 transition">
                        ACKNOWLEDGE
                    </button>
                </div>
            )}

            {/* HEADER */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-50 tracking-tight">Cockpit Central</h1>
                    <p className="text-slate-400 text-sm font-medium mt-1">Vue d'ensemble temps réel • EPS 2026</p>
                </div>
                <div className="flex gap-3">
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

            {/* KPI GAUGES ROW */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-blue-500/30 transition text-center">
                    <CircularGauge value={kpiData.attendanceRate} color="#22c55e" sublabel="Présence" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Taux de Présence</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-blue-500/30 transition text-center">
                    <CircularGauge value={kpiData.complianceRate} color="#3b82f6" sublabel="Conformité" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Conformité HSE</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-orange-500/30 transition text-center">
                    <CircularGauge value={kpiData.absenteeRate} max={100} color="#f97316" sublabel="Absences" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Taux Absence</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-purple-500/30 transition text-center">
                    <CircularGauge value={kpiData.sessionsCompleted} max={200} color="#a855f7" sublabel="Sessions" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Sessions YTD</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-cyan-500/30 transition text-center">
                    <CircularGauge value={kpiData.activeCerts} max={1000} color="#06b6d4" sublabel="Certifs" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Permis Actifs</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 hover:border-emerald-500/30 transition text-center">
                    <CircularGauge value={kpiData.totalPresences} max={3000} color="#10b981" sublabel="Total" />
                    <p className="mt-3 text-[10px] text-slate-500 font-black uppercase">Présences YTD</p>
                </div>
            </div>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* TREND CHART (2/3) */}
                <div className="lg:col-span-2 bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                <TrendingUp className="text-blue-400" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-50">Évolution Mensuelle</h3>
                                <p className="text-xs text-slate-500">Présences par mois • 2026</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                            <span className="text-xs text-slate-400">Présences</span>
                        </div>
                    </div>

                    {/* Custom Bar Chart */}
                    <div className="h-[280px] flex items-end justify-between gap-2 px-4">
                        {DATA_TENDANCE.map((item, idx) => {
                            const height = (item.presence / 250) * 100;
                            const isHighest = item.presence === Math.max(...DATA_TENDANCE.map(d => d.presence));
                            return (
                                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                                    <span className="text-[10px] text-slate-500 font-bold">{item.presence}</span>
                                    <div
                                        className={`w-full rounded-t-lg transition-all duration-500 ${isHighest ? 'bg-gradient-to-t from-blue-600 to-blue-400 shadow-lg shadow-blue-500/30' : 'bg-gradient-to-t from-slate-700 to-slate-600 hover:from-blue-600/50 hover:to-blue-500/50'}`}
                                        style={{ height: `${height}%` }}
                                    />
                                    <span className="text-[10px] text-slate-500 font-medium">{item.name}</span>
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
                        {/* Luminous line */}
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
                                        {/* Dot */}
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

            {/* QUICK STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <Fuel className="text-emerald-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-50">78%</p>
                        <p className="text-[10px] text-slate-500 font-black uppercase">Jauge Compliance</p>
                    </div>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <Target className="text-blue-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-50">92%</p>
                        <p className="text-[10px] text-slate-500 font-black uppercase">Objectif Atteint</p>
                    </div>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <Users className="text-purple-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-50">142</p>
                        <p className="text-[10px] text-slate-500 font-black uppercase">Agents Actifs</p>
                    </div>
                </div>
                <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800 flex items-center gap-4">
                    <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                        <Shield className="text-cyan-400" size={24} />
                    </div>
                    <div>
                        <p className="text-2xl font-black text-slate-50">0</p>
                        <p className="text-[10px] text-slate-500 font-black uppercase">Incidents J-30</p>
                    </div>
                </div>
            </div>

        </div>
    );
}