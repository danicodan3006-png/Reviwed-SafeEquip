"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    Settings, Shield, Users, Clock, AlertTriangle, CheckCircle2,
    Save, RefreshCw, Building2, Lock, Plane, Bell, Zap,
    Target, DollarSign, ToggleLeft, ToggleRight, Sun, Moon,
    FileCheck, BookOpen, AlertCircle, Calendar, Timer,
    Link as LinkIcon, BadgeCheck, Activity
} from 'lucide-react';
import Link from 'next/link';

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Policy Engine',
        subtitle: 'Moteur d\'Automatisation Central',
        rules: 'Règles',
        linking: 'Liaison Formation-Permis',
        validity: 'Recyclage',
        triggers: 'Triggers',
        notifications: 'Notifications',
        save: 'Sauvegarder',
        course: 'Cours',
        badge: 'Badge',
        duration: 'Validité (mois)',
        thScore: 'Score TH Min (%)',
        prScore: 'Score PR Min (%)',
        autoActivate: 'Activation Auto',
        enabled: 'Activé',
        disabled: 'Désactivé',
        daysAlert: 'Alerte (jours avant)',
        supervisor: 'Superviseur',
        critical: 'Permis Critiques',
        allCourses: 'Tous les Cours',
        expiringAgents: 'Agents Expirants',
        syncActive: 'Synchro Active',
    },
    EN: {
        title: 'Policy Engine',
        subtitle: 'Central Automation Engine',
        rules: 'Rules',
        linking: 'Course-Badge Link',
        validity: 'Recertification',
        triggers: 'Triggers',
        notifications: 'Notifications',
        save: 'Save',
        course: 'Course',
        badge: 'Badge',
        duration: 'Validity (months)',
        thScore: 'Min TH Score (%)',
        prScore: 'Min PR Score (%)',
        autoActivate: 'Auto Activate',
        enabled: 'Enabled',
        disabled: 'Disabled',
        daysAlert: 'Alert (days before)',
        supervisor: 'Supervisor',
        critical: 'Critical Permits',
        allCourses: 'All Courses',
        expiringAgents: 'Expiring Agents',
        syncActive: 'Sync Active',
    },
    CN: {
        title: '策略引擎',
        subtitle: '中央自动化引擎',
        rules: '规则',
        linking: '课程-徽章链接',
        validity: '再认证',
        triggers: '触发器',
        notifications: '通知',
        save: '保存',
        course: '课程',
        badge: '徽章',
        duration: '有效期（月）',
        thScore: '最低TH分数 (%)',
        prScore: '最低PR分数 (%)',
        autoActivate: '自动激活',
        enabled: '启用',
        disabled: '禁用',
        daysAlert: '提醒（提前天数）',
        supervisor: '主管',
        critical: '关键许可证',
        allCourses: '所有课程',
        expiringAgents: '即将到期的代理',
        syncActive: '同步激活',
    }
};

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════
type TabId = 'LINKING' | 'VALIDITY' | 'TRIGGERS' | 'NOTIFICATIONS';

interface CourseConfig {
    courseId: string;
    badgeType: string;
    validityMonths: number;
    thScoreMin: number;
    prScoreMin: number;
    autoActivate: boolean;
    alertDays: number;
    isCritical: boolean;
}

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA (from Master Data)
// ═══════════════════════════════════════════════════════════════════════
const COURSE_CATALOG = [
    { id: 'c1', code: 'HSE-IND', title: 'General Induction', category: 'HSE', duration: 4, icon: '🛡️' },
    { id: 'c2', code: 'HSE-PS', title: 'Premiers Secours', category: 'HSE', duration: 8, icon: '🩹' },
    { id: 'c3', code: 'HSE-FEU', title: 'Lutte Incendie', category: 'HSE', duration: 4, icon: '🔥' },
    { id: 'c4', code: 'HR-HAU', title: 'Travail en Hauteur', category: 'HIGH_RISK', duration: 8, icon: '🏗️' },
    { id: 'c5', code: 'HR-CSE', title: 'Espaces Confinés', category: 'HIGH_RISK', duration: 8, icon: '🚧' },
    { id: 'c6', code: 'HR-LEV', title: 'Rigging & Levage', category: 'HIGH_RISK', duration: 16, icon: '🏗️' },
    { id: 'c7', code: 'ELEC-B0', title: 'Habilitation B0', category: 'ELECTRICAL', duration: 4, icon: '⚡' },
    { id: 'c8', code: 'ELEC-B1', title: 'Habilitation B1', category: 'ELECTRICAL', duration: 16, icon: '⚡' },
    { id: 'c9', code: 'EQ-VL', title: 'Véhicule Léger', category: 'EQUIPMENT', duration: 4, icon: '🚗' },
    { id: 'c10', code: 'EQ-CHAR', title: 'Chariot Élévateur', category: 'EQUIPMENT', duration: 8, icon: '🏗️' },
    { id: 'c11', code: 'EQ-GRUE', title: 'Grue Mobile', category: 'EQUIPMENT', duration: 24, icon: '🏗️' },
    { id: 'c12', code: 'PROC-FAM', title: 'FAM Operations', category: 'PROCESS', duration: 16, icon: '⚙️' },
];

