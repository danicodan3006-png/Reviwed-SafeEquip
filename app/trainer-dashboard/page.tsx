"use client";

import React from 'react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import {
    Calendar as CalendarIcon, Clock, Users, CheckCircle,
    AlertTriangle, FileText, TrendingUp, UserCheck, Activity
} from 'lucide-react';
import Link from 'next/link';

// --- DONNÉES SIMULÉES ---

const PERFORMANCE_DATA = [
    { name: 'Réussite', value: 94, color: '#22c55e' }, // Vert
    { name: 'Échec', value: 6, color: '#ef4444' },    // Rouge
];

// NOUVELLES DONNÉES : ÉVOLUTION SUR 6 MOIS (3 Courbes)
const TREND_DATA = [
    { month: 'Jan', participants: 80, reussis: 75, echoues: 5 },
    { month: 'Fév', participants: 100, reussis: 92, echoues: 8 },
    { month: 'Mar', participants: 120, reussis: 115, echoues: 5 },
    { month: 'Avr', participants: 90, reussis: 85, echoues: 5 },
    { month: 'Mai', participants: 150, reussis: 140, echoues: 10 },
    { month: 'Juin', participants: 180, reussis: 172, echoues: 8 },
];

// Calendrier : Jours où Patrick travaille
const PLANNING_MONTH = [
    { day: 5, type: 'work', title: 'Induction' },
    { day: 6, type: 'work', title: 'Induction' },
    { day: 7, type: 'off', title: '' },
    { day: 12, type: 'work', title: 'Hauteur' },
    { day: 13, type: 'work', title: 'Hauteur' },
    { day: 14, type: 'admin', title: 'Rapports' }, // Journée admin
    { day: 20, type: 'work', title: 'Permis Feu' },
];

