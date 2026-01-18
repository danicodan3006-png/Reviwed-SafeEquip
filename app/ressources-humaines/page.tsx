"use client";

import React, { useState, useMemo, useEffect, useRef, useTransition } from 'react';
import {
    Database, Building2, Users, BookOpen, GraduationCap, Settings2, Plane,
    Plus, Search, Edit, Trash2, CheckCircle, X, Shield, Sun, Moon,
    Briefcase, Clock, DollarSign, TrendingUp, AlertCircle, ChevronDown,
    ChevronRight, Grip, Activity, Link2, RefreshCw, Zap, PieChart, Save, Loader2
} from 'lucide-react';
import { getCompanies, getAgents, getTrainers, getTrainingModules, getHRStats, createAgent, deleteAgent } from '@/lib/actions/hr';
import { useTenant } from '@/lib/TenantProvider';

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Ressources Humaines',
        subtitle: 'Centre de Contrôle RH Unifié',
        tabs: { org: 'Organisation', orgchart: 'Organigramme', people: 'Capital Humain', catalog: 'Catalogue', resources: 'Ressources', policy: 'Policy Engine', flight: 'Plan de Vol', admin: 'Admin & Accès', library: 'Librairie', archive: 'Archives' },
        totalBudget: 'Budget Formation Global',
        entities: 'Entités',
        employees: 'Effectifs',
        modules: 'Modules',
        trainers: 'Formateurs',
        internal: 'Interne',
        contractor: 'Contractant',
        addNew: 'Ajouter',
        save: 'Enregistrer',
        cancel: 'Annuler',
        search: 'Rechercher...',
        syncStatus: 'Sync: Live',
        lastSync: 'Dernière sync',
        orgChart: 'Organigramme',
        deptBudget: 'Budget Dépt.',
        linkContractor: 'Lier Contractant',
        dragHint: 'Glisser pour réorganiser'
    },
    EN: {
        title: 'Human Resources',
        subtitle: 'Unified HR Control Center',
        tabs: { org: 'Organisation', orgchart: 'Org Chart', people: 'Human Capital', catalog: 'Catalog', resources: 'Resources', policy: 'Policy Engine', flight: 'Flight Plan', admin: 'Admin & Access', library: 'Library', archive: 'Archives' },
        totalBudget: 'Global Training Budget',
        entities: 'Entities',
        employees: 'Workforce',
        modules: 'Modules',
        trainers: 'Trainers',
        internal: 'Internal',
        contractor: 'Contractor',
        addNew: 'Add New',
        save: 'Save',
        cancel: 'Cancel',
        search: 'Search...',
        syncStatus: 'Sync: Live',
        lastSync: 'Last sync',
        orgChart: 'Org Chart',
        deptBudget: 'Dept Budget',
        linkContractor: 'Link Contractor',
        dragHint: 'Drag to reorganize'
    },
    CN: {
        title: '人力资源',
        subtitle: '统一人力资源中心',
        tabs: { org: '组织', orgchart: '组织结构图', people: '人力资本', catalog: '目录', resources: '资源', policy: '策略引擎', flight: '飞行计划', admin: '管理与访问', library: '图书馆', archive: '档案' },
        totalBudget: '全球培训预算',
        entities: '实体',
        employees: '员工',
        modules: '模块',
        trainers: '培训师',
        internal: '内部',
        contractor: '承包商',
        addNew: '添加',
        save: '保存',
        cancel: '取消',
        search: '搜索...',
        syncStatus: '同步: 实时',
        lastSync: '上次同步',
        orgChart: '组织结构图',
        deptBudget: '部门预算',
        linkContractor: '链接承包商',
        dragHint: '拖动以重新组织'
    }
};

// ═══════════════════════════════════════════════════════════════════════
// TYPES & DATA
// ═══════════════════════════════════════════════════════════════════════
type EntityType = 'INTERNAL' | 'CONTRACTOR';
type TabId = 'ORG' | 'ORGCHART' | 'PEOPLE' | 'CATALOG' | 'RESOURCES' | 'POLICY' | 'FLIGHT' | 'ADMIN' | 'LIBRARY' | 'ARCHIVE';

interface Company { id: string; name: string; type: EntityType; email?: string; parentDeptId?: string; budget: number; }
interface Department { id: string; name: string; companyId: string; manager: string; budget: number; }
interface Person { id: string; matricule: string; firstName: string; lastName: string; roleId: string; deptId: string; companyId: string; status: 'ACTIVE' | 'INACTIVE'; }
interface Module { id: string; code: string; title: string; category: string; durationHours: number; validityMonths: number; costPerSession: number; }
interface Trainer { id: string; name: string; type: 'INTERNAL' | 'EXTERNAL'; specialty: string; }