const BADGE_TYPES = [
    { id: 'none', label: 'Aucun Badge', icon: '—' },
    { id: 'lv', label: 'LV License', icon: '🚗' },
    { id: 'forklift', label: 'Chariot Élévateur', icon: '🏗️' },
    { id: 'crane', label: 'Grue Mobile', icon: '🏗️' },
    { id: 'electrical', label: 'Habilitation Électrique', icon: '⚡' },
    { id: 'height', label: 'Travail en Hauteur', icon: '🪜' },
    { id: 'confined', label: 'Espaces Confinés', icon: '🚧' },
    { id: 'rigging', label: 'Rigging & Levage', icon: '🔗' },
    { id: 'hse', label: 'HSE Induction', icon: '🛡️' },
    { id: 'first_aid', label: 'Premiers Secours', icon: '🩹' },
    { id: 'fire', label: 'Lutte Incendie', icon: '🔥' },
];

const SUPERVISORS = [
    { id: 's1', name: 'J. Kabongo', role: 'Process Supervisor', department: 'Process' },
    { id: 's2', name: 'P. Lunda', role: 'Maintenance Supervisor', department: 'Maintenance' },
    { id: 's3', name: 'M. Tshibangu', role: 'HSE Manager', department: 'HSE' },
];

// Mock expiring agents for dashboard
const EXPIRING_AGENTS = [
    { id: '1', name: 'Dan Kabeya', course: 'HSE-IND', daysLeft: 15, supervisor: 'J. Kabongo' },
    { id: '2', name: 'Sarah Mbiya', course: 'EQ-CHAR', daysLeft: 22, supervisor: 'P. Lunda' },
    { id: '3', name: 'Pierre Lunda', course: 'ELEC-B1', daysLeft: 28, supervisor: 'M. Tshibangu' },
];

// Default course configurations
const getDefaultCourseConfigs = (): CourseConfig[] => {
    return COURSE_CATALOG.map(course => ({
        courseId: course.id,
        badgeType: course.category === 'EQUIPMENT' ? 'forklift' :
            course.category === 'ELECTRICAL' ? 'electrical' :
                course.category === 'HIGH_RISK' ? 'height' :
                    course.category === 'HSE' ? 'hse' : 'none',
        validityMonths: course.category === 'HSE' ? 12 :
            course.category === 'HIGH_RISK' ? 24 :
                course.category === 'EQUIPMENT' ? 12 : 36,
        thScoreMin: 70,
        prScoreMin: 80,
        autoActivate: true,
        alertDays: 30,
        isCritical: course.category === 'HIGH_RISK' || course.category === 'ELECTRICAL',
    }));
};

