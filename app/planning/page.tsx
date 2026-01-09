"use client";

import React, { useState, useMemo } from 'react';
import {
    CalendarDays, Clock, Users, MapPin, UserCheck, AlertTriangle,
    CheckCircle2, XCircle, Plus, ChevronLeft, ChevronRight, Zap,
    Play, Pause, RefreshCw, Filter, Eye, Plane, Radio
} from 'lucide-react';
import Link from 'next/link';

// --- 1. TRANSLATIONS ---
const TRANSLATIONS = {
    FR: {
        title: 'Planning & Vols',
        subtitle: 'Gestion des Sessions de Formation',
        routines: 'Routines',
        calendar: 'Calendrier',
        pending: 'En Attente',
        conflicts: 'Conflits',
        oneClick: 'One-Click Routine',
        createSession: 'Créer Session',
        trainer: 'Formateur',
        room: 'Salle',
        equipment: 'Équipement',
        participants: 'Participants',
        approve: 'Approuver',
        reject: 'Rejeter',
        collision: 'Collision de Planning',
        suggestion: 'Suggestion de repli',
        months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
        days: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
    },
    EN: {
        title: 'Planning & Flights',
        subtitle: 'Training Session Management',
        routines: 'Routines',
        calendar: 'Calendar',
        pending: 'Pending',
        conflicts: 'Conflicts',
        oneClick: 'One-Click Routine',
        createSession: 'Create Session',
        trainer: 'Trainer',
        room: 'Room',
        equipment: 'Equipment',
        participants: 'Participants',
        approve: 'Approve',
        reject: 'Reject',
        collision: 'Planning Collision',
        suggestion: 'Fallback suggestion',
        months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    CN: {
        title: '规划与航班',
        subtitle: '培训会议管理',
        routines: '常规',
        calendar: '日历',
        pending: '待处理',
        conflicts: '冲突',
        oneClick: '一键常规',
        createSession: '创建会议',
        trainer: '培训师',
        room: '房间',
        equipment: '设备',
        participants: '参与者',
        approve: '批准',
        reject: '拒绝',
        collision: '计划冲突',
        suggestion: '后备建议',
        months: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
        days: ['日', '一', '二', '三', '四', '五', '六']
    }
};

// --- 2. ROUTINE TYPES (from Master Data) ---
const ROUTINE_TYPES = [
    { id: 'r1', name: 'Induction Hebdomadaire', code: 'IND-W', level: 'red', duration: 4, trainer: 'Jean-Pierre MUKENDI', room: 'Salle A', frequency: 'weekly' },
    { id: 'r2', name: 'Refresher HSE Mensuel', code: 'HSE-M', level: 'yellow', duration: 2, trainer: 'Marie KABONGO', room: 'Salle B', frequency: 'monthly' },
    { id: 'r3', name: 'Simulation Incendie', code: 'SIM-F', level: 'red', duration: 3, trainer: 'Patrick KASONGO', room: 'Terrain', equipment: 'Simulateur Incendie', frequency: 'monthly' },
    { id: 'r4', name: 'Toolbox Talk Quotidien', code: 'TBT-D', level: 'blue', duration: 0.5, trainer: null, room: null, frequency: 'daily' },
];

// --- 3. SCHEDULED SESSIONS ---
const SCHEDULED_SESSIONS = [
    { id: 's1', routineId: 'r1', date: '2026-01-03', time: '08:00', trainer: 'Jean-Pierre MUKENDI', room: 'Salle A', participants: 12, status: 'confirmed', level: 'red' },
    { id: 's2', routineId: 'r2', date: '2026-01-03', time: '14:00', trainer: 'Marie KABONGO', room: 'Salle B', participants: 8, status: 'pending', level: 'yellow' },
    { id: 's3', routineId: 'r3', date: '2026-01-04', time: '09:00', trainer: 'Patrick KASONGO', room: 'Terrain', equipment: 'Simulateur Incendie', participants: 10, status: 'confirmed', level: 'red' },
    { id: 's4', routineId: 'r1', date: '2026-01-05', time: '08:00', trainer: 'Jean-Pierre MUKENDI', room: 'Salle A', participants: 15, status: 'pending', level: 'red' },
    { id: 's5', routineId: null, date: '2026-01-06', time: '10:00', trainer: 'Sophie LUNDA', room: 'Salle C', participants: 6, status: 'conflict', level: 'yellow', course: 'Habilitation B1' },
];

// --- 4. CONFLICTS ---
const CONFLICTS = [
    { id: 'c1', type: 'trainer', resource: 'Jean-Pierre MUKENDI', date: '2026-01-07', time: '08:00', sessions: ['Induction Hebdo', 'Safety Briefing'], suggestion: 'Déplacer Safety Briefing à 10:00' },
    { id: 'c2', type: 'equipment', resource: 'Simulateur Incendie', date: '2026-01-08', time: '09:00', sessions: ['Simulation Incendie', 'Test Équipement'], suggestion: 'Utiliser Simulateur #2 ou reporter à J+1' },
];

// --- 5. TRAINERS & RESOURCES (for availability) ---
const TRAINERS = [
    { id: 't1', name: 'Jean-Pierre MUKENDI', available: true },
    { id: 't2', name: 'Marie KABONGO', available: true },
    { id: 't3', name: 'Patrick KASONGO', available: false },
    { id: 't4', name: 'Sophie LUNDA', available: true },
];

const ROOMS = [
    { id: 'rm1', name: 'Salle A', capacity: 20, available: true },
    { id: 'rm2', name: 'Salle B', capacity: 15, available: true },
    { id: 'rm3', name: 'Salle C', capacity: 10, available: false },
    { id: 'rm4', name: 'Terrain', capacity: 50, available: true },
];

const EQUIPMENT = [
    { id: 'eq1', name: 'Simulateur Incendie', available: true },
    { id: 'eq2', name: 'Simulateur Conduite', available: false },
    { id: 'eq3', name: 'Kit Hauteur', available: true },
];

// User role simulation (DataClerk = 10$/month for reservations)
type UserRole = 'ADMIN' | 'SUPERVISOR' | 'DATA_CLERK' | 'TRAINER';

export default function PlanningPage() {
    const [language, setLanguage] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');
    const [activeTab, setActiveTab] = useState<'calendar' | 'routines' | 'pending' | 'conflicts'>('calendar');
    const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1)); // January 2026
    const [selectedRoutine, setSelectedRoutine] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [conflictAlert, setConflictAlert] = useState<typeof CONFLICTS[0] | null>(null);
    const [userRole, setUserRole] = useState<UserRole>('DATA_CLERK');

    // Side Panel for session passenger management
    const [selectedSession, setSelectedSession] = useState<typeof SCHEDULED_SESSIONS[0] | null>(null);
    const [sidePanelOpen, setSidePanelOpen] = useState(false);
    const [passengerInput, setPassengerInput] = useState('');
    const [sessionPassengers, setSessionPassengers] = useState<{ matricule: string; name: string; }[]>([]);

    // Quick add modal for touch (+) button
    const [quickAddDate, setQuickAddDate] = useState<string | null>(null);
    const [quickAddForm, setQuickAddForm] = useState({ trainer: '', course: '', time: '08:00', room: '' });

    const t = TRANSLATIONS[language];

    // Calendar helpers
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const calendarDays = useMemo(() => {
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(i);
        return days;
    }, [firstDayOfMonth, daysInMonth]);

    // Trainer capacity gauges
    const trainerCapacity = useMemo(() => {
        return TRAINERS.map(trainer => {
            const sessionsToday = SCHEDULED_SESSIONS.filter(s => s.trainer === trainer.name && s.date.startsWith('2026-01')).length;
            const maxSessions = 8; // Max 8 sessions per month typical
            return { ...trainer, sessionsCount: sessionsToday, capacity: Math.min(100, (sessionsToday / maxSessions) * 100) };
        });
    }, []);

    // Get sessions for a specific day
    const getSessionsForDay = (day: number) => {
        const dateStr = `2026-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return SCHEDULED_SESSIONS.filter(s => s.date === dateStr);
    };

    // One-Click Routine handler
    const executeOneClickRoutine = (routineId: string) => {
        const routine = ROUTINE_TYPES.find(r => r.id === routineId);
        if (!routine) return;

        // Check for conflicts
        if (routine.trainer && !TRAINERS.find(t => t.name === routine.trainer)?.available) {
            setConflictAlert({
                id: 'new',
                type: 'trainer',
                resource: routine.trainer,
                date: new Date().toISOString().split('T')[0],
                time: '08:00',
                sessions: [routine.name],
                suggestion: `${routine.trainer} non disponible. Suggérer: Marie KABONGO`
            });
            return;
        }

        // Success - simulate creation
        alert(`✅ Routine "${routine.name}" créée!\n\n• Session planifiée\n• ${routine.trainer || 'Formateur auto'} assigné\n• ${routine.room || 'Salle auto'} réservée`);
    };

    // Stats
    const stats = useMemo(() => ({
        pending: SCHEDULED_SESSIONS.filter(s => s.status === 'pending').length,
        conflicts: CONFLICTS.length,
        todaySessions: SCHEDULED_SESSIONS.filter(s => s.date === '2026-01-03').length
    }), []);

    // Level colors
    const getLevelColor = (level: string) => {
        switch (level) {
            case 'red': return 'bg-red-500/20 border-red-500/50 text-red-400';
            case 'yellow': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400';
            case 'blue': return 'bg-blue-500/20 border-blue-500/50 text-blue-400';
            default: return 'bg-slate-500/20 border-slate-500/50 text-slate-400';
        }
    };

    const bgClass = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50';
    const cardClass = theme === 'dark' ? 'bg-slate-900/50 backdrop-blur border-slate-800' : 'bg-white/80 backdrop-blur border-slate-200';
    const textClass = theme === 'dark' ? 'text-white' : 'text-slate-900';

    return (
        <div className={`min-h-screen ${bgClass} p-8 font-sans ${textClass}`}>

            {/* HEADER */}
            <div className="flex justify-between items-end mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 relative">
                        <Plane className="text-white" size={28} />
                        <div className="absolute -top-1 -right-1 w-4 h-4">
                            <Radio className="text-cyan-400 animate-pulse" size={16} />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight">{t.title}</h1>
                        <p className={`text-sm font-bold ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}>{t.subtitle}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Language Selector */}
                    <div className={`flex items-center gap-1 rounded-xl p-1 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                        {(['FR', 'EN', 'CN'] as const).map(lang => (
                            <button
                                key={lang}
                                onClick={() => setLanguage(lang)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition ${language === lang ? 'bg-blue-600 text-white' : theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                                    }`}
                            >
                                {lang}
                            </button>
                        ))}
                    </div>
                    {/* Theme Toggle */}
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className={`p-2.5 rounded-xl transition ${theme === 'dark' ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-600'}`}
                    >
                        {theme === 'dark' ? '☀️' : '🌙'}
                    </button>
                </div>
            </div>

            {/* TRAINER CAPACITY GAUGES */}
            <div className={`mb-6 p-4 rounded-3xl border backdrop-blur ${cardClass}`}>
                <p className={`text-[10px] font-black uppercase tracking-widest mb-3 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Capacité Formateurs
                </p>
                <div className="flex gap-4 overflow-x-auto pb-2">
                    {trainerCapacity.map(trainer => (
                        <div key={trainer.id} className={`shrink-0 p-3 rounded-2xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <div className="flex items-center gap-3 mb-2">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-black ${trainer.available ? 'bg-emerald-500' : 'bg-red-500'}`}>
                                    {trainer.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-xs">{trainer.name.split(' ')[0]}</p>
                                    <p className={`text-[9px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{trainer.sessionsCount} sessions</p>
                                </div>
                            </div>
                            <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                <div
                                    className={`h-full rounded-full transition-all ${trainer.capacity > 80 ? 'bg-red-500' : trainer.capacity > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${trainer.capacity}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* TAB NAVIGATION */}
            <div className={`flex gap-2 mb-6 p-1 rounded-2xl w-fit ${theme === 'dark' ? 'bg-slate-900/50' : 'bg-slate-100'}`}>
                {[
                    { id: 'calendar', label: t.calendar, icon: CalendarDays },
                    { id: 'routines', label: t.routines, icon: RefreshCw },
                    { id: 'pending', label: t.pending, icon: Clock, badge: stats.pending },
                    { id: 'conflicts', label: t.conflicts, icon: AlertTriangle, badge: stats.conflicts },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase transition flex items-center gap-2 ${activeTab === tab.id
                            ? 'bg-blue-600 text-white shadow-lg'
                            : theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'
                            }`}
                    >
                        <tab.icon size={14} /> {tab.label}
                        {tab.badge && tab.badge > 0 && (
                            <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${tab.id === 'conflicts' ? 'bg-red-500' : 'bg-amber-500'
                                }`}>{tab.badge}</span>
                        )}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* MAIN CONTENT (3 cols) */}
                <div className="lg:col-span-3 space-y-6">

                    {/* CALENDAR VIEW */}
                    {activeTab === 'calendar' && (
                        <div className={`rounded-3xl p-6 border ${cardClass}`}>
                            {/* Month Navigation */}
                            <div className="flex justify-between items-center mb-6">
                                <button
                                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                                    className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-100 hover:bg-slate-200'}`}
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <h3 className="text-xl font-black">
                                    {t.months[currentDate.getMonth()]} {currentDate.getFullYear()}
                                </h3>
                                <button
                                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                                    className={`p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700' : 'bg-slate-100 hover:bg-slate-200'}`}
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>

                            {/* Days Header */}
                            <div className="grid grid-cols-7 gap-2 mb-2">
                                {t.days.map(day => (
                                    <div key={day} className={`text-center text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                                        {day}
                                    </div>
                                ))}
                            </div>

                            {/* Calendar Grid */}
                            <div className="grid grid-cols-7 gap-2">
                                {calendarDays.map((day, idx) => {
                                    const sessions = day ? getSessionsForDay(day) : [];
                                    const hasConflict = sessions.some(s => s.status === 'conflict');
                                    const hasPending = sessions.some(s => s.status === 'pending');
                                    const dateStr = day ? `2026-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';

                                    return (
                                        <div
                                            key={idx}
                                            className={`min-h-[100px] rounded-2xl p-2 border transition relative group ${day
                                                ? hasConflict
                                                    ? 'bg-red-500/10 border-red-500/30'
                                                    : hasPending
                                                        ? 'bg-amber-500/10 border-amber-500/30'
                                                        : theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-blue-500/50' : 'bg-white border-slate-200 hover:border-blue-400'
                                                : 'bg-transparent border-transparent'
                                                }`}
                                        >
                                            {day && (
                                                <>
                                                    <div className="flex justify-between items-start">
                                                        <p className={`text-sm font-black ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{day}</p>
                                                        {/* Touch (+) Button - visible on hover */}
                                                        <button
                                                            onClick={() => setQuickAddDate(dateStr)}
                                                            className={`w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all active:scale-90 ${theme === 'dark' ? 'bg-blue-500 hover:bg-blue-400' : 'bg-blue-600 hover:bg-blue-500'}`}
                                                        >
                                                            <Plus size={14} className="text-white" />
                                                        </button>
                                                    </div>
                                                    <div className="mt-1 space-y-1">
                                                        {sessions.slice(0, 2).map(session => (
                                                            <div
                                                                key={session.id}
                                                                onClick={() => { setSelectedSession(session); setSidePanelOpen(true); }}
                                                                className={`px-2 py-1 rounded-lg text-[9px] font-bold border cursor-pointer hover:scale-[1.02] transition-all ${getLevelColor(session.level)} ${session.status === 'pending' ? 'animate-pulse' : ''}`}
                                                            >
                                                                <span>{session.time}</span>
                                                                {session.status === 'pending' && (
                                                                    <span className="ml-1 text-amber-400">⏳</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                        {sessions.length > 2 && (
                                                            <p className="text-[9px] text-slate-500">+{sessions.length - 2} more</p>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ROUTINES VIEW */}
                    {activeTab === 'routines' && (
                        <div className={`rounded-3xl p-6 border ${cardClass}`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-cyan-500/20' : 'bg-cyan-100'}`}>
                                    <Zap className="text-cyan-500" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black">{t.oneClick}</h3>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Session + Agents + Formateur en 1 clic</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {ROUTINE_TYPES.map(routine => (
                                    <div
                                        key={routine.id}
                                        className={`p-5 rounded-3xl border backdrop-blur transition cursor-pointer hover:scale-[1.02] ${theme === 'dark'
                                            ? 'bg-slate-800/50 border-slate-700 hover:border-blue-500/50'
                                            : 'bg-white/80 border-slate-200 hover:border-blue-400'
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${getLevelColor(routine.level)}`}>
                                                    {routine.level === 'red' ? '🛑 Niveau 1' : routine.level === 'yellow' ? '🟡 Niveau 2' : '🔵 Niveau 3'}
                                                </span>
                                                <p className="font-black mt-2">{routine.name}</p>
                                                <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{routine.code}</p>
                                            </div>
                                            <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                {routine.duration}h
                                            </span>
                                        </div>
                                        <div className={`text-[10px] space-y-1 mb-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                            {routine.trainer && <p>👤 {routine.trainer}</p>}
                                            {routine.room && <p>🏠 {routine.room}</p>}
                                            {routine.equipment && <p>⚙️ {routine.equipment}</p>}
                                        </div>
                                        <button
                                            onClick={() => executeOneClickRoutine(routine.id)}
                                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-black text-white flex items-center justify-center gap-2 transition"
                                        >
                                            <Play size={14} /> One-Click
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* PENDING APPROVALS */}
                    {activeTab === 'pending' && (
                        <div className={`rounded-3xl p-6 border ${cardClass}`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-amber-500/20' : 'bg-amber-100'}`}>
                                    <Clock className="text-amber-500" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black">{t.pending}</h3>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>En attente validation Superviseur</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {SCHEDULED_SESSIONS.filter(s => s.status === 'pending').map(session => {
                                    const routine = ROUTINE_TYPES.find(r => r.id === session.routineId);
                                    return (
                                        <div
                                            key={session.id}
                                            className={`p-4 rounded-2xl border animate-pulse ${theme === 'dark' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-black">{routine?.name || session.course}</p>
                                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                        {session.date} • {session.time} • {session.participants} {t.participants}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-lg text-[10px] font-black border ${getLevelColor(session.level)}`}>
                                                    {session.level.toUpperCase()}
                                                </span>
                                            </div>
                                            <div className={`text-xs mb-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                <span>👤 {session.trainer}</span> • <span>🏠 {session.room}</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-black text-white flex items-center justify-center gap-2">
                                                    <CheckCircle2 size={14} /> {t.approve}
                                                </button>
                                                <button className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 ${theme === 'dark' ? 'bg-slate-700 hover:bg-red-600 text-slate-300' : 'bg-slate-200 hover:bg-red-500 hover:text-white'
                                                    }`}>
                                                    <XCircle size={14} /> {t.reject}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* CONFLICTS VIEW */}
                    {activeTab === 'conflicts' && (
                        <div className={`rounded-3xl p-6 border ${cardClass}`}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-red-500/20' : 'bg-red-100'}`}>
                                    <AlertTriangle className="text-red-500" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-black">{t.conflicts}</h3>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{t.collision}</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {CONFLICTS.map(conflict => (
                                    <div
                                        key={conflict.id}
                                        className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200'
                                            }`}
                                    >
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme === 'dark' ? 'bg-red-500/30' : 'bg-red-100'}`}>
                                                {conflict.type === 'trainer' ? <UserCheck className="text-red-500" size={18} /> :
                                                    conflict.type === 'equipment' ? <AlertTriangle className="text-red-500" size={18} /> :
                                                        <MapPin className="text-red-500" size={18} />}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-black text-red-500">{conflict.resource}</p>
                                                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                    {conflict.date} • {conflict.time}
                                                </p>
                                                <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                    Sessions: {conflict.sessions.join(' vs ')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                            <p className="text-[10px] font-bold text-emerald-500 uppercase mb-1">{t.suggestion}</p>
                                            <p className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{conflict.suggestion}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* SIDEBAR */}
                <div className="space-y-6">
                    {/* Quick Stats */}
                    <div className={`rounded-3xl p-6 border ${cardClass}`}>
                        <h4 className="font-black mb-4">Aujourd'hui</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Sessions</span>
                                <span className="text-lg font-black">{stats.todaySessions}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>En attente</span>
                                <span className="text-lg font-black text-amber-500">{stats.pending}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Conflits</span>
                                <span className="text-lg font-black text-red-500">{stats.conflicts}</span>
                            </div>
                        </div>
                    </div>

                    {/* Available Resources */}
                    <div className={`rounded-3xl p-6 border ${cardClass}`}>
                        <h4 className="font-black mb-4">Disponibilités</h4>
                        <div className="space-y-3">
                            <div>
                                <p className={`text-[10px] font-black uppercase mb-2 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{t.trainer}s</p>
                                <div className="flex flex-wrap gap-2">
                                    {TRAINERS.map(trainer => (
                                        <span
                                            key={trainer.id}
                                            className={`px-2 py-1 rounded-lg text-[10px] font-bold ${trainer.available
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                }`}
                                        >
                                            {trainer.name.split(' ')[0]}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className={`text-[10px] font-black uppercase mb-2 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{t.room}s</p>
                                <div className="flex flex-wrap gap-2">
                                    {ROOMS.map(room => (
                                        <span
                                            key={room.id}
                                            className={`px-2 py-1 rounded-lg text-[10px] font-bold ${room.available
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                }`}
                                        >
                                            {room.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className={`rounded-3xl p-6 border ${cardClass}`}>
                        <h4 className="font-black mb-4">Légende</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-sm bg-red-500"></span>
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>🛑 Niveau 1 (Rouge)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-sm bg-yellow-500"></span>
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>🟡 Niveau 2 (Jaune)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-sm bg-blue-500"></span>
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>🔵 Niveau 3 (Bleu)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CONFLICT ALERT MODAL */}
            {conflictAlert && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border ${theme === 'dark' ? 'bg-slate-800 border-red-500/50' : 'bg-white border-red-300'
                        }`}>
                        <div className="p-4 border-b border-red-500/30 bg-red-500/10 flex items-center gap-3">
                            <AlertTriangle className="text-red-500" size={24} />
                            <div>
                                <h3 className="font-black text-red-500">{t.collision}</h3>
                                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{conflictAlert.resource}</p>
                            </div>
                        </div>
                        <div className="p-6">
                            <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                {conflictAlert.suggestion}
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConflictAlert(null)}
                                    className={`flex-1 py-2 rounded-xl text-xs font-black ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100'
                                        }`}
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={() => setConflictAlert(null)}
                                    className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-xs font-black"
                                >
                                    Appliquer Suggestion
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* QUICK ADD MODAL (Touch + Button) */}
            {quickAddDate && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border animate-in zoom-in-95 duration-200 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                        <div className={`p-4 border-b flex items-center gap-3 ${theme === 'dark' ? 'border-slate-700 bg-blue-500/10' : 'border-slate-100 bg-blue-50'}`}>
                            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                                <Plus className="text-white" size={20} />
                            </div>
                            <div>
                                <h3 className="font-black">Nouvelle Réservation</h3>
                                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Date: {quickAddDate}</p>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Formation *</label>
                                <select className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={quickAddForm.course} onChange={e => setQuickAddForm({ ...quickAddForm, course: e.target.value })}>
                                    <option value="">Sélectionner...</option>
                                    {ROUTINE_TYPES.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Heure</label>
                                    <input type="time" className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={quickAddForm.time} onChange={e => setQuickAddForm({ ...quickAddForm, time: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Salle</label>
                                    <select className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={quickAddForm.room} onChange={e => setQuickAddForm({ ...quickAddForm, room: e.target.value })}>
                                        <option value="">Sélectionner...</option>
                                        {ROOMS.map(r => <option key={r.id} value={r.name} disabled={!r.available}>{r.name} ({r.capacity} places)</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Formateur</label>
                                <select className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={quickAddForm.trainer} onChange={e => setQuickAddForm({ ...quickAddForm, trainer: e.target.value })}>
                                    <option value="">Sélectionner...</option>
                                    {TRAINERS.map(t => <option key={t.id} value={t.name} disabled={!t.available}>{t.name} {!t.available && '(indispo)'}</option>)}
                                </select>
                            </div>
                            {userRole === 'DATA_CLERK' && (
                                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-amber-50 border border-amber-200'}`}>
                                    <p className="text-[10px] font-black text-amber-500">⏳ Cette réservation sera soumise à validation Superviseur</p>
                                </div>
                            )}
                        </div>
                        <div className={`px-6 py-4 flex gap-3 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'}`}>
                            <button onClick={() => { setQuickAddDate(null); setQuickAddForm({ trainer: '', course: '', time: '08:00', room: '' }); }} className={`flex-1 py-3 rounded-xl font-black ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                Annuler
                            </button>
                            <button onClick={() => { setQuickAddDate(null); alert('✅ Réservation créée'); }} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-black hover:bg-blue-500 flex items-center justify-center gap-2">
                                <Zap size={14} /> Créer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SESSION SIDE PANEL (Passenger Management) */}
            {sidePanelOpen && selectedSession && (
                <div className="fixed inset-y-0 right-0 w-96 z-50 flex">
                    <div className="absolute inset-0 bg-slate-900/50 -left-full w-screen" onClick={() => setSidePanelOpen(false)} />
                    <div className={`relative w-full shadow-2xl flex flex-col ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
                        {/* Panel Header */}
                        <div className={`p-6 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className={`px-2 py-0.5 rounded text-[10px] font-black inline-block mb-2 ${getLevelColor(selectedSession.level)}`}>{selectedSession.level.toUpperCase()}</p>
                                    <h3 className="font-black text-lg">{ROUTINE_TYPES.find(r => r.id === selectedSession.routineId)?.name || 'Session'}</h3>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{selectedSession.date} • {selectedSession.time}</p>
                                </div>
                                <button onClick={() => setSidePanelOpen(false)} className={`p-2 rounded-xl ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                    <XCircle size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Capacity Display */}
                        <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-slate-700 bg-slate-700/30' : 'border-slate-100 bg-slate-50'}`}>
                            <div className="flex justify-between items-center mb-2">
                                <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Places occupées</span>
                                <span className="font-black text-lg">{selectedSession.participants + sessionPassengers.length} / 20</span>
                            </div>
                            <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-600' : 'bg-slate-200'}`}>
                                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${((selectedSession.participants + sessionPassengers.length) / 20) * 100}%` }} />
                            </div>
                        </div>

                        {/* Add Passenger */}
                        <div className="p-6 flex-1 overflow-y-auto">
                            <p className={`text-[10px] font-black uppercase mb-3 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Ajouter Passager</p>
                            <div className="flex gap-2 mb-4">
                                <input type="text" placeholder="Matricule..." className={`flex-1 px-4 py-3 rounded-xl font-mono border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={passengerInput} onChange={e => setPassengerInput(e.target.value.toUpperCase())} />
                                <button onClick={() => { if (passengerInput.length > 2) { setSessionPassengers([...sessionPassengers, { matricule: passengerInput, name: 'Agent ' + passengerInput }]); setPassengerInput(''); } }} className="px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500">
                                    <Plus size={18} />
                                </button>
                            </div>

                            {/* Passenger List */}
                            <div className="space-y-2">
                                {sessionPassengers.map(p => (
                                    <div key={p.matricule} className={`flex items-center justify-between p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'}`}>
                                        <div>
                                            <p className="font-bold text-sm">{p.name}</p>
                                            <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{p.matricule}</p>
                                        </div>
                                        <button onClick={() => setSessionPassengers(sessionPassengers.filter(x => x.matricule !== p.matricule))} className="text-red-400 hover:text-red-500">
                                            <XCircle size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className={`p-6 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'}`}>
                            {selectedSession.status === 'pending' && userRole !== 'DATA_CLERK' && (
                                <div className="flex gap-2 mb-3">
                                    <button className="flex-1 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2">
                                        <CheckCircle2 size={14} /> Approuver
                                    </button>
                                    <button className={`flex-1 py-2 rounded-xl text-xs font-black ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                        Rejeter
                                    </button>
                                </div>
                            )}
                            <button onClick={() => setSidePanelOpen(false)} className="w-full py-3 bg-blue-600 text-white rounded-xl font-black flex items-center justify-center gap-2">
                                <Users size={16} /> Confirmer ({selectedSession.participants + sessionPassengers.length} passagers)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