// Data is now loaded from database via Server Actions
const INITIAL_DEPTS: Department[] = [
    { id: 'd1', name: 'Process Operations', companyId: 'c1', manager: 'J. Kabongo', budget: 80000 },
    { id: 'd2', name: 'Maintenance', companyId: 'c1', manager: 'P. Lunda', budget: 60000 },
    { id: 'd3', name: 'HSE', companyId: 'c1', manager: 'M. Tshibangu', budget: 40000 },
    { id: 'd4', name: 'Engineering', companyId: 'c1', manager: 'D. Mukendi', budget: 20000 },
];

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
    // Synchronized with Skills Matrix categories
    ONBOARDING: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
    HSE: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    VME: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
    TECHNICAL: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    COMPUTER: { bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
    DEVELOPMENT: { bg: 'bg-pink-500/20', text: 'text-pink-400' },
    // Legacy categories (backwards compatibility)
    HIGH_RISK: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
    PROCESS: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    EQUIP: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
};

const TAB_CONFIG: { id: TabId; icon: any }[] = [
    { id: 'ORG', icon: Building2 },
    { id: 'ORGCHART', icon: Grip },
    { id: 'PEOPLE', icon: Users },
    { id: 'CATALOG', icon: BookOpen },
    { id: 'RESOURCES', icon: GraduationCap },
    { id: 'POLICY', icon: Settings2 },
    { id: 'FLIGHT', icon: Plane },
    { id: 'ADMIN', icon: Shield },
    { id: 'LIBRARY', icon: BookOpen },
    { id: 'ARCHIVE', icon: Database },
];

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function MasterDataPage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [activeTab, setActiveTab] = useState<TabId>('ORG');
    const [searchTerm, setSearchTerm] = useState('');
    const [lastSync, setLastSync] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();

    // Data states - loaded from database
    const [companies, setCompanies] = useState<any[]>([]);
    const [departments, setDepartments] = useState(INITIAL_DEPTS);
    const [people, setPeople] = useState<any[]>([]);
    const [modules, setModules] = useState<any[]>([]);
    const [trainers, setTrainers] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<string | null>(null);
    const [currentItem, setCurrentItem] = useState<any>(null);

    // Tenant context for multi-tenant filtering
    const { currentTenant } = useTenant();

    // Load data from database - filtered by current tenant
    useEffect(() => {
        async function loadData() {
            try {
                const companyId = currentTenant?.id;
                const [companiesData, agentsData, trainersData, modulesData, statsData] = await Promise.all([
                    getCompanies(),
                    getAgents(companyId),
                    getTrainers(companyId),
                    getTrainingModules(),
                    getHRStats(companyId),
                ]);
                setCompanies(companiesData.map((c: any) => ({ ...c, budget: 50000, type: c.type })));
                setPeople(agentsData.map((a: any) => ({ ...a, deptId: 'd1', roleId: 'r1', status: a.status })));
                setTrainers(trainersData.map((t: any) => ({ ...t, name: `${t.firstName} ${t.lastName}`, type: t.type === 'INTERNE' ? 'INTERNAL' : 'EXTERNAL', specialty: t.specializations?.join(', ') || t.certification })));
                setModules(modulesData.map((m: any) => ({ ...m, costPerSession: m.costPerSession || 100 })));
                setStats(statsData);
                console.log('📊 HR Data loaded:', { tenant: currentTenant?.name, agents: agentsData.length, companies: companiesData.length });
            } catch (error) {
                console.error('Error loading HR data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [currentTenant?.id]);

    // Load settings
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedLang = localStorage.getItem('safeequip_language') as any;
            const savedTheme = localStorage.getItem('safeequip_theme') as any;
            if (savedLang) setLang(savedLang);
            if (savedTheme) setTheme(savedTheme);
        }
    }, []);

    const t = TRANSLATIONS[lang];

    // Calculations
    const totalBudget = useMemo(() => {
        return companies.reduce((sum, c) => sum + c.budget, 0) + departments.reduce((sum, d) => sum + d.budget, 0);
    }, [companies, departments]);

    const openModal = (type: string, item?: any) => {
        setEditingType(type);
        setCurrentItem(item || {});
        setIsModalOpen(true);
    };

    const handleSave = (data: any) => {
        const update = (list: any[], setList: Function) => {
            if (data.id && list.find((i: any) => i.id === data.id)) {
                setList(list.map((i: any) => i.id === data.id ? data : i));
            } else {
                setList([...list, { ...data, id: `new-${Date.now()}` }]);
            }
        };
        if (editingType === 'COMPANY') update(companies, setCompanies);
        if (editingType === 'DEPT') update(departments, setDepartments);
        if (editingType === 'PERSON') update(people, setPeople);
        if (editingType === 'MODULE') update(modules, setModules);
        if (editingType === 'TRAINER') update(trainers, setTrainers);
        setIsModalOpen(false);
        setLastSync(new Date());
    };

    const handleDelete = (id: string, type: string) => {
        if (!confirm('Suppression irréversible. Continuer ?')) return;
        if (type === 'COMPANY') setCompanies(companies.filter(c => c.id !== id));
        if (type === 'DEPT') setDepartments(departments.filter(d => d.id !== id));
        if (type === 'PERSON') setPeople(people.filter(p => p.id !== id));
        if (type === 'MODULE') setModules(modules.filter(m => m.id !== id));
        if (type === 'TRAINER') setTrainers(trainers.filter(t => t.id !== id));
        setLastSync(new Date());
    };

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100';
    const card = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-900';
    const muted = theme === 'dark' ? 'text-slate-500' : 'text-slate-400';
    const input = theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300';

    return (
        <div className={`min-h-screen ${bg} ${text} font-sans`}>
            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-50 px-4 py-3 border-b ${card} backdrop-blur-sm`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <Database className="text-white" size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tight">{t.title}</h1>
                            <p className={`text-[10px] font-bold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    {/* Sang-Système Sync Indicator */}
                    <div className="flex items-center gap-4">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl ${theme === 'dark' ? 'bg-green-500/10 border border-green-500/30' : 'bg-green-50 border border-green-200'}`}>
                            <Activity size={12} className="text-green-500 animate-pulse" />
                            <span className="text-[10px] font-black text-green-500 uppercase">{t.syncStatus}</span>
                            <span className={`text-[9px] font-mono ${muted}`}>{lastSync.toLocaleTimeString()}</span>
                        </div>

                        {/* Lang / Theme */}
                        <div className={`flex rounded-3xl p-0.5 ${input}`}>
                            {(['FR', 'EN', 'CN'] as const).map(l => (
                                <button key={l} onClick={() => setLang(l)} className={`px-2 py-1 rounded-3xl text-[9px] font-black transition ${lang === l ? 'bg-indigo-600 text-white' : muted}`}>
                                    {l}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={`p-1.5 rounded-3xl ${input}`}>
                            {theme === 'dark' ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} />}
                        </button>
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-1 mt-3 overflow-x-auto">
                    {TAB_CONFIG.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        const tabKey = tab.id.toLowerCase() as keyof typeof t.tabs;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2 rounded-3xl text-[10px] font-black uppercase flex items-center gap-2 transition shrink-0 ${isActive ? 'bg-indigo-600 text-white' : `${theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-800'}`}`}
                            >
                                <Icon size={14} />
                                {t.tabs[tabKey]}
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="p-4">
                {/* KPI Bar */}
                <div className="grid grid-cols-5 gap-3 mb-4">
                    <KpiCard label={t.totalBudget} value={`$${(totalBudget / 1000).toFixed(0)}k`} icon={DollarSign} color="green" theme={theme} />
                    <KpiCard label={t.entities} value={companies.length.toString()} icon={Building2} color="blue" theme={theme} />
                    <KpiCard label={t.employees} value={people.length.toString()} icon={Users} color="purple" theme={theme} />
                    <KpiCard label={t.modules} value={modules.length.toString()} icon={BookOpen} color="orange" theme={theme} />
                    <KpiCard label={t.trainers} value={trainers.length.toString()} icon={GraduationCap} color="cyan" theme={theme} />
                </div>

                {/* ═══ TAB: ORGANISATION ═══ */}
                {activeTab === 'ORG' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm">{t.entities}</h2>
                            <button onClick={() => openModal('COMPANY')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                <Plus size={12} /> {t.addNew}
                            </button>
                        </div>
                        <div className="space-y-2">
                            {companies.map(company => {
                                const linkedDept = departments.find(d => d.id === company.parentDeptId);
                                const isContractor = company.type === 'CONTRACTOR';
                                return (
                                    <div key={company.id} className={`rounded-2xl border p-3 flex items-center justify-between group ${isContractor ? (theme === 'dark' ? 'bg-orange-500/10 border-orange-500/30' : 'bg-orange-50 border-orange-200') : (theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200')}`}>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm">{company.name}</span>
                                                <span className={`text-[8px] px-1.5 py-0.5 rounded-lg font-black ${isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                    {isContractor ? t.contractor : t.internal}
                                                </span>
                                            </div>
                                            {isContractor && linkedDept && (
                                                <p className={`text-[10px] ${muted} flex items-center gap-1 mt-1`}>
                                                    <Link2 size={10} /> Report: <span className="text-blue-400 font-bold">{linkedDept.name}</span>
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="text-right">
                                                <p className="font-mono text-sm font-black text-green-400">${company.budget.toLocaleString()}</p>
                                                <p className={`text-[9px] ${muted}`}>{t.deptBudget}</p>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                                                <button onClick={() => openModal('COMPANY', company)} className={`p-1.5 rounded-lg ${input}`}><Edit size={12} /></button>
                                                <button onClick={() => handleDelete(company.id, 'COMPANY')} className="p-1.5 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={12} /></button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ═══ TAB: ORGANIGRAMME ═══ */}
                {activeTab === 'ORGCHART' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Grip size={14} className={muted} />
                                {t.orgChart}
                            </h2>
                            <button onClick={() => openModal('DEPT')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                <Plus size={12} /> {t.addNew}
                            </button>
                        </div>
                        <div className="space-y-2">
                            {companies.filter(c => c.type === 'INTERNAL').map(company => (
                                <div key={company.id} className={`rounded-2xl border p-3 ${theme === 'dark' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Building2 size={16} className="text-blue-400" />
                                            <span className="font-bold text-sm">{company.name}</span>
                                            <span className={`text-[9px] px-1.5 py-0.5 rounded-lg ${theme === 'dark' ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>{t.internal}</span>
                                        </div>
                                        <span className="font-mono text-xs text-green-400">${(company.budget / 1000).toFixed(0)}k</span>
                                    </div>
                                    <div className="ml-6 mt-2 space-y-1.5">
                                        {departments.filter(d => d.companyId === company.id).map(dept => (
                                            <div key={dept.id} className={`rounded-xl border p-2.5 flex items-center justify-between group cursor-move ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                                                <div className="flex items-center gap-2">
                                                    <Grip size={12} className={`${muted} opacity-0 group-hover:opacity-100 cursor-grab`} />
                                                    <span className="text-xs font-bold">{dept.name}</span>
                                                    <span className={`text-[9px] ${muted}`}>({dept.manager})</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] text-green-400">${(dept.budget / 1000).toFixed(0)}k</span>
                                                    <button onClick={() => openModal('DEPT', dept)} className="text-slate-400 hover:text-indigo-400"><Edit size={12} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="ml-6 mt-2">
                                        {companies.filter(c => c.type === 'CONTRACTOR' && departments.find(d => d.id === c.parentDeptId && d.companyId === company.id)).map(contractor => (
                                            <div key={contractor.id} className={`rounded-xl border-2 border-dashed p-2.5 flex items-center justify-between group ${theme === 'dark' ? 'border-orange-500/30 bg-orange-500/5' : 'border-orange-200 bg-orange-50'}`}>
                                                <div className="flex items-center gap-2">
                                                    <Link2 size={12} className="text-orange-400" />
                                                    <span className="text-xs font-bold text-orange-400">{contractor.name}</span>
                                                    <span className={`text-[8px] px-1.5 py-0.5 rounded-lg bg-orange-500/20 text-orange-300`}>{t.contractor}</span>
                                                </div>
                                                <span className="font-mono text-[10px] text-orange-400">${(contractor.budget / 1000).toFixed(0)}k</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className={`text-[9px] ${muted} mt-3 text-center`}>{t.dragHint}</p>
                    </div>
                )}

                {/* ═══ TAB: CAPITAL HUMAIN ═══ */}
                {activeTab === 'PEOPLE' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <h2 className="font-black text-sm">{t.employees}</h2>
                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl border ${input}`}>
                                    <Search size={14} className={muted} />
                                    <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t.search} className={`bg-transparent text-xs font-bold outline-none w-48`} />
                                </div>
                            </div>
                            <button onClick={() => openModal('PERSON')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                <Plus size={12} /> {t.addNew}
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead className={theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}>
                                    <tr>
                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Agent</th>
                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Matricule</th>
                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Département</th>
                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Company</th>
                                        <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Statut</th>
                                        <th className="px-3 py-2 text-right text-[9px] font-black uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                    {people.filter(p => `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || p.matricule.toLowerCase().includes(searchTerm.toLowerCase())).map(person => {
                                        const company = companies.find(c => c.id === person.companyId);
                                        const dept = departments.find(d => d.id === person.deptId);
                                        const isContractor = company?.type === 'CONTRACTOR';
                                        return (
                                            <tr key={person.id} className="group">
                                                <td className="px-3 py-2.5 font-bold">{person.firstName} {person.lastName}</td>
                                                <td className="px-3 py-2.5 font-mono">{person.matricule}</td>
                                                <td className="px-3 py-2.5">{dept?.name || '-'}</td>
                                                <td className="px-3 py-2.5">
                                                    <span className={`px-1.5 py-0.5 rounded-lg text-[9px] font-black ${isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                        {company?.name}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2.5 text-center">
                                                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black ${person.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                        {person.status}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2.5 text-right">
                                                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100">
                                                        <button onClick={() => openModal('PERSON', person)} className={`p-1.5 rounded-lg ${input}`}><Edit size={12} /></button>
                                                        <button onClick={() => handleDelete(person.id, 'PERSON')} className="p-1.5 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={12} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: CATALOGUE ═══ */}
                {activeTab === 'CATALOG' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm">{t.modules}</h2>
                            <button onClick={() => openModal('MODULE')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                <Plus size={12} /> {t.addNew}
                            </button>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            {modules.map(mod => {
                                const catColor = CATEGORY_COLORS[mod.category] || CATEGORY_COLORS.HSE;
                                return (
                                    <div key={mod.id} className={`rounded-2xl border p-3 group ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <span className={`text-[10px] font-mono font-black px-1.5 py-0.5 rounded ${catColor.bg} ${catColor.text}`}>{mod.code}</span>
                                                <h3 className="font-bold text-sm mt-1">{mod.title}</h3>
                                            </div>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                                                <button onClick={() => openModal('MODULE', mod)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                            </div>
                                        </div>
                                        <div className={`flex items-center gap-3 text-[10px] ${muted}`}>
                                            <span className="flex items-center gap-1"><Clock size={10} /> {mod.durationHours}h</span>
                                            <span className="flex items-center gap-1"><DollarSign size={10} /> ${mod.costPerSession}</span>
                                            <span>{mod.validityMonths > 0 ? `${mod.validityMonths}m` : '∞'}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ═══ TAB: POLICY ENGINE ═══ */}
                {activeTab === 'POLICY' && (
                    <div className={`rounded-3xl border p-6 ${card}`}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Settings2 size={18} className="text-indigo-400" />
                                Policy Engine - Règles Métier
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Auto-Sync Rule */}
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <Activity size={14} className="text-green-400" />
                                        <h3 className="font-bold text-sm">Distribution Automatisée</h3>
                                    </div>
                                    <span className="text-[9px] px-2 py-1 bg-green-500/20 text-green-400 rounded-lg font-black">ACTIF</span>
                                </div>
                                <p className={`text-[10px] ${muted}`}>
                                    Toute modification (Rôle/Département) se propage instantanément vers la Skills Matrix et le Registre d'Appel.
                                </p>
                            </div>

                            {/* Contractor Notification Rule */}
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-orange-500/10 to-amber-500/5 border-orange-500/30' : 'bg-orange-50 border-orange-200'}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <Link2 size={14} className="text-orange-400" />
                                        <h3 className="font-bold text-sm">Notifications Contractants</h3>
                                    </div>
                                    <span className="text-[9px] px-2 py-1 bg-orange-500/20 text-orange-400 rounded-lg font-black">ACTIF</span>
                                </div>
                                <p className={`text-[10px] ${muted}`}>
                                    Alertes automatiques envoyées aux contractants liés lors de sessions planifiées.
                                </p>
                            </div>

                            {/* Budget Alert Rule */}
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-red-500/10 to-rose-500/5 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle size={14} className="text-red-400" />
                                        <h3 className="font-bold text-sm">Alertes Budget</h3>
                                    </div>
                                    <span className="text-[9px] px-2 py-1 bg-red-500/20 text-red-400 rounded-lg font-black">80%</span>
                                </div>
                                <p className={`text-[10px] ${muted}`}>
                                    Notification lorsque le budget consommé atteint 80% du budget alloué.
                                </p>
                            </div>

                            {/* Expiry Rule */}
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-blue-400" />
                                        <h3 className="font-bold text-sm">Rappels Expiration</h3>
                                    </div>
                                    <span className="text-[9px] px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg font-black">30j</span>
                                </div>
                                <p className={`text-[10px] ${muted}`}>
                                    Rappels envoyés 30 jours avant l'expiration des certifications.
                                </p>
                            </div>
                        </div>

                        {/* Link to Full Policy Engine */}
                        <div className={`mt-4 p-4 rounded-2xl border flex items-center justify-between ${theme === 'dark' ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                            <div>
                                <p className="font-black text-sm">Configuration Avancée</p>
                                <p className={`text-[10px] ${muted}`}>Gérer les seuils de certification, triggers et notifications</p>
                            </div>
                            <a href="/policy-engine" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg">
                                <Settings2 size={14} /> Ouvrir Policy Engine
                            </a>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: PLAN DE VOL ═══ */}
                {activeTab === 'FLIGHT' && (
                    <div className={`rounded-3xl border p-6 ${card}`}>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Plane size={18} className="text-indigo-400" />
                                Plan de Vol Stratégique
                            </h2>
                            <div className="flex items-center gap-2">
                                <a href="/skills-planning" className="px-4 py-2 bg-purple-600 text-white rounded-3xl text-[10px] font-black flex items-center gap-2 hover:bg-purple-700 transition shadow-lg">
                                    <PieChart size={14} /> Capacity Planner
                                </a>
                                <a href="/strategic-matrix" className="px-4 py-2 bg-indigo-600 text-white rounded-3xl text-[10px] font-black flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg">
                                    <Zap size={14} /> Matrice Stratégique
                                </a>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {/* Quick Stats */}
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <BookOpen size={14} className="text-blue-400" />
                                    <span className="text-[10px] font-black text-blue-400 uppercase">Modules Actifs</span>
                                </div>
                                <p className="text-2xl font-black">{modules.length}</p>
                                <p className={`text-[9px] ${muted}`}>Dans le catalogue</p>
                            </div>

                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <Users size={14} className="text-green-400" />
                                    <span className="text-[10px] font-black text-green-400 uppercase">Effectif Total</span>
                                </div>
                                <p className="text-2xl font-black">{people.length}</p>
                                <p className={`text-[9px] ${muted}`}>Agents enregistrés</p>
                            </div>

                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-orange-500/10 to-amber-500/5 border-orange-500/30' : 'bg-orange-50 border-orange-200'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <GraduationCap size={14} className="text-orange-400" />
                                    <span className="text-[10px] font-black text-orange-400 uppercase">Formateurs</span>
                                </div>
                                <p className="text-2xl font-black">{trainers.length}</p>
                                <p className={`text-[9px] ${muted}`}>Ressources disponibles</p>
                            </div>
                        </div>

                        {/* Trainers Quick View */}
                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <h3 className={`text-[10px] font-black uppercase ${muted} mb-3`}>Ressources - Formateurs</h3>
                            <div className="flex flex-wrap gap-2">
                                {trainers.map(trainer => (
                                    <div key={trainer.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                            {trainer.name.charAt(0)}
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold block">{trainer.name}</span>
                                            <span className={`text-[9px] ${muted}`}>{trainer.specialty}</span>
                                        </div>
                                        <span className={`text-[8px] px-1.5 py-0.5 rounded-lg ml-2 ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                            {trainer.type}
                                        </span>
                                    </div>
                                ))}
                                <button onClick={() => openModal('TRAINER')} className="flex items-center gap-1 px-4 py-2 rounded-xl border-2 border-dashed border-slate-600 text-slate-400 hover:border-indigo-500 hover:text-indigo-400 transition text-[10px] font-black">
                                    <Plus size={14} /> Ajouter Formateur
                                </button>
                            </div>
                        </div>

                        {/* Sync Indicator */}
                        <div className={`mt-4 p-3 rounded-xl border ${theme === 'dark' ? 'bg-green-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                            <div className="flex items-center gap-2">
                                <Activity size={14} className="text-green-500 animate-pulse" />
                                <span className="text-[10px] font-black text-green-500">Synchronisation Active</span>
                                <span className={`text-[9px] ${muted}`}>— Propagation instantanée vers Skills Matrix et Registre d'Appel</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: RESOURCES ═══ */}
                {activeTab === 'RESOURCES' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <GraduationCap size={16} className="text-cyan-400" />
                                {t.trainers}
                            </h2>
                            <button onClick={() => openModal('TRAINER')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                <Plus size={12} /> {t.addNew}
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {trainers.map(trainer => (
                                <div key={trainer.id} className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${theme === 'dark' ? 'bg-slate-900/50 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                        {trainer.name.charAt(0)}
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold block">{trainer.name}</span>
                                        <span className={`text-[9px] ${muted}`}>{trainer.specialty}</span>
                                    </div>
                                    <span className={`text-[8px] px-1.5 py-0.5 rounded-lg ml-2 ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                        {trainer.type}
                                    </span>
                                    <div className="flex gap-1">
                                        <button onClick={() => openModal('TRAINER', trainer)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                        <button onClick={() => handleDelete(trainer.id, 'TRAINER')} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ TAB: ADMIN & ACCÈS ═══ */}
                {activeTab === 'ADMIN' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Shield size={16} className="text-indigo-400" />
                                Admin & Accès
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                                <div className="flex items-center gap-2 mb-3">
                                    <Users size={14} className="text-indigo-400" />
                                    <h3 className="font-bold text-sm">Utilisateurs</h3>
                                </div>
                                <p className={`text-[10px] ${muted}`}>Gestion des comptes et rôles utilisateurs de l'application.</p>
                                <a href="/settings" className="mt-3 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-[9px] font-black inline-flex items-center gap-1">
                                    <Settings2 size={10} /> Gérer
                                </a>
                            </div>
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                <div className="flex items-center gap-2 mb-3">
                                    <Shield size={14} className="text-green-400" />
                                    <h3 className="font-bold text-sm">Permissions</h3>
                                </div>
                                <p className={`text-[10px] ${muted}`}>Configuration des droits d'accès et autorisations.</p>
                                <a href="/policy-engine" className="mt-3 px-3 py-1.5 bg-green-600 text-white rounded-xl text-[9px] font-black inline-flex items-center gap-1">
                                    <Settings2 size={10} /> Configurer
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: LIBRAIRIE ═══ */}
                {activeTab === 'LIBRARY' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <BookOpen size={16} className="text-blue-400" />
                                {t.tabs.library}
                            </h2>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                <BookOpen size={24} className="text-blue-400 mb-2" />
                                <h3 className="font-bold text-sm">Manuels de Formation</h3>
                                <p className={`text-[10px] ${muted} mt-1`}>Supports de cours, SOPs, procédures</p>
                                <p className="text-2xl font-black text-blue-400 mt-2">24</p>
                            </div>
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/30' : 'bg-purple-50 border-purple-200'}`}>
                                <Activity size={24} className="text-purple-400 mb-2" />
                                <h3 className="font-bold text-sm">Vidéos</h3>
                                <p className={`text-[10px] ${muted} mt-1`}>Démonstrations, tutoriels</p>
                                <p className="text-2xl font-black text-purple-400 mt-2">12</p>
                            </div>
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                <CheckCircle size={24} className="text-green-400 mb-2" />
                                <h3 className="font-bold text-sm">Examens</h3>
                                <p className={`text-[10px] ${muted} mt-1`}>QCM, évaluations pratiques</p>
                                <p className="text-2xl font-black text-green-400 mt-2">18</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: ARCHIVES ═══ */}
                {activeTab === 'ARCHIVE' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Database size={16} className="text-amber-400" />
                                {t.tabs.archive}
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                                <h3 className="font-bold text-sm">Historique Formations</h3>
                                <p className={`text-[10px] ${muted} mt-1`}>Sessions passées, certificats expirés</p>
                                <p className="text-2xl font-black text-amber-400 mt-2">1,247 <span className="text-xs font-normal">entrées</span></p>
                            </div>
                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-slate-500/10 to-slate-500/5 border-slate-500/30' : 'bg-slate-50 border-slate-200'}`}>
                                <h3 className="font-bold text-sm">Anciens Employés</h3>
                                <p className={`text-[10px] ${muted} mt-1`}>Départs, transferts, archives RH</p>
                                <p className="text-2xl font-black text-slate-400 mt-2">89 <span className="text-xs font-normal">profils</span></p>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* ═══ MODAL ═══ */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden ${card}`}>
                        <div className="px-6 py-4 flex justify-between items-center border-b border-slate-700/50">
                            <h3 className="font-black text-lg">{currentItem.id ? 'Modifier' : 'Ajouter'} {editingType}</h3>
                            <button onClick={() => setIsModalOpen(false)} className={`p-2 rounded-full ${input}`}><X size={16} /></button>
                        </div>

                        <div className="p-6 space-y-4">
                            {editingType === 'COMPANY' && (
                                <>
                                    <div>
                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                        <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.name || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Type</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.type || 'INTERNAL'} onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}>
                                                <option value="INTERNAL">Interne</option>
                                                <option value="CONTRACTOR">Contractant</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Budget ($)</label>
                                            <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.budget || 0} onChange={e => setCurrentItem({ ...currentItem, budget: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                    {currentItem.type === 'CONTRACTOR' && (
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Département de Rattachement</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.parentDeptId || ''} onChange={e => setCurrentItem({ ...currentItem, parentDeptId: e.target.value })}>
                                                <option value="">-- Aucun --</option>
                                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                            </select>
                                        </div>
                                    )}
                                </>
                            )}

                            {editingType === 'DEPT' && (
                                <>
                                    <div>
                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                        <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.name || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Manager</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.manager || ''} onChange={e => setCurrentItem({ ...currentItem, manager: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Budget ($)</label>
                                            <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.budget || 0} onChange={e => setCurrentItem({ ...currentItem, budget: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                </>
                            )}

                            {editingType === 'PERSON' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Prénom</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.firstName || ''} onChange={e => setCurrentItem({ ...currentItem, firstName: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.lastName || ''} onChange={e => setCurrentItem({ ...currentItem, lastName: e.target.value })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Matricule</label>
                                        <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} font-mono uppercase`} value={currentItem.matricule || ''} onChange={e => setCurrentItem({ ...currentItem, matricule: e.target.value })} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Company</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.companyId || ''} onChange={e => setCurrentItem({ ...currentItem, companyId: e.target.value })}>
                                                <option value="">-- Choisir --</option>
                                                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Département</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.deptId || ''} onChange={e => setCurrentItem({ ...currentItem, deptId: e.target.value })}>
                                                <option value="">-- Choisir --</option>
                                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </>
                            )}

                            {editingType === 'MODULE' && (
                                <>
                                    <div className="grid grid-cols-4 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Code</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} font-mono uppercase`} value={currentItem.code || ''} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} />
                                        </div>
                                        <div className="col-span-3">
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Titre</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.title || ''} onChange={e => setCurrentItem({ ...currentItem, title: e.target.value })} />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Durée (h)</label>
                                            <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.durationHours || ''} onChange={e => setCurrentItem({ ...currentItem, durationHours: Number(e.target.value) })} />
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Validité (mois)</label>
                                            <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.validityMonths || ''} onChange={e => setCurrentItem({ ...currentItem, validityMonths: Number(e.target.value) })} />
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Coût ($)</label>
                                            <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.costPerSession || ''} onChange={e => setCurrentItem({ ...currentItem, costPerSession: Number(e.target.value) })} />
                                        </div>
                                    </div>
                                </>
                            )}

                            {editingType === 'TRAINER' && (
                                <>
                                    <div>
                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                        <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.name || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Type</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.type || 'INTERNAL'} onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}>
                                                <option value="INTERNAL">Interne</option>
                                                <option value="EXTERNAL">Externe</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Spécialité</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.specialty || ''} onChange={e => setCurrentItem({ ...currentItem, specialty: e.target.value })} />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="px-6 py-4 bg-slate-800/30 flex justify-end gap-3 border-t border-slate-700/50">
                            <button onClick={() => setIsModalOpen(false)} className={`px-6 py-2 rounded-2xl text-[10px] font-black ${muted}`}>{t.cancel}</button>
                            <button onClick={() => handleSave(currentItem)} className="px-6 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black">{t.save}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// KPI CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════
function KpiCard({ label, value, icon: Icon, color, theme }: { label: string; value: string; icon: any; color: string; theme: 'dark' | 'light' }) {
    const colorClasses: Record<string, string> = {
        blue: 'from-blue-500 to-indigo-600', green: 'from-green-500 to-emerald-600',
        orange: 'from-orange-500 to-amber-600', purple: 'from-purple-500 to-violet-600',
        cyan: 'from-cyan-500 to-teal-600'
    };

    return (
        <div className={`p-4 rounded-3xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
                    <Icon className="text-white" size={18} />
                </div>
                <div>
                    <p className={`text-[9px] font-black uppercase ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
                    <p className={`text-xl font-black font-mono ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{value}</p>
                </div>
            </div>
        </div>
    );
}