// ═══════════════════════════════════════════════════════════════════════
// TOGGLE COMPONENT
// ═══════════════════════════════════════════════════════════════════════
const Toggle = ({ enabled, onChange, theme }: { enabled: boolean; onChange: (v: boolean) => void; theme: 'dark' | 'light' }) => (
    <button
        onClick={() => onChange(!enabled)}
        className={`relative w-12 h-6 rounded-full transition-all ${enabled ? 'bg-emerald-500' : theme === 'dark' ? 'bg-slate-600' : 'bg-slate-300'
            }`}
    >
        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${enabled ? 'left-7' : 'left-1'
            }`} />
    </button>
);

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function PolicyEnginePage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [activeTab, setActiveTab] = useState<TabId>('LINKING');
    const [courseConfigs, setCourseConfigs] = useState<CourseConfig[]>([]);
    const [hasChanges, setHasChanges] = useState(false);
    const [globalAutoActivate, setGlobalAutoActivate] = useState(true);
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);

    // Load settings
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedLang = localStorage.getItem('safeequip_language') as any;
            const savedTheme = localStorage.getItem('safeequip_theme') as any;
            const savedConfigs = localStorage.getItem('safeequip_policy_configs');

            if (savedLang) setLang(savedLang);
            if (savedTheme) setTheme(savedTheme);
            if (savedConfigs) {
                setCourseConfigs(JSON.parse(savedConfigs));
            } else {
                setCourseConfigs(getDefaultCourseConfigs());
            }
        }
    }, []);

    const t = TRANSLATIONS[lang];

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50';
    const card = theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-800';
    const muted = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';

    // Update a course config
    const updateConfig = (courseId: string, field: keyof CourseConfig, value: any) => {
        setCourseConfigs(prev => prev.map(c =>
            c.courseId === courseId ? { ...c, [field]: value } : c
        ));
        setHasChanges(true);
    };

    // Save configurations
    const saveConfigs = () => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('safeequip_policy_configs', JSON.stringify(courseConfigs));
            setHasChanges(false);
        }
    };

    // Stats
    const stats = useMemo(() => ({
        totalRules: courseConfigs.length,
        activeRules: courseConfigs.filter(c => c.autoActivate).length,
        criticalRules: courseConfigs.filter(c => c.isCritical).length,
        avgValidity: Math.round(courseConfigs.reduce((a, c) => a + c.validityMonths, 0) / courseConfigs.length),
    }), [courseConfigs]);

    // Tab config
    const TABS: { id: TabId; label: string; icon: any }[] = [
        { id: 'LINKING', label: t.linking, icon: LinkIcon },
        { id: 'VALIDITY', label: t.validity, icon: Timer },
        { id: 'TRIGGERS', label: t.triggers, icon: Zap },
        { id: 'NOTIFICATIONS', label: t.notifications, icon: Bell },
    ];

    return (
        <div className={`min-h-screen ${bg} font-sans transition-colors duration-300`}>
            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-40 px-8 py-4 border-b backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'
                }`}>
                <div className="flex justify-between items-center max-w-[1600px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-rose-500 to-orange-600 text-white rounded-2xl shadow-lg">
                            <Settings size={24} />
                        </div>
                        <div>
                            <h1 className={`text-xl font-black ${text}`}>{t.title}</h1>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${muted}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Sync Indicator */}
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${theme === 'dark' ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-emerald-50 border border-emerald-200'
                            }`}>
                            <Activity size={14} className="text-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black text-emerald-500">{t.syncActive}</span>
                        </div>

                        {/* Language Selector */}
                        <div className={`flex items-center gap-1 p-1 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            {(['FR', 'EN', 'CN'] as const).map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setLang(l)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${lang === l
                                            ? 'bg-orange-500 text-white shadow-lg'
                                            : theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    {l === 'FR' ? '🇫🇷' : l === 'EN' ? '🇬🇧' : '🇨🇳'}
                                </button>
                            ))}
                        </div>

                        {/* Theme Toggle */}
                        <button
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className={`p-2.5 rounded-xl transition-all ${theme === 'dark'
                                    ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>

                        {/* Save Button */}
                        {hasChanges && (
                            <button
                                onClick={saveConfigs}
                                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg hover:bg-emerald-500 transition"
                            >
                                <Save size={14} /> {t.save}
                            </button>
                        )}

                        <Link href="/strategic-matrix" className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}>
                            <Plane size={14} /> Plan de Vol
                        </Link>
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-2 mt-4 max-w-[1600px] mx-auto">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition ${activeTab === tab.id
                                    ? 'bg-orange-500 text-white shadow-lg'
                                    : theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                        >
                            <tab.icon size={16} /> {tab.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="p-8 max-w-[1600px] mx-auto space-y-6">
                {/* KPI Bar */}
                <div className="grid grid-cols-4 gap-4">
                    <div className={`rounded-2xl border p-4 ${card}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                                <BookOpen size={18} className="text-orange-400" />
                            </div>
                            <div>
                                <p className={`text-2xl font-black ${text}`}>{stats.totalRules}</p>
                                <p className={`text-[10px] uppercase font-bold ${muted}`}>{t.allCourses}</p>
                            </div>
                        </div>
                    </div>
                    <div className={`rounded-2xl border p-4 ${card}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                <CheckCircle2 size={18} className="text-emerald-400" />
                            </div>
                            <div>
                                <p className={`text-2xl font-black text-emerald-400`}>{stats.activeRules}</p>
                                <p className={`text-[10px] uppercase font-bold ${muted}`}>{t.autoActivate}</p>
                            </div>
                        </div>
                    </div>
                    <div className={`rounded-2xl border p-4 ${card}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                                <AlertCircle size={18} className="text-red-400" />
                            </div>
                            <div>
                                <p className={`text-2xl font-black text-red-400`}>{stats.criticalRules}</p>
                                <p className={`text-[10px] uppercase font-bold ${muted}`}>{t.critical}</p>
                            </div>
                        </div>
                    </div>
                    <div className={`rounded-2xl border p-4 ${card}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                <Calendar size={18} className="text-blue-400" />
                            </div>
                            <div>
                                <p className={`text-2xl font-black text-blue-400`}>{stats.avgValidity}</p>
                                <p className={`text-[10px] uppercase font-bold ${muted}`}>Mois Moyen</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ═══ TAB: COURSE-BADGE LINKING ═══ */}
                {activeTab === 'LINKING' && (
                    <div className={`rounded-3xl border overflow-hidden ${card}`}>
                        <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                <LinkIcon size={20} className="text-orange-400" />
                                {t.linking}
                            </h3>
                            <p className={`text-xs ${muted}`}>Définir quel cours valide quel type de badge</p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                    <tr className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>
                                        <th className="px-6 py-4 text-left">{t.course}</th>
                                        <th className="px-6 py-4 text-left">Catégorie</th>
                                        <th className="px-6 py-4 text-left">{t.badge}</th>
                                        <th className="px-6 py-4 text-center">{t.isCritical || 'Critical'}</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                    {COURSE_CATALOG.map((course) => {
                                        const config = courseConfigs.find(c => c.courseId === course.id);
                                        return (
                                            <tr key={course.id} className={`transition ${theme === 'dark' ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50'}`}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xl">{course.icon}</span>
                                                        <div>
                                                            <p className={`font-black ${text}`}>{course.code}</p>
                                                            <p className={`text-xs ${muted}`}>{course.title}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black ${course.category === 'HIGH_RISK' ? 'bg-red-500/20 text-red-400' :
                                                            course.category === 'ELECTRICAL' ? 'bg-yellow-500/20 text-yellow-400' :
                                                                course.category === 'HSE' ? 'bg-green-500/20 text-green-400' :
                                                                    'bg-blue-500/20 text-blue-400'
                                                        }`}>
                                                        {course.category}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={config?.badgeType || 'none'}
                                                        onChange={(e) => updateConfig(course.id, 'badgeType', e.target.value)}
                                                        className={`px-4 py-2 rounded-xl border font-bold text-sm ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                                                            }`}
                                                    >
                                                        {BADGE_TYPES.map(b => (
                                                            <option key={b.id} value={b.id}>{b.icon} {b.label}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <Toggle
                                                        enabled={config?.isCritical || false}
                                                        onChange={(v) => updateConfig(course.id, 'isCritical', v)}
                                                        theme={theme}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: VALIDITY / RECERTIFICATION ═══ */}
                {activeTab === 'VALIDITY' && (
                    <div className={`rounded-3xl border overflow-hidden ${card}`}>
                        <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                <Timer size={20} className="text-orange-400" />
                                {t.validity}
                            </h3>
                            <p className={`text-xs ${muted}`}>Configurer la durée de validité par formation</p>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {COURSE_CATALOG.map((course) => {
                                const config = courseConfigs.find(c => c.courseId === course.id);
                                return (
                                    <div key={course.id} className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-slate-800/30 border-slate-700' : 'bg-slate-50 border-slate-200'
                                        }`}>
                                        <div className="flex items-center gap-3 mb-4">
                                            <span className="text-2xl">{course.icon}</span>
                                            <div>
                                                <p className={`font-black ${text}`}>{course.code}</p>
                                                <p className={`text-[10px] ${muted}`}>{course.title}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="number"
                                                min="1"
                                                max="60"
                                                value={config?.validityMonths || 12}
                                                onChange={(e) => updateConfig(course.id, 'validityMonths', parseInt(e.target.value) || 12)}
                                                className={`w-20 px-3 py-2 rounded-xl border text-center font-black ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                                                    }`}
                                            />
                                            <span className={`text-sm font-bold ${muted}`}>mois</span>
                                            {config?.isCritical && (
                                                <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-lg text-[9px] font-black">CRITIQUE</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ═══ TAB: TRIGGERS ═══ */}
                {activeTab === 'TRIGGERS' && (
                    <div className="space-y-6">
                        {/* Global Toggle */}
                        <div className={`rounded-2xl border p-6 ${card}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                        <Zap size={24} className="text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className={`font-black text-lg ${text}`}>{t.autoActivate} Globale</p>
                                        <p className={`text-xs ${muted}`}>Activer automatiquement les permis après validation des scores</p>
                                    </div>
                                </div>
                                <Toggle enabled={globalAutoActivate} onChange={setGlobalAutoActivate} theme={theme} />
                            </div>
                        </div>

                        {/* Score Configuration */}
                        <div className={`rounded-3xl border overflow-hidden ${card}`}>
                            <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                    <Target size={20} className="text-orange-400" />
                                    Seuils de Certification
                                </h3>
                                <p className={`text-xs ${muted}`}>Scores minimum pour valider automatiquement un permis</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                        <tr className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>
                                            <th className="px-6 py-4 text-left">{t.course}</th>
                                            <th className="px-6 py-4 text-center">{t.thScore}</th>
                                            <th className="px-6 py-4 text-center">{t.prScore}</th>
                                            <th className="px-6 py-4 text-center">{t.autoActivate}</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                        {COURSE_CATALOG.map((course) => {
                                            const config = courseConfigs.find(c => c.courseId === course.id);
                                            return (
                                                <tr key={course.id} className={`transition ${theme === 'dark' ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50'}`}>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xl">{course.icon}</span>
                                                            <p className={`font-black ${text}`}>{course.code}</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            value={config?.thScoreMin || 70}
                                                            onChange={(e) => updateConfig(course.id, 'thScoreMin', parseInt(e.target.value) || 0)}
                                                            className={`w-16 px-2 py-2 rounded-xl border text-center font-black ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                                                                }`}
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="100"
                                                            value={config?.prScoreMin || 80}
                                                            onChange={(e) => updateConfig(course.id, 'prScoreMin', parseInt(e.target.value) || 0)}
                                                            className={`w-16 px-2 py-2 rounded-xl border text-center font-black ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                                                                }`}
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Toggle
                                                            enabled={config?.autoActivate || false}
                                                            onChange={(v) => updateConfig(course.id, 'autoActivate', v)}
                                                            theme={theme}
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: NOTIFICATIONS ═══ */}
                {activeTab === 'NOTIFICATIONS' && (
                    <div className="grid grid-cols-3 gap-6">
                        {/* Configuration Panel */}
                        <div className="col-span-2 space-y-6">
                            {/* Global Toggle */}
                            <div className={`rounded-2xl border p-6 ${card}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                            <Bell size={24} className="text-blue-400" />
                                        </div>
                                        <div>
                                            <p className={`font-black text-lg ${text}`}>Notifications de Fin de Vol</p>
                                            <p className={`text-xs ${muted}`}>Alertes automatiques avant expiration des permis</p>
                                        </div>
                                    </div>
                                    <Toggle enabled={notificationsEnabled} onChange={setNotificationsEnabled} theme={theme} />
                                </div>
                            </div>

                            {/* Alert Days Configuration */}
                            <div className={`rounded-3xl border overflow-hidden ${card}`}>
                                <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                    <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                        <Clock size={20} className="text-orange-400" />
                                        {t.daysAlert}
                                    </h3>
                                </div>
                                <div className="p-6 grid grid-cols-2 gap-4">
                                    {COURSE_CATALOG.filter(c => courseConfigs.find(cfg => cfg.courseId === c.id)?.isCritical).map((course) => {
                                        const config = courseConfigs.find(c => c.courseId === course.id);
                                        return (
                                            <div key={course.id} className={`flex items-center justify-between p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-800/30' : 'bg-slate-50'
                                                }`}>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xl">{course.icon}</span>
                                                    <p className={`font-black ${text}`}>{course.code}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="number"
                                                        min="7"
                                                        max="90"
                                                        value={config?.alertDays || 30}
                                                        onChange={(e) => updateConfig(course.id, 'alertDays', parseInt(e.target.value) || 30)}
                                                        className={`w-16 px-2 py-2 rounded-xl border text-center font-black ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'
                                                            }`}
                                                    />
                                                    <span className={`text-xs ${muted}`}>jours</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Expiring Agents Preview */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 mb-6 ${text}`}>
                                <AlertTriangle size={20} className="text-amber-400" />
                                {t.expiringAgents}
                            </h3>
                            <div className="space-y-3">
                                {EXPIRING_AGENTS.map(agent => (
                                    <div key={agent.id} className={`p-4 rounded-xl border ${agent.daysLeft < 20
                                            ? 'bg-red-500/10 border-red-500/30'
                                            : 'bg-amber-500/10 border-amber-500/30'
                                        }`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <p className={`font-black ${text}`}>{agent.name}</p>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${agent.daysLeft < 20 ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                                                }`}>
                                                {agent.daysLeft}j
                                            </span>
                                        </div>
                                        <p className={`text-xs ${muted}`}>{agent.course}</p>
                                        <p className={`text-[10px] ${muted}`}>→ {agent.supervisor}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
