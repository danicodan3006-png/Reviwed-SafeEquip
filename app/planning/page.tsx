"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    CalendarDays, Clock, Users, MapPin, UserCheck, AlertTriangle,
    CheckCircle2, XCircle, Plus, ChevronLeft, ChevronRight, Zap,
    Play, Pause, RefreshCw, Filter, Eye, Plane, Radio, Loader2
} from 'lucide-react';
import Link from 'next/link';
import { getTrainingSessions, getTrainers, getTrainingModules, lookupAgentByMatricule } from '@/lib/actions/hr';
import { getTrainersWithQualifications, getTrainingModulesExtended } from '@/lib/actions/resources';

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

// --- 2. ROOMS & EQUIPMENT (Static for now, could be moved to Resources) ---
const ROOMS = [
    { id: 'rm1', name: 'Salle de Formation A - Bâtiment Principal', capacity: 20, available: true },
    { id: 'rm2', name: 'Salle de Formation B - Zone Industrielle', capacity: 15, available: true },
    { id: 'rm3', name: 'Centre HSE - Espace Pratique', capacity: 30, available: true },
    { id: 'rm4', name: 'Terrain d\'Entraînement VME', capacity: 50, available: true },
    { id: 'rm5', name: 'Amphithéâtre - Capacité 50', capacity: 50, available: true },
];

const EQUIPMENT = [
    { id: 'eq1', name: 'Simulateur Incendie', available: true },
    { id: 'eq2', name: 'Simulateur Conduite', available: false },
    { id: 'eq3', name: 'Kit Hauteur', available: true },
];

// User role simulation (DataClerk = 10$/month for reservations)
type UserRole = 'ADMIN' | 'SUPERVISOR' | 'DATA_CLERK' | 'TRAINER';

// Types for live data
interface LiveSession {
    id: string;
    date: Date;
    startTime: string;
    endTime: string;
    location: string;
    maxParticipants: number;
    status: string;
    module: { id: string; code: string; title: string; category: string; durationHours: number; };
    trainer: { id: string; firstName: string; lastName: string; };
}

interface LiveTrainer {
    id: string;
    firstName: string;
    lastName: string;
    status: string;
    qualifications: any[];
    _count?: { sessions: number };
}

interface LiveModule {
    id: string;
    code: string;
    title: string;
    category: string;
    durationHours: number;
}

