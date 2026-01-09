"use client";

import React, { useState, useMemo } from 'react';
import {
    TrendingUp, BarChart3, AlertTriangle, Shield, Clock,
    Building2, Users, Layers, ChevronRight, Bell, Zap,
    Activity, Target, CheckCircle2, XCircle, Eye, Filter,
    PieChart as PieIcon, ArrowUp, ArrowDown
} from 'lucide-react';
import Link from 'next/link';

// --- 1. MOCK DATA ---
const PLANT_ZONES = [
    { id: 'z1', name: 'Cobalt', certRate: 45, agents: 28, critical: 5 },
    { id: 'z2', name: 'RGA', certRate: 62, agents: 35, critical: 3 },
    { id: 'z3', name: 'Leaching', certRate: 78, agents: 22, critical: 1 },
    { id: 'z4', name: 'Flotation', certRate: 85, agents: 18, critical: 0 },
    { id: 'z5', name: 'Utilities', certRate: 91, agents: 15, critical: 0 },
    { id: 'z6', name: 'Maintenance', certRate: 68, agents: 42, critical: 4 },
];

const CRITICAL_ALERTS = [
    { id: 'a1', type: 'expiring', title: '12 permis LOTO expirent J+7', zone: 'Maintenance', priority: 'critical' },
    { id: 'a2', type: 'blocked', title: '5 agents sans Induction Générale', zone: 'Cobalt', priority: 'critical' },
    { id: 'a3', type: 'expiring', title: '8 habilitations B1 expirent J+14', zone: 'RGA', priority: 'warning' },
    { id: 'a4', type: 'non_closure', title: 'Session Incendie non clôturée', zone: 'Leaching', priority: 'warning' },
    { id: 'a5', type: 'blocked', title: '3 nouveaux sans Travail en Hauteur', zone: 'Maintenance', priority: 'critical' },
];

const DEPARTMENT_SKILLS = [
    { dept: 'Process', skills: { HSE: 85, Equipment: 72, Technical: 68, Leadership: 45 }, agents: 75 },
    { dept: 'Maintenance', skills: { HSE: 78, Equipment: 88, Technical: 82, Leadership: 38 }, agents: 42 },
    { dept: 'Mining', skills: { HSE: 82, Equipment: 95, Technical: 55, Leadership: 32 }, agents: 60 },
    { dept: 'HSE', skills: { HSE: 98, Equipment: 45, Technical: 42, Leadership: 75 }, agents: 12 },
];

const MONTHLY_TREND = [
    { month: 'Jul', value: 72 },
    { month: 'Aoû', value: 68 },
    { month: 'Sep', value: 75 },
    { month: 'Oct', value: 82 },
    { month: 'Nov', value: 78 },
    { month: 'Déc', value: 85 },
];

