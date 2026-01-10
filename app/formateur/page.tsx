"use client";

import React, { useState, useMemo } from 'react';
import {
    UserCheck, Users, Calendar, Clock, MapPin, Play,
    AlertTriangle, FileText, BookOpen, ChevronRight, CheckCircle2,
    XCircle, TrendingUp, Target, Zap, Bell, Eye, BarChart3,
    FileWarning, ExternalLink, Shield, Star
} from 'lucide-react';
import Link from 'next/link';

// --- 1. TRAINER DATA (Current User Simulation) ---
const CURRENT_TRAINER = {
    id: 't1',
    name: 'Jean-Pierre MUKENDI',
    role: 'Formateur Senior',
    department: 'Training',
    totalAgents: 45,
    certifiedAgents: 38,
    pendingAgents: 7
};

// --- 2. MY AGENTS ---
const MY_AGENTS = [
    { id: 'a1', name: 'David MWAMBA', progress: 100, status: 'certified', certDate: '2026-01-01' },
    { id: 'a2', name: 'Marie KABONGO', progress: 85, status: 'in_progress', nextCourse: 'Habilitation B1' },
    { id: 'a3', name: 'Patrick KASONGO', progress: 60, status: 'in_progress', nextCourse: 'Travail en Hauteur' },
    { id: 'a4', name: 'Sophie LUNDA', progress: 100, status: 'certified', certDate: '2025-12-28' },
    { id: 'a5', name: 'Michel TSHOMBE', progress: 40, status: 'at_risk', nextCourse: 'Induction Générale' },
    { id: 'a6', name: 'Jeanne MUKEBA', progress: 75, status: 'in_progress', nextCourse: 'Lutte Incendie' },
];

// --- 3. UPCOMING SESSIONS ---
const MY_SESSIONS = [
    { id: 's1', course: 'Travail en Hauteur', date: '2026-01-03', time: '08:00', location: 'Terrain - Zone Cobalt', type: 'terrain', participants: 8, status: 'scheduled' },
    { id: 's2', course: 'Induction Générale', date: '2026-01-03', time: '14:00', location: 'Salle Formation A', type: 'salle', participants: 12, status: 'scheduled' },
    { id: 's3', course: 'Habilitation B1', date: '2026-01-04', time: '08:00', location: 'Atelier Électrique', type: 'terrain', participants: 6, status: 'scheduled' },
    { id: 's4', course: 'Lutte Incendie', date: '2026-01-05', time: '09:00', location: 'Terrain - Poste Incendie', type: 'terrain', participants: 10, status: 'scheduled' },
];

// --- 4. ALERTS (Non-Performance Mirror) ---
const MY_ALERTS = [
    { id: 'al1', type: 'non_closure', title: 'Session "Espaces Confinés" non clôturée', date: '2025-12-28', critical: true },
    { id: 'al2', type: 'missing_doc', title: 'Manuel SOP manquant pour "LOTO"', date: '2025-12-30', critical: true },
    { id: 'al3', type: 'expiring', title: '3 agents avec certifications expirant J+7', date: '2026-01-02', critical: false },
    { id: 'al4', type: 'reminder', title: 'Rapport mensuel à soumettre', date: '2026-01-05', critical: false },
];

// --- 5. LINKED MANUALS (for this week) ---
const WEEKLY_MANUALS = [
    { id: 'm1', title: 'SOP Travail en Hauteur v3.2', course: 'Travail en Hauteur', type: 'pdf', size: '2.4 MB' },
    { id: 'm2', title: 'Manuel Induction Générale', course: 'Induction Générale', type: 'pdf', size: '5.1 MB' },
    { id: 'm3', title: 'Guide Habilitation Électrique', course: 'Habilitation B1', type: 'pdf', size: '3.8 MB' },
    { id: 'm4', title: 'Vidéo Extincteur - Démonstration', course: 'Lutte Incendie', type: 'video', size: '45 MB' },
];

// --- 6. TRAINING TYPE RATIO ---
const TRAINING_RATIO = {
    terrain: 65,
    salle: 35
};