export default function PlanningPage() {
    const [language, setLanguage] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');
    const [activeTab, setActiveTab] = useState<'calendar' | 'routines' | 'pending' | 'conflicts'>('calendar');
    const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1)); // January 2026
    const [selectedRoutine, setSelectedRoutine] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [conflictAlert, setConflictAlert] = useState<any>(null);
    const [userRole, setUserRole] = useState<UserRole>('DATA_CLERK');

    // ═══ LIVE DATA FROM RESOURCES ═══
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [trainers, setTrainers] = useState<LiveTrainer[]>([]);
    const [modules, setModules] = useState<LiveModule[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load live data from Resources
    useEffect(() => {
        async function loadLiveData() {
            setIsLoading(true);
            try {
                const [sessionsData, trainersData, modulesData] = await Promise.all([
                    getTrainingSessions(),
                    getTrainersWithQualifications(),
                    getTrainingModules()
                ]);
                setSessions(sessionsData as LiveSession[]);
                setTrainers(trainersData as LiveTrainer[]);
                setModules(modulesData as LiveModule[]);
            } catch (error) {
                console.error('Error loading planning data:', error);
            } finally {
                setIsLoading(false);
            }
        }
        loadLiveData();
    }, []);

    // Side Panel for session passenger management
    const [selectedSession, setSelectedSession] = useState<LiveSession | null>(null);
    const [sidePanelOpen, setSidePanelOpen] = useState(false);
    const [passengerInput, setPassengerInput] = useState('');
    const [sessionPassengers, setSessionPassengers] = useState<{ matricule: string; name: string; }[]>([]);
    const [searchingAgent, setSearchingAgent] = useState(false);

    // Quick add modal for touch (+) button
    const [quickAddDate, setQuickAddDate] = useState<string | null>(null);
    const [quickAddForm, setQuickAddForm] = useState({ category: '', trainer: '', course: '', time: '08:00', room: '' });

    // Dynamic categories from modules
    const categories = useMemo(() => {
        const cats = [...new Set(modules.map(m => m.category))];
        return cats.sort();
    }, [modules]);

    // Filtered modules based on selected category
    const filteredModules = useMemo(() => {
        if (!quickAddForm.category) return modules;
        return modules.filter(m => m.category === quickAddForm.category);
    }, [modules, quickAddForm.category]);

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

    // Trainer capacity gauges (from live data)
    const trainerCapacity = useMemo(() => {
        return trainers.map(trainer => {
            const trainerName = `${trainer.firstName} ${trainer.lastName}`;
            const sessionsCount = sessions.filter(s =>
                s.trainer && `${s.trainer.firstName} ${s.trainer.lastName}` === trainerName
            ).length;
            const maxSessions = 8;
            return {
                id: trainer.id,
                name: trainerName,
                available: trainer.status === 'ACTIVE',
                sessionsCount,
                capacity: Math.min(100, (sessionsCount / maxSessions) * 100)
            };
        });
    }, [trainers, sessions]);

    // Qualified trainers for selected module (must be after trainerCapacity)
    const qualifiedTrainers = useMemo(() => {
        if (!quickAddForm.course) return trainerCapacity;
        // Find trainers qualified for this module
        const selectedModule = modules.find(m => m.id === quickAddForm.course);
        if (!selectedModule) return trainerCapacity;

        // Filter trainers who have qualification for this module's category
        return trainerCapacity.filter(t => {
            const trainer = trainers.find(tr => tr.id === t.id);
            if (!trainer?.qualifications) return true;
            // Check if trainer has qualification for this specific module or category
            const hasQualification = trainer.qualifications.some(
                q => q.moduleId === quickAddForm.course
            );
            return hasQualification || trainer.qualifications.length === 0;
        });
    }, [quickAddForm.course, trainerCapacity, trainers, modules]);

    // Get sessions for a specific day (from live data)
    const getSessionsForDay = (day: number) => {
        const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        return sessions.filter(s => {
            const sessionDate = new Date(s.date);
            return sessionDate.getDate() === day &&
                sessionDate.getMonth() === currentDate.getMonth() &&
                sessionDate.getFullYear() === currentDate.getFullYear();
        });
    };

    // Get level color based on module category
    const getCategoryLevel = (category: string) => {
        if (category === 'HSE' || category === 'ONBOARDING') return 'red';
        if (category === 'VME') return 'yellow';
        return 'blue';
    };

    // One-Click Routine handler (adapted for live modules)
    const executeOneClickRoutine = (moduleId: string) => {
        const module = modules.find(m => m.id === moduleId);
        if (!module) return;

        // Find available trainer for this module
        const availableTrainer = trainers.find(t => t.status === 'ACTIVE');

        if (!availableTrainer) {
            setConflictAlert({
                id: 'new',
                type: 'trainer',
                resource: 'Aucun formateur disponible',
                date: new Date().toISOString().split('T')[0],
                time: '08:00',
                sessions: [module.title],
                suggestion: 'Vérifiez la disponibilité des formateurs dans Resources'
            });
            return;
        }

        alert(`✅ Session "${module.title}" créée!\n\n• Code: ${module.code}\n• Formateur: ${availableTrainer.firstName} ${availableTrainer.lastName}\n• Durée: ${module.durationHours}h`);
    };

    // Detect conflicts (same trainer, same time, same day)
    const conflicts = useMemo(() => {
        const conflictList: any[] = [];
        const sessionsByDate = sessions.reduce((acc, s) => {
            const dateKey = new Date(s.date).toISOString().split('T')[0];
            if (!acc[dateKey]) acc[dateKey] = [];
            acc[dateKey].push(s);
            return acc;
        }, {} as Record<string, LiveSession[]>);

        Object.entries(sessionsByDate).forEach(([date, daySessions]) => {
            // Check for trainer conflicts
            const trainerMap = new Map<string, LiveSession[]>();
            daySessions.forEach(s => {
                if (!s.trainer) return;
                const key = `${s.trainer.id}-${s.startTime}`;
                if (!trainerMap.has(key)) trainerMap.set(key, []);
                trainerMap.get(key)!.push(s);
            });
            trainerMap.forEach((sessions, key) => {
                if (sessions.length > 1) {
                    const trainer = sessions[0].trainer;
                    conflictList.push({
                        id: `conflict-${key}`,
                        type: 'trainer',
                        resource: `${trainer.firstName} ${trainer.lastName}`,
                        date,
                        time: sessions[0].startTime,
                        sessions: sessions.map(s => s.module.title),
                        suggestion: 'Réassigner un des cours à un autre formateur'
                    });
                }
            });
        });
        return conflictList;
    }, [sessions]);

    // Stats (from live data)
    const stats = useMemo(() => ({
        pending: sessions.filter(s => s.status === 'SCHEDULED').length,
        conflicts: conflicts.length,
        todaySessions: sessions.filter(s => {
            const today = new Date();
            const sDate = new Date(s.date);
            return sDate.toDateString() === today.toDateString();
        }).length
    }), [sessions, conflicts]);

    // Agent lookup for passenger input
    const handleAgentLookup = async () => {
        if (passengerInput.length < 3) return;
        setSearchingAgent(true);
        try {
            const agent = await lookupAgentByMatricule(passengerInput);
            if (agent) {
                setSessionPassengers([...sessionPassengers, {
                    matricule: agent.matricule,
                    name: `${agent.firstName} ${agent.lastName}`
                }]);
                setPassengerInput('');
            } else {
                alert('Agent non trouvé pour ce matricule');
            }
        } catch (error) {
            console.error('Lookup error:', error);
        } finally {
            setSearchingAgent(false);
        }
    };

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

    // Show loading state
    if (isLoading) {
        return (
            <div className={`min-h-screen ${bgClass} p-8 font-sans ${textClass} flex items-center justify-center`}>
                <div className="text-center">
                    <Loader2 size={48} className="animate-spin text-blue-500 mx-auto mb-4" />
                    <p className="font-bold">Chargement des données...</p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Récupération depuis Resources</p>
                </div>
            </div>
        );
    }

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

            {/* TRAINER CAPACITY GAUGES - Compact */}
            <div className={`mb-6 p-4 rounded-3xl border backdrop-blur ${cardClass}`}>
                <div className="flex items-center justify-between mb-3">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                        Capacité Formateurs
                    </p>
                    <p className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        {trainerCapacity.filter(t => t.available).length}/{trainerCapacity.length} disponibles
                    </p>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2">
                    {trainerCapacity.slice(0, 5).map(trainer => (
                        <div key={trainer.id} className={`shrink-0 px-3 py-2 rounded-xl border flex items-center gap-2 ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px] font-black ${trainer.available ? 'bg-emerald-500' : 'bg-red-500'}`}>
                                {trainer.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                                <p className="font-bold text-[11px] truncate max-w-[60px]">{trainer.name.split(' ')[0]}</p>
                                <div className="flex items-center gap-1">
                                    <div className={`w-12 h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                        <div
                                            className={`h-full rounded-full ${trainer.capacity > 80 ? 'bg-red-500' : trainer.capacity > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                            style={{ width: `${trainer.capacity}%` }}
                                        />
                                    </div>
                                    <span className={`text-[9px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{trainer.sessionsCount}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {trainerCapacity.length > 5 && (
                        <div className={`shrink-0 px-4 py-2 rounded-xl border flex items-center justify-center ${theme === 'dark' ? 'bg-slate-800/30 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                            <span className="text-xs font-bold">+{trainerCapacity.length - 5}</span>
                        </div>
                    )}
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
                                    const daySessions = day ? getSessionsForDay(day) : [];
                                    const hasConflict = daySessions.some(s => s.status === 'CANCELLED');
                                    const hasPending = daySessions.some(s => s.status === 'SCHEDULED');
                                    const dateStr = day ? `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';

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
                                                        {daySessions.slice(0, 2).map(session => (
                                                            <div
                                                                key={session.id}
                                                                onClick={() => { setSelectedSession(session); setSidePanelOpen(true); }}
                                                                className={`px-2 py-1 rounded-lg text-[9px] font-bold border cursor-pointer hover:scale-[1.02] transition-all ${getLevelColor(getCategoryLevel(session.module?.category || 'TECHNICAL'))} ${session.status === 'SCHEDULED' ? 'animate-pulse' : ''}`}
                                                            >
                                                                <span>{session.startTime}</span>
                                                                {session.status === 'SCHEDULED' && (
                                                                    <span className="ml-1 text-amber-400">⏳</span>
                                                                )}
                                                            </div>
                                                        ))}
                                                        {daySessions.length > 2 && (
                                                            <p className="text-[9px] text-slate-500">+{daySessions.length - 2} more</p>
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
                                {modules.slice(0, 8).map(module => {
                                    const level = getCategoryLevel(module.category);
                                    return (
                                        <div
                                            key={module.id}
                                            className={`p-5 rounded-3xl border backdrop-blur transition cursor-pointer hover:scale-[1.02] ${theme === 'dark'
                                                ? 'bg-slate-800/50 border-slate-700 hover:border-blue-500/50'
                                                : 'bg-white/80 border-slate-200 hover:border-blue-400'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${getLevelColor(level)}`}>
                                                        {level === 'red' ? '🛑 ' + module.category : level === 'yellow' ? '🟡 ' + module.category : '🔵 ' + module.category}
                                                    </span>
                                                    <p className="font-black mt-2 line-clamp-1">{module.title}</p>
                                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{module.code}</p>
                                                </div>
                                                <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                    {module.durationHours}h
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => executeOneClickRoutine(module.id)}
                                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-black text-white flex items-center justify-center gap-2 transition"
                                            >
                                                <Play size={14} /> One-Click
                                            </button>
                                        </div>
                                    )
                                })}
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
                                {sessions.filter(s => s.status === 'SCHEDULED').slice(0, 10).map(session => {
                                    const level = getCategoryLevel(session.module?.category || 'TECHNICAL');
                                    return (
                                        <div
                                            key={session.id}
                                            className={`p-4 rounded-2xl border animate-pulse ${theme === 'dark' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-black">{session.module?.title || 'Session'}</p>
                                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                        {new Date(session.date).toLocaleDateString('fr-FR')} • {session.startTime} • {session.maxParticipants || 20} places
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded-lg text-[10px] font-black border ${getLevelColor(level)}`}>
                                                    {session.module?.category || 'N/A'}
                                                </span>
                                            </div>
                                            <div className={`text-xs mb-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                <span>👤 {session.trainer ? `${session.trainer.firstName} ${session.trainer.lastName}` : 'Non assigné'}</span> • <span>🏠 {session.location}</span>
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
                                {sessions.filter(s => s.status === 'SCHEDULED').length === 0 && (
                                    <p className={`text-center py-8 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                                        Aucune session en attente
                                    </p>
                                )}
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
                                {conflicts.map(conflict => (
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
                                {conflicts.length === 0 && (
                                    <p className={`text-center py-8 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                                        ✅ Aucun conflit détecté
                                    </p>
                                )}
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
                                    {trainerCapacity.map(trainer => (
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
                            {/* STEP 1: Category Selection */}
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                    <span className="inline-flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center">1</span>
                                        Catégorie
                                    </span>
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setQuickAddForm({ ...quickAddForm, category: cat, course: '', trainer: '' })}
                                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${quickAddForm.category === cat
                                                ? getLevelColor(getCategoryLevel(cat)) + ' ring-2 ring-offset-2 ring-blue-500'
                                                : theme === 'dark' ? 'bg-slate-700 border-slate-600 hover:border-blue-500' : 'bg-slate-100 border-slate-200 hover:border-blue-400'
                                                }`}
                                        >
                                            {cat === 'HSE' ? '🛡️' : cat === 'VME' ? '🚜' : cat === 'ONBOARDING' ? '👋' : cat === 'TECHNICAL' ? '🔧' : '📚'} {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* STEP 2: Module Selection (filtered by category) */}
                            <div className={`space-y-2 transition-all ${!quickAddForm.category ? 'opacity-50 pointer-events-none' : ''}`}>
                                <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                    <span className="inline-flex items-center gap-2">
                                        <span className={`w-5 h-5 rounded-full ${quickAddForm.category ? 'bg-blue-500' : 'bg-slate-400'} text-white text-[10px] flex items-center justify-center`}>2</span>
                                        Formation {quickAddForm.category && `(${filteredModules.length})`}
                                    </span>
                                </label>
                                <select
                                    className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                                    value={quickAddForm.course}
                                    onChange={e => setQuickAddForm({ ...quickAddForm, course: e.target.value, trainer: '' })}
                                    disabled={!quickAddForm.category}
                                >
                                    <option value="">Sélectionner une formation...</option>
                                    {filteredModules.map(m => (
                                        <option key={m.id} value={m.id}>{m.code} - {m.title} ({m.durationHours}h)</option>
                                    ))}
                                </select>
                            </div>

                            {/* STEP 3: Time & Room */}
                            <div className={`grid grid-cols-2 gap-4 transition-all ${!quickAddForm.course ? 'opacity-50 pointer-events-none' : ''}`}>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                        <span className="inline-flex items-center gap-2">
                                            <span className={`w-5 h-5 rounded-full ${quickAddForm.course ? 'bg-blue-500' : 'bg-slate-400'} text-white text-[10px] flex items-center justify-center`}>3</span>
                                            Heure
                                        </span>
                                    </label>
                                    <input
                                        type="time"
                                        className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                                        value={quickAddForm.time}
                                        onChange={e => setQuickAddForm({ ...quickAddForm, time: e.target.value })}
                                        disabled={!quickAddForm.course}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Salle</label>
                                    <select
                                        className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                                        value={quickAddForm.room}
                                        onChange={e => setQuickAddForm({ ...quickAddForm, room: e.target.value })}
                                        disabled={!quickAddForm.course}
                                    >
                                        <option value="">Sélectionner...</option>
                                        {ROOMS.map(r => <option key={r.id} value={r.name} disabled={!r.available}>{r.name} ({r.capacity} places)</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* STEP 4: Trainer (filtered by qualification) */}
                            <div className={`space-y-2 transition-all ${!quickAddForm.course ? 'opacity-50 pointer-events-none' : ''}`}>
                                <label className={`text-[10px] font-black uppercase ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                    <span className="inline-flex items-center gap-2">
                                        <span className={`w-5 h-5 rounded-full ${quickAddForm.course ? 'bg-blue-500' : 'bg-slate-400'} text-white text-[10px] flex items-center justify-center`}>4</span>
                                        Formateur {quickAddForm.course && `(${qualifiedTrainers.length} qualifiés)`}
                                    </span>
                                </label>
                                <select
                                    className={`w-full px-4 py-3 rounded-xl font-bold border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`}
                                    value={quickAddForm.trainer}
                                    onChange={e => setQuickAddForm({ ...quickAddForm, trainer: e.target.value })}
                                    disabled={!quickAddForm.course}
                                >
                                    <option value="">Sélectionner un formateur...</option>
                                    {qualifiedTrainers.map(t => (
                                        <option key={t.id} value={t.name} disabled={!t.available}>
                                            {t.name} ({t.sessionsCount} sessions) {!t.available && '- Indisponible'}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Validation Warning */}
                            {userRole === 'DATA_CLERK' && quickAddForm.course && (
                                <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-amber-50 border border-amber-200'}`}>
                                    <p className="text-[10px] font-black text-amber-500">⏳ Cette réservation sera soumise à validation Superviseur</p>
                                </div>
                            )}
                        </div>
                        <div className={`px-6 py-4 flex gap-3 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'}`}>
                            <button onClick={() => { setQuickAddDate(null); setQuickAddForm({ category: '', trainer: '', course: '', time: '08:00', room: '' }); }} className={`flex-1 py-3 rounded-xl font-black ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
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
                                    <p className={`px-2 py-0.5 rounded text-[10px] font-black inline-block mb-2 ${getLevelColor(getCategoryLevel(selectedSession.module?.category || 'TECHNICAL'))}`}>{selectedSession.module?.category || 'N/A'}</p>
                                    <h3 className="font-black text-lg">{selectedSession.module?.title || 'Session'}</h3>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{new Date(selectedSession.date).toLocaleDateString('fr-FR')} • {selectedSession.startTime}</p>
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
                                <span className="font-black text-lg">{sessionPassengers.length} / {selectedSession.maxParticipants || 20}</span>
                            </div>
                            <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-600' : 'bg-slate-200'}`}>
                                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${(sessionPassengers.length / (selectedSession.maxParticipants || 20)) * 100}%` }} />
                            </div>
                        </div>

                        {/* Add Passenger */}
                        <div className="p-6 flex-1 overflow-y-auto">
                            <p className={`text-[10px] font-black uppercase mb-3 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Ajouter Passager</p>
                            <div className="flex gap-2 mb-4">
                                <input type="text" placeholder="Matricule (ex: DM-0001)..." className={`flex-1 px-4 py-3 rounded-xl font-mono border ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-900'}`} value={passengerInput} onChange={e => setPassengerInput(e.target.value.toUpperCase())} />
                                <button
                                    onClick={handleAgentLookup}
                                    disabled={searchingAgent || passengerInput.length < 3}
                                    className={`px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2`}
                                >
                                    {searchingAgent ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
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
                            {selectedSession.status === 'SCHEDULED' && userRole !== 'DATA_CLERK' && (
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
                                <Users size={16} /> Confirmer ({sessionPassengers.length} passagers)
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