export default function StrategicReportsPage() {
    const [viewMode, setViewMode] = useState<'group' | 'company' | 'department'>('company');

    // Safety Compliance (based on Level 1 courses)
    const safetyCompliance = 78;
    const productivityImpact = useMemo(() => {
        const blocked = PLANT_ZONES.reduce((sum, z) => sum + z.critical, 0);
        return { blocked, zones: PLANT_ZONES.filter(z => z.certRate < 70).length };
    }, []);

    // Circular Gauge Component
    const CircularGauge = ({ value, size = 160, strokeWidth = 12, color, label }: any) => {
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const progress = (value / 100) * circumference;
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
                        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-white">{value}%</span>
                    <span className="text-xs text-slate-400 font-bold uppercase mt-1">{label}</span>
                </div>
            </div>
        );
    };

    // Sparkline Component
    const Sparkline = ({ data, color = '#3b82f6' }: { data: typeof MONTHLY_TREND, color?: string }) => {
        const max = Math.max(...data.map(d => d.value));
        const min = Math.min(...data.map(d => d.value));
        const range = max - min || 1;
        const width = 120;
        const height = 40;

        const points = data.map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((d.value - min) / range) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <svg width={width} height={height} className="overflow-visible">
                <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                />
                {/* End dot */}
                <circle
                    cx={(data.length - 1) / (data.length - 1) * width}
                    cy={height - ((data[data.length - 1].value - min) / range) * height}
                    r="4"
                    fill={color}
                />
            </svg>
        );
    };

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-white">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-50 tracking-tight">Vision Stratégique</h1>
                    <p className="text-slate-400 text-sm font-medium mt-1">Executive Dashboard • Q4 2026</p>
                </div>
                <div className="flex gap-3">
                    {(['group', 'company', 'department'] as const).map(mode => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase transition ${viewMode === mode
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                                    : 'bg-slate-800/50 text-slate-400 border border-slate-700 hover:border-blue-500/50'
                                }`}
                        >
                            {mode === 'group' ? 'Vue Groupe' : mode === 'company' ? 'Vue Entreprise' : 'Vue Département'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* MAIN CONTENT (3 cols) */}
                <div className="lg:col-span-3 space-y-6">

                    {/* TOP KPIs */}
                    <div className="grid grid-cols-3 gap-6">
                        {/* Safety Compliance Gauge */}
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800 flex items-center gap-6">
                            <CircularGauge value={safetyCompliance} color="#22c55e" label="Conformité" />
                            <div>
                                <p className="text-lg font-black text-slate-50">Safety Compliance</p>
                                <p className="text-xs text-slate-400 mb-3">Cours Niveau 1 (Rouge)</p>
                                <div className="flex items-center gap-2">
                                    <Sparkline data={MONTHLY_TREND} color="#22c55e" />
                                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                                        <ArrowUp size={12} /> +7%
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Productivity Impact */}
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
                                    <Activity className="text-orange-400" size={24} />
                                </div>
                                <div>
                                    <p className="text-lg font-black text-slate-50">Impact Production</p>
                                    <p className="text-xs text-slate-400">Zones à risque certification</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-center">
                                    <p className="text-2xl font-black text-red-400">{productivityImpact.blocked}</p>
                                    <p className="text-[10px] text-slate-400">Bloqués</p>
                                </div>
                                <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 text-center">
                                    <p className="text-2xl font-black text-orange-400">{productivityImpact.zones}</p>
                                    <p className="text-[10px] text-slate-400">Zones &lt;70%</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="text-purple-400" size={24} />
                                </div>
                                <div>
                                    <p className="text-lg font-black text-slate-50">Effectif Global</p>
                                    <p className="text-xs text-slate-400">Répartition par niveau</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400">Niveau 1 (Site)</span>
                                    <span className="text-sm font-black text-emerald-400">142/150</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400">Niveau 2 (Poste)</span>
                                    <span className="text-sm font-black text-yellow-400">98/150</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400">Niveau 3 (Dev)</span>
                                    <span className="text-sm font-black text-blue-400">45/150</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* PRODUCTIVITY HEATMAP */}
                    <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                    <Layers className="text-blue-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-50">Heatmap Productivité</h3>
                                    <p className="text-xs text-slate-500">Taux de certification par zone usine</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-[10px]">
                                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-500 rounded-sm"></span> &lt;60%</span>
                                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-500 rounded-sm"></span> 60-80%</span>
                                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-500 rounded-sm"></span> &gt;80%</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {PLANT_ZONES.map(zone => {
                                const color = zone.certRate < 60 ? 'red' : zone.certRate < 80 ? 'orange' : 'emerald';
                                return (
                                    <div
                                        key={zone.id}
                                        className={`p-5 rounded-2xl border bg-${color}-500/10 border-${color}-500/30 hover:border-${color}-400 transition cursor-pointer`}
                                        style={{
                                            backgroundColor: zone.certRate < 60 ? 'rgba(239,68,68,0.1)' : zone.certRate < 80 ? 'rgba(249,115,22,0.1)' : 'rgba(16,185,129,0.1)',
                                            borderColor: zone.certRate < 60 ? 'rgba(239,68,68,0.3)' : zone.certRate < 80 ? 'rgba(249,115,22,0.3)' : 'rgba(16,185,129,0.3)'
                                        }}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <p className="font-black text-white">{zone.name}</p>
                                                <p className="text-[10px] text-slate-400">{zone.agents} agents</p>
                                            </div>
                                            <span className={`text-2xl font-black ${zone.certRate < 60 ? 'text-red-400' : zone.certRate < 80 ? 'text-orange-400' : 'text-emerald-400'}`}>
                                                {zone.certRate}%
                                            </span>
                                        </div>
                                        {zone.critical > 0 && (
                                            <div className="flex items-center gap-2 text-red-400 text-xs">
                                                <AlertTriangle size={12} />
                                                <span>{zone.critical} bloquant(s)</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* DEPARTMENT SKILLS SUNBURST (Simplified as stacked bars) */}
                    <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <PieIcon className="text-purple-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-50">Répartition Compétences</h3>
                                    <p className="text-xs text-slate-500">Par département et catégorie</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {DEPARTMENT_SKILLS.map(dept => (
                                <div key={dept.dept} className="bg-slate-800/30 rounded-xl p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <p className="font-black text-white">{dept.dept}</p>
                                        <span className="text-xs text-slate-400">{dept.agents} agents</span>
                                    </div>
                                    <div className="flex gap-2 h-8">
                                        <div
                                            className="bg-gradient-to-r from-red-500 to-rose-400 rounded-lg flex items-center justify-center text-[10px] font-black"
                                            style={{ width: `${dept.skills.HSE}%` }}
                                        >
                                            HSE {dept.skills.HSE}%
                                        </div>
                                        <div
                                            className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center text-[10px] font-black"
                                            style={{ width: `${dept.skills.Equipment * 0.8}%` }}
                                        >
                                            Équip
                                        </div>
                                        <div
                                            className="bg-gradient-to-r from-purple-500 to-violet-400 rounded-lg flex items-center justify-center text-[10px] font-black"
                                            style={{ width: `${dept.skills.Technical * 0.6}%` }}
                                        >
                                            Tech
                                        </div>
                                        <div
                                            className="bg-gradient-to-r from-amber-500 to-yellow-400 rounded-lg flex items-center justify-center text-[10px] font-black text-black"
                                            style={{ width: `${dept.skills.Leadership * 0.4}%` }}
                                        >
                                            Lead
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* AIRBUS ALERT PANEL (1 col) */}
                <div className="lg:col-span-1">
                    <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl border border-slate-800 sticky top-24">
                        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                <span className="text-xs font-black text-red-400 uppercase">Alert Center</span>
                            </div>
                            <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-lg text-[10px] font-black">
                                {CRITICAL_ALERTS.filter(a => a.priority === 'critical').length} CRITICAL
                            </span>
                        </div>

                        <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                            {CRITICAL_ALERTS.map(alert => (
                                <div
                                    key={alert.id}
                                    className={`p-3 rounded-xl border ${alert.priority === 'critical'
                                            ? 'bg-red-500/10 border-red-500/30 animate-pulse'
                                            : 'bg-orange-500/10 border-orange-500/30'
                                        }`}
                                >
                                    <div className="flex items-start gap-2 mb-2">
                                        {alert.priority === 'critical' ? (
                                            <AlertTriangle size={14} className="text-red-400 shrink-0 mt-0.5" />
                                        ) : (
                                            <Bell size={14} className="text-orange-400 shrink-0 mt-0.5" />
                                        )}
                                        <p className="text-xs font-bold text-white leading-tight">{alert.title}</p>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] text-slate-500">{alert.zone}</span>
                                        <span className={`text-[10px] font-black uppercase ${alert.type === 'blocked' ? 'text-red-400' :
                                                alert.type === 'expiring' ? 'text-orange-400' : 'text-yellow-400'
                                            }`}>
                                            {alert.type === 'blocked' ? 'Bloquant' :
                                                alert.type === 'expiring' ? 'Expiration' : 'Non-clôture'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 border-t border-slate-800">
                            <button className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-black text-slate-300 transition flex items-center justify-center gap-2">
                                <Eye size={14} /> Voir Tous les Incidents
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