export default function FormateurSpacePage() {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [isStartingSession, setIsStartingSession] = useState(false);
    const [activeTab, setActiveTab] = useState<'FORMATEUR' | 'SUPERVISEUR'>('FORMATEUR');

    // Calculate stats
    const stats = useMemo(() => ({
        certificationRate: Math.round((CURRENT_TRAINER.certifiedAgents / CURRENT_TRAINER.totalAgents) * 100),
        criticalAlerts: MY_ALERTS.filter(a => a.critical).length,
        upcomingSessions: MY_SESSIONS.length,
        atRiskAgents: MY_AGENTS.filter(a => a.status === 'at_risk').length
    }), []);

    // Start session with geolocation
    const startSession = async (sessionId: string) => {
        setIsStartingSession(true);

        // Simulate geolocation
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    console.log('Session started at:', position.coords.latitude, position.coords.longitude);
                    alert(`✅ Session démarrée!\nPosition: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
                    setIsStartingSession(false);
                },
                (error) => {
                    alert('❌ Géolocalisation non disponible. Session démarrée sans position.');
                    setIsStartingSession(false);
                }
            );
        } else {
            alert('Session démarrée (géolocalisation non supportée)');
            setIsStartingSession(false);
        }
    };

    // Get today's sessions
    const todaySessions = MY_SESSIONS.filter(s => s.date === selectedDate);

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-white">

            {/* HEADER */}
            <div className="flex justify-between items-end mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg shadow-cyan-500/30">
                        {CURRENT_TRAINER.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-50 tracking-tight">{CURRENT_TRAINER.name}</h1>
                        <p className="text-cyan-400 text-sm font-bold">{CURRENT_TRAINER.role}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* TAB BUTTONS */}
                    <div className="flex items-center bg-slate-800/50 rounded-xl p-1">
                        <button
                            onClick={() => setActiveTab('FORMATEUR')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'FORMATEUR' ? 'bg-cyan-500 text-white' : 'text-white/60 hover:text-white'}`}
                        >
                            <UserCheck size={16} /> Formateur
                        </button>
                        <button
                            onClick={() => setActiveTab('SUPERVISEUR')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'SUPERVISEUR' ? 'bg-purple-500 text-white' : 'text-white/60 hover:text-white'}`}
                        >
                            <Eye size={16} /> Superviseur
                        </button>
                    </div>
                    {stats.criticalAlerts > 0 && (
                        <div className="px-4 py-2 bg-amber-500/20 border border-amber-500/50 rounded-xl flex items-center gap-2 animate-pulse">
                            <Bell className="text-amber-400" size={16} />
                            <span className="text-xs font-black text-amber-400">{stats.criticalAlerts} ALERTES</span>
                        </div>
                    )}
                    <Link href="/learning-library" className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-black text-slate-300 hover:bg-slate-700 transition flex items-center gap-2">
                        <BookOpen size={14} /> Librairie
                    </Link>
                </div>
            </div>

            {/* FORMATEUR TAB CONTENT */}
            {activeTab === 'FORMATEUR' && (
                <>
                    {/* KPI CARDS */}
                    <div className="grid grid-cols-4 gap-4 mb-8">
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="text-cyan-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Mes Agents</span>
                            </div>
                            <p className="text-3xl font-black text-white">{CURRENT_TRAINER.totalAgents}</p>
                            <p className="text-xs text-cyan-400 mt-1">{CURRENT_TRAINER.certifiedAgents} certifiés</p>
                        </div>

                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                    <Target className="text-emerald-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Taux Certification</span>
                            </div>
                            <p className="text-3xl font-black text-emerald-400">{stats.certificationRate}%</p>
                            <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats.certificationRate}%` }} />
                            </div>
                        </div>

                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                    <Calendar className="text-blue-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Sessions à Venir</span>
                            </div>
                            <p className="text-3xl font-black text-white">{stats.upcomingSessions}</p>
                            <p className="text-xs text-blue-400 mt-1">Cette semaine</p>
                        </div>

                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-amber-500/30">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                    <AlertTriangle className="text-amber-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Agents à Risque</span>
                            </div>
                            <p className="text-3xl font-black text-amber-400">{stats.atRiskAgents}</p>
                            <p className="text-xs text-amber-400/70 mt-1">Progression &lt;50%</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* LEFT COLUMN: Agents + Ratio */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* MY AGENTS WIDGET */}
                            <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                                <div className="flex justify-between items-center mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                                            <UserCheck className="text-cyan-400" size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-black text-slate-50">Mes Agents Qualifiés</h3>
                                            <p className="text-xs text-slate-500">Progression des agents sous ma charge</p>
                                        </div>
                                    </div>
                                    <Link href="/strategic-matrix" className="text-xs text-cyan-400 font-bold hover:underline flex items-center gap-1">
                                        Voir Matrice <ChevronRight size={14} />
                                    </Link>
                                </div>

                                <div className="space-y-3">
                                    {MY_AGENTS.map(agent => (
                                        <div
                                            key={agent.id}
                                            className={`p-4 rounded-xl border flex items-center gap-4 ${agent.status === 'certified' ? 'bg-emerald-500/5 border-emerald-500/20' :
                                                agent.status === 'at_risk' ? 'bg-amber-500/5 border-amber-500/20' :
                                                    'bg-slate-800/30 border-slate-700'
                                                }`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${agent.status === 'certified' ? 'bg-emerald-500/20 text-emerald-400' :
                                                agent.status === 'at_risk' ? 'bg-amber-500/20 text-amber-400' :
                                                    'bg-slate-700 text-slate-300'
                                                }`}>
                                                {agent.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-white">{agent.name}</p>
                                                <p className="text-[10px] text-slate-500">
                                                    {agent.status === 'certified'
                                                        ? `Certifié le ${agent.certDate}`
                                                        : `Prochain: ${agent.nextCourse}`}
                                                </p>
                                            </div>
                                            <div className="w-24">
                                                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${agent.progress === 100 ? 'bg-emerald-500' :
                                                            agent.progress < 50 ? 'bg-amber-500' :
                                                                'bg-cyan-500'
                                                            }`}
                                                        style={{ width: `${agent.progress}%` }}
                                                    />
                                                </div>
                                                <p className="text-[10px] text-slate-400 text-right mt-1">{agent.progress}%</p>
                                            </div>
                                            {agent.status === 'certified' && <CheckCircle2 className="text-emerald-400" size={20} />}
                                            {agent.status === 'at_risk' && <AlertTriangle className="text-amber-400" size={20} />}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* TERRAIN VS SALLE RATIO */}
                            <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                        <BarChart3 className="text-purple-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-50">Ratio Terrain vs Salle</h3>
                                        <p className="text-xs text-slate-500">Répartition de mes formations</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="flex-1">
                                        <div className="flex h-8 rounded-xl overflow-hidden">
                                            <div
                                                className="bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-xs font-black"
                                                style={{ width: `${TRAINING_RATIO.terrain}%` }}
                                            >
                                                {TRAINING_RATIO.terrain}%
                                            </div>
                                            <div
                                                className="bg-gradient-to-r from-purple-500 to-violet-500 flex items-center justify-center text-xs font-black"
                                                style={{ width: `${TRAINING_RATIO.salle}%` }}
                                            >
                                                {TRAINING_RATIO.salle}%
                                            </div>
                                        </div>
                                        <div className="flex justify-between mt-3">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="text-cyan-400" size={14} />
                                                <span className="text-xs text-slate-400">Terrain (Mobile/SOP)</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-slate-400">Salle (Induction)</span>
                                                <FileText className="text-purple-400" size={14} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>

                        {/* RIGHT COLUMN: Calendar + Alerts + Manuals */}
                        <div className="space-y-6">

                            {/* AGENDA DE VOL */}
                            <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                        <Calendar className="text-blue-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-50">Agenda de Vol</h3>
                                        <p className="text-xs text-slate-500">Mes sessions planifiées</p>
                                    </div>
                                </div>

                                <input
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="w-full mb-4 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-cyan-500"
                                />

                                <div className="space-y-3">
                                    {todaySessions.length > 0 ? todaySessions.map(session => (
                                        <div key={session.id} className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="font-bold text-white">{session.course}</p>
                                                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                                                        <Clock size={10} /> {session.time} • {session.participants} participants
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-lg text-[10px] font-black ${session.type === 'terrain' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-purple-500/20 text-purple-400'
                                                    }`}>
                                                    {session.type === 'terrain' ? 'TERRAIN' : 'SALLE'}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                                                <MapPin size={10} /> {session.location}
                                            </p>
                                            <button
                                                onClick={() => startSession(session.id)}
                                                disabled={isStartingSession}
                                                className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition disabled:opacity-50"
                                            >
                                                <Play size={14} /> {isStartingSession ? 'Géolocalisation...' : 'Démarrer Session'}
                                            </button>
                                        </div>
                                    )) : (
                                        <div className="text-center py-6 text-slate-500">
                                            <Calendar size={32} className="mx-auto mb-2 opacity-30" />
                                            <p className="text-xs">Aucune session ce jour</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ALERTS MIRROR */}
                            <div className="bg-gradient-to-b from-amber-900/20 to-slate-900/50 backdrop-blur rounded-3xl p-6 border border-amber-500/30">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                        <FileWarning className="text-amber-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-amber-400">Miroir de Non-Performance</h3>
                                        <p className="text-xs text-slate-500">À résoudre avant escalade Manager</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {MY_ALERTS.map(alert => (
                                        <div
                                            key={alert.id}
                                            className={`p-3 rounded-xl border ${alert.critical ? 'bg-red-500/10 border-red-500/30 animate-pulse' : 'bg-slate-800/30 border-slate-700'
                                                }`}
                                        >
                                            <p className={`text-xs font-bold ${alert.critical ? 'text-red-400' : 'text-slate-300'}`}>
                                                {alert.title}
                                            </p>
                                            <p className="text-[10px] text-slate-500 mt-1">{alert.date}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* WEEKLY MANUALS SHORTCUT */}
                            <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                        <BookOpen className="text-emerald-400" size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-50">Manuels de la Semaine</h3>
                                        <p className="text-xs text-slate-500">SOP/WI pour mes formations</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {WEEKLY_MANUALS.map(manual => (
                                        <Link
                                            key={manual.id}
                                            href="/learning-library"
                                            className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-xl border border-slate-700 hover:border-cyan-500/50 transition group"
                                        >
                                            <FileText className="text-slate-500 group-hover:text-cyan-400 transition" size={16} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-slate-300 truncate">{manual.title}</p>
                                                <p className="text-[10px] text-slate-500">{manual.course}</p>
                                            </div>
                                            <ExternalLink size={12} className="text-slate-600 group-hover:text-cyan-400" />
                                        </Link>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>
                </>
            )}

            {/* SUPERVISEUR TAB CONTENT */}
            {activeTab === 'SUPERVISEUR' && (
                <div className="space-y-6">
                    {/* Supervisor KPIs */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-purple-500/30">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="text-purple-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Formateurs</span>
                            </div>
                            <p className="text-3xl font-black text-white">8</p>
                            <p className="text-xs text-purple-400 mt-1">Sous ma supervision</p>
                        </div>
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                    <Star className="text-emerald-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Performance</span>
                            </div>
                            <p className="text-3xl font-black text-emerald-400">87%</p>
                            <p className="text-xs text-slate-400 mt-1">Moyenne équipe</p>
                        </div>
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                    <Calendar className="text-blue-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Sessions Semaine</span>
                            </div>
                            <p className="text-3xl font-black text-white">24</p>
                            <p className="text-xs text-blue-400 mt-1">En cours/planifiées</p>
                        </div>
                        <div className="bg-slate-900/50 backdrop-blur rounded-2xl p-5 border border-amber-500/30">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                    <AlertTriangle className="text-amber-400" size={20} />
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase">Actions Requises</span>
                            </div>
                            <p className="text-3xl font-black text-amber-400">3</p>
                            <p className="text-xs text-amber-400/70 mt-1">Validations en attente</p>
                        </div>
                    </div>

                    {/* Trainers List */}
                    <div className="bg-slate-900/50 backdrop-blur rounded-3xl p-6 border border-slate-800">
                        <div className="flex justify-between items-center mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                    <Users className="text-purple-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-50">Mes Formateurs</h3>
                                    <p className="text-xs text-slate-500">Équipe sous supervision</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-3">
                            {[
                                { name: 'Jean-Pierre MUKENDI', role: 'Senior', sessions: 12, performance: 94 },
                                { name: 'Marie KABONGO', role: 'Junior', sessions: 8, performance: 88 },
                                { name: 'Patrick KASONGO', role: 'Senior', sessions: 10, performance: 91 },
                                { name: 'Sophie LUNDA', role: 'Junior', sessions: 6, performance: 85 },
                            ].map((trainer, idx) => (
                                <div key={idx} className="p-4 bg-slate-800/30 rounded-xl border border-slate-700 flex items-center gap-4">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center font-black text-sm text-white">
                                        {trainer.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-white">{trainer.name}</p>
                                        <p className="text-[10px] text-slate-500">Formateur {trainer.role} • {trainer.sessions} sessions</p>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-lg font-black ${trainer.performance >= 90 ? 'text-emerald-400' : 'text-cyan-400'}`}>
                                            {trainer.performance}%
                                        </p>
                                        <p className="text-[10px] text-slate-500">Performance</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pending Validations */}
                    <div className="bg-gradient-to-b from-amber-900/20 to-slate-900/50 backdrop-blur rounded-3xl p-6 border border-amber-500/30">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                <FileWarning className="text-amber-400" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black text-amber-400">Validations en Attente</h3>
                                <p className="text-xs text-slate-500">Sessions à valider par le superviseur</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {[
                                { trainer: 'Marie KABONGO', session: 'Induction Générale', date: '2026-01-03' },
                                { trainer: 'Patrick KASONGO', session: 'Travail en Hauteur', date: '2026-01-02' },
                                { trainer: 'Sophie LUNDA', session: 'Lutte Incendie', date: '2026-01-01' },
                            ].map((item, idx) => (
                                <div key={idx} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-bold text-white">{item.session}</p>
                                        <p className="text-[10px] text-slate-500">{item.trainer} • {item.date}</p>
                                    </div>
                                    <button className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-400 transition">
                                        Valider
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