export default function TrainerDashboardPage() {

    // Calcul rapide pour le calendrier
    const daysInMonth = 31;
    const currentDay = 12; // On imagine qu'on est le 12

    const getDayStatus = (day: number) => {
        return PLANNING_MONTH.find(d => d.day === day);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">

            {/* HEADER : PROFIL FORMATEUR */}
            <div className="flex justify-between items-end mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-200">
                        PM
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Bonjour, Patrick 👋</h1>
                        <p className="text-slate-500">Formateur Senior • HSE & Risques Critiques</p>
                        <div className="flex gap-2 mt-1">
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded border border-green-200 font-bold flex items-center gap-1"><CheckCircle size={10} /> Certificat Formateur Valide</span>
                            <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded border border-blue-200 font-bold">MMG Accredited</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-400">Janvier 2026</p>
                </div>
            </div>

            {/* 1. SECTION STATS HAUTE (Inchangée) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* ... (Le code des 3 cartes du haut reste identique) ... */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users size={24} /></div>
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><TrendingUp size={12} /> +12%</span>
                    </div>
                    <div className="mt-4">
                        <h3 className="text-4xl font-bold text-slate-900">1,245</h3>
                        <p className="text-sm text-slate-500 font-medium">Personnes formées (YTD)</p>
                        <p className="text-xs text-slate-400 mt-2">Depuis le 1er Janvier 2025</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
                    <h3 className="font-bold text-slate-700 mb-1 flex items-center gap-2"><UserCheck size={18} className="text-purple-600" /> Qualité Pédagogique</h3>
                    <p className="text-xs text-slate-400 mb-2">Taux de réussite aux examens finaux</p>
                    <div className="flex items-center gap-4 flex-1">
                        <div className="h-24 w-24 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={PERFORMANCE_DATA} innerRadius={30} outerRadius={45} paddingAngle={5} dataKey="value">
                                        {PERFORMANCE_DATA.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                    </Pie>
                                    <RechartsTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center font-bold text-sm text-slate-700">94%</div>
                        </div>
                        <div className="text-xs space-y-1">
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> <span className="font-bold">Compétents</span></div>
                            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> <span className="text-slate-500">NYC (Échecs)</span></div>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-slate-700 mb-1 flex items-center gap-2"><Clock size={18} className="text-orange-600" /> Capacité & Charge</h3>
                        <p className="text-xs text-slate-400">Heures de formation dispensées vs Dispo</p>
                    </div>
                    <div className="mt-4">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-3xl font-bold text-slate-900">120 h</span>
                            <span className="text-sm font-bold text-slate-400 mb-1">/ 160 h dispo</span>
                        </div>
                        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden relative">
                            <div className="absolute top-0 bottom-0 left-[70%] right-[10%] bg-green-50/50 border-l border-r border-green-100 z-0"></div>
                            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full relative z-10" style={{ width: '75%' }}></div>
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-medium uppercase">
                            <span>Janvier</span>
                            <span className="text-blue-600">75% Charge</span>
                            <span>Max</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. SECTION BASSE (MODIFIÉE : 3 COLONNES) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* A. CALENDRIER MENSUEL (Réduit à 1 colonne) */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg flex items-center gap-2"><CalendarIcon className="text-blue-600" /> Planning</h3>
                    </div>

                    {/* Grille plus compacte */}
                    <div className="grid grid-cols-7 gap-1 flex-1 content-start">
                        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-300 py-1">{d}</div>)}

                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const day = i + 1;
                            const status = getDayStatus(day);
                            const isToday = day === currentDay;

                            let bgClass = "bg-slate-50 text-slate-400";
                            if (status?.type === 'work') bgClass = "bg-blue-50 border border-blue-100 text-blue-700";
                            if (status?.type === 'admin') bgClass = "bg-purple-50 border border-purple-100 text-purple-700";
                            if (isToday) bgClass = "ring-2 ring-blue-600 ring-offset-1 " + bgClass;

                            return (
                                <div key={i} className={`aspect-square rounded-lg p-1 flex flex-col justify-center items-center text-center transition cursor-pointer ${bgClass}`}>
                                    <span className={`text-sm font-bold ${isToday ? 'text-blue-700' : ''}`}>{day}</span>
                                    {status && (
                                        <div className="hidden md:block text-[8px] font-bold leading-tight truncate w-full mt-0.5">
                                            {status.title.substring(0, 4)}..
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* B. NOUVEAU GRAPHIQUE D'ÉVOLUTION (3 Courbes) */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col">
                    <h3 className="font-bold text-lg flex items-center gap-2 mb-2"><Activity className="text-blue-600" /> Évolution des Résultats</h3>
                    <p className="text-xs text-slate-400 mb-6">Participants vs Réussites vs Échecs (6 mois)</p>

                    <div className="flex-1 min-h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                {/* Définition des dégradés de couleurs */}
                                <defs>
                                    <linearGradient id="colorPart" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorReu" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorEch" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />

                                {/* Les 3 Courbes superposées avec transparence */}
                                <Area type="monotone" dataKey="participants" name="Total Participants" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPart)" strokeWidth={2} />
                                <Area type="monotone" dataKey="reussis" name="Réussites" stroke="#22c55e" fillOpacity={1} fill="url(#colorReu)" strokeWidth={2} />
                                <Area type="monotone" dataKey="echoues" name="Échecs" stroke="#ef4444" fillOpacity={1} fill="url(#colorEch)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* C. ACTION IMMÉDIATE (Reste à droite) */}
                <div className="space-y-6">
                    {/* CARTE PROCHAINE SESSION (Inchangée) */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group h-full flex flex-col justify-between">
                        <div className="absolute top-0 right-0 p-3 opacity-10"><CalendarIcon size={100} /></div>
                        <div className="relative z-10">
                            <div className="inline-flex items-center gap-2 bg-orange-500/20 text-orange-300 text-xs font-bold px-2 py-1 rounded-lg border border-orange-500/30 mb-4 animate-pulse">
                                <Clock size={12} /> Ça commence dans 20 min
                            </div>
                            <h2 className="text-2xl font-bold mb-1">Travail en Hauteur</h2>
                            <p className="text-slate-400 text-sm mb-6">Module HR-005 • Salle A</p>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm text-slate-300"><Users size={16} /> 12 Participants inscrits</div>
                                <div className="flex items-center gap-3 text-sm text-slate-300"><FileText size={16} /> Support de cours v2.4</div>
                            </div>
                        </div>
                        <div className="mt-8 relative z-10">
                            <Link href="/attendance" className="block w-full bg-blue-600 hover:bg-blue-500 text-white text-center font-bold py-3 rounded-xl transition shadow-lg shadow-blue-900/50">
                                Ouvrir le Registre
                            </Link>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
