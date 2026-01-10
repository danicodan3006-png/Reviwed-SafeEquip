"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    LayoutGrid, Users, Check, AlertTriangle, Clock, DollarSign,
    Gauge, TrendingUp, Search, Shield, Truck, Wrench, Cpu, FlameKindling,
    Sun, Moon, Eye, EyeOff, Building2, Briefcase, Hash, CheckCircle,
    Plane, Target
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS - FR/EN/CN
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Matrice & Stratégie',
        subtitle: 'Pilotage EPS',
        searchAgent: 'Rechercher Agent...',
        searchFormation: 'Rechercher Formation...',
        allCompanies: 'Toutes Sociétés',
        capacity: 'Capacité Interne',
        trainers: 'Formateurs',
        hoursYear: 'h/an',
        budget: 'Budget Dispo',
        surplus: 'Surplus Externe',
        rate: 'Taux',
        hourSelected: 'Heures Sélectionnées',
        hourExternal: 'Heures Externes',
        projected: 'Coût Projeté',
        showGaps: 'Masquer Acquis',
        showAll: 'Afficher Tout',
        validatePlan: 'Valider Plan de Vol',
        validated: 'Plan Validé ✓',
        overBudget: 'Hors Budget',
        underControl: 'Sous Contrôle',
        agents: 'agents',
        modules: 'modules',
        name: 'Nom Complet',
        matricule: 'Matricule',
        role: 'Rôle',
        dept: 'Dépt.',
        company: 'Company'
    },
    EN: {
        title: 'Matrix & Strategy',
        subtitle: 'EPS Piloting',
        searchAgent: 'Search Agent...',
        searchFormation: 'Search Training...',
        allCompanies: 'All Companies',
        capacity: 'Internal Capacity',
        trainers: 'Trainers',
        hoursYear: 'h/yr',
        budget: 'Budget Avail.',
        surplus: 'External Surplus',
        rate: 'Rate',
        hourSelected: 'Selected Hours',
        hourExternal: 'External Hours',
        projected: 'Projected Cost',
        showGaps: 'Hide Acquired',
        showAll: 'Show All',
        validatePlan: 'Validate Flight Plan',
        validated: 'Plan Validated ✓',
        overBudget: 'Over Budget',
        underControl: 'Under Control',
        agents: 'agents',
        modules: 'modules',
        name: 'Full Name',
        matricule: 'ID',
        role: 'Role',
        dept: 'Dept.',
        company: 'Company'
    },
    CN: {
        title: '矩阵与战略',
        subtitle: 'EPS导航',
        searchAgent: '搜索代理...',
        searchFormation: '搜索培训...',
        allCompanies: '所有公司',
        capacity: '内部容量',
        trainers: '培训师',
        hoursYear: '小时/年',
        budget: '可用预算',
        surplus: '外部盈余',
        rate: '费率',
        hourSelected: '选定小时',
        hourExternal: '外部小时',
        projected: '预计成本',
        showGaps: '隐藏已获得',
        showAll: '显示全部',
        validatePlan: '验证飞行计划',
        validated: '计划已验证 ✓',
        overBudget: '超出预算',
        underControl: '控制中',
        agents: '代理',
        modules: '模块',
        name: '全名',
        matricule: 'ID',
        role: '角色',
        dept: '部门',
        company: '公司'
    }
};

// ═══════════════════════════════════════════════════════════════════════
// MASTER DATA
// ═══════════════════════════════════════════════════════════════════════
interface Company { id: string; name: string; type: 'INTERNAL' | 'CONTRACTOR'; }
interface Employee { id: string; matricule: string; name: string; role: string; department: string; companyId: string; }
interface TrainingModule { id: string; code: string; title: string; category: string; durationHours: number; level: 1 | 2 | 3; }

const COMPANIES: Company[] = [
    { id: 'mmg', name: 'MMG Kinsevere', type: 'INTERNAL' },
    { id: 'eps', name: 'EPS', type: 'CONTRACTOR' },
    { id: 'nbm', name: 'NB Mining', type: 'CONTRACTOR' },
    { id: 'kc', name: 'Kamoa Copper', type: 'CONTRACTOR' },
];

const EMPLOYEES: Employee[] = [
    { id: 'e1', matricule: 'MMG-001', name: 'KABONGO Jean-Pierre', role: 'FAM Operator', department: 'Process', companyId: 'mmg' },
    { id: 'e2', matricule: 'MMG-002', name: 'MWAMBA Sarah', role: 'Control Room Op.', department: 'Process', companyId: 'mmg' },
    { id: 'e3', matricule: 'MMG-003', name: 'LUNDA Patrick', role: 'Shift Supervisor', department: 'Process', companyId: 'mmg' },
    { id: 'e4', matricule: 'MMG-004', name: 'MUKENDI David', role: 'Mech. Fitter', department: 'Maintenance', companyId: 'mmg' },
    { id: 'e5', matricule: 'MMG-005', name: 'TSHIBANGU Marie', role: 'Electrician', department: 'Maintenance', companyId: 'mmg' },
    { id: 'e6', matricule: 'EPS-101', name: 'NGOY Eric', role: 'Rigger', department: 'Rigging', companyId: 'eps' },
    { id: 'e7', matricule: 'EPS-102', name: 'KASONGO Alice', role: 'Scaffolder', department: 'Scaffold', companyId: 'eps' },
    { id: 'e8', matricule: 'EPS-103', name: 'ILUNGA Paul', role: 'Crane Operator', department: 'Crane Ops', companyId: 'eps' },
    { id: 'e9', matricule: 'NBM-201', name: 'MUTOMBO Pierre', role: 'Welder', department: 'Fabrication', companyId: 'nbm' },
    { id: 'e10', matricule: 'NBM-202', name: 'KABUYA Grace', role: 'Pipefitter', department: 'Piping', companyId: 'nbm' },
    { id: 'e11', matricule: 'KC-301', name: 'NKULU Joseph', role: 'Truck Driver', department: 'Haul', companyId: 'kc' },
    { id: 'e12', matricule: 'KC-302', name: 'MBAYA Claire', role: 'Loader Operator', department: 'Load/Haul', companyId: 'kc' },
];

const TRAINING_MODULES: TrainingModule[] = [
    { id: 'm1', code: 'IND', title: 'Induction', category: 'HSE', durationHours: 8, level: 1 },
    { id: 'm2', code: 'FAT', title: 'Fatigue', category: 'HSE', durationHours: 2, level: 1 },
    { id: 'm3', code: 'LOTO', title: 'Isolation', category: 'HSE', durationHours: 4, level: 1 },
    { id: 'm4', code: 'FF', title: 'Fire Fight', category: 'HSE', durationHours: 4, level: 1 },
    { id: 'm5', code: 'WAH', title: 'Heights', category: 'RISK', durationHours: 8, level: 2 },
    { id: 'm6', code: 'CSE', title: 'Confined', category: 'RISK', durationHours: 8, level: 2 },
    { id: 'm7', code: 'RIG', title: 'Rigging', category: 'RISK', durationHours: 16, level: 2 },
    { id: 'm8', code: 'HW', title: 'Hot Work', category: 'RISK', durationHours: 4, level: 2 },
    { id: 'm9', code: 'FAM', title: 'Reactors', category: 'PROCESS', durationHours: 40, level: 3 },
    { id: 'm10', code: 'FILT', title: 'Filtration', category: 'PROCESS', durationHours: 40, level: 3 },
    { id: 'm11', code: 'LV', title: 'Light Veh.', category: 'EQUIP', durationHours: 2, level: 2 },
    { id: 'm12', code: 'FL', title: 'Forklift', category: 'EQUIP', durationHours: 8, level: 2 },
];

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
    HSE: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/40' },
    RISK: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/40' },
    PROCESS: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/40' },
    EQUIP: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/40' },
};

const HOURS_PER_TRAINER = 1600;
const EXTERNAL_RATE = 12;

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function StrategicMatrixPage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [numTrainers, setNumTrainers] = useState(3);
    const [budget, setBudget] = useState(50000);
    const [planValidated, setPlanValidated] = useState(false);

    // Filters
    const [searchAgent, setSearchAgent] = useState('');
    const [searchModule, setSearchModule] = useState('');
    const [filterCompany, setFilterCompany] = useState('all');
    const [hideAcquired, setHideAcquired] = useState(false);

    // Selections: Map<empId, Set<moduleId>>
    const [selections, setSelections] = useState<Map<string, Set<string>>>(() => {
        const init = new Map<string, Set<string>>();
        EMPLOYEES.forEach(e => {
            const set = new Set<string>();
            TRAINING_MODULES.filter(m => m.level === 1).forEach(m => set.add(m.id));
            init.set(e.id, set);
        });
        return init;
    });

    // Load saved settings
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedLang = localStorage.getItem('safeequip_language') as 'FR' | 'EN' | 'CN';
            const savedTheme = localStorage.getItem('safeequip_theme') as 'dark' | 'light';
            if (savedLang) setLang(savedLang);
            if (savedTheme) setTheme(savedTheme);
        }
    }, []);

    const t = TRANSLATIONS[lang];

    // Toggle selection
    const toggle = (empId: string, modId: string) => {
        const mod = TRAINING_MODULES.find(m => m.id === modId);
        if (mod?.level === 1) return; // Can't toggle L1

        setSelections(prev => {
            const next = new Map(prev);
            const set = new Set(next.get(empId) || []);
            set.has(modId) ? set.delete(modId) : set.add(modId);
            next.set(empId, set);
            return next;
        });
        setPlanValidated(false);
    };

    // Filtered data
    const filteredEmployees = useMemo(() => {
        return EMPLOYEES.filter(e => {
            if (filterCompany !== 'all' && e.companyId !== filterCompany) return false;
            if (searchAgent && !e.name.toLowerCase().includes(searchAgent.toLowerCase()) && !e.matricule.toLowerCase().includes(searchAgent.toLowerCase())) return false;
            return true;
        });
    }, [filterCompany, searchAgent]);

    const filteredModules = useMemo(() => {
        return TRAINING_MODULES.filter(m => {
            if (searchModule && !m.title.toLowerCase().includes(searchModule.toLowerCase()) && !m.code.toLowerCase().includes(searchModule.toLowerCase())) return false;
            return true;
        });
    }, [searchModule]);

    // Calculations
    const calc = useMemo(() => {
        const capacity = numTrainers * HOURS_PER_TRAINER;
        let totalHours = 0;
        let totalCost = 0;

        filteredEmployees.forEach(emp => {
            const empSel = selections.get(emp.id) || new Set();
            filteredModules.forEach(mod => {
                const isSelected = empSel.has(mod.id);
                const shouldShow = !hideAcquired || !isSelected;
                if (isSelected && shouldShow) {
                    totalHours += mod.durationHours;
                    totalCost += mod.durationHours * 10; // Base cost
                }
            });
        });

        const externalHours = Math.max(0, totalHours - capacity);
        const externalCost = externalHours * EXTERNAL_RATE;
        const projectedCost = totalCost + externalCost;
        const isOver = projectedCost > budget;
        const usagePercent = Math.min(100, (projectedCost / budget) * 100);

        return { capacity, totalHours, externalHours, externalCost, projectedCost, isOver, usagePercent };
    }, [selections, numTrainers, budget, filteredEmployees, filteredModules, hideAcquired]);

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100';
    const card = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-900';
    const muted = theme === 'dark' ? 'text-slate-500' : 'text-slate-400';
    const input = theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300';

    return (
        <div className={`min-h-screen ${bg} ${text} font-sans`}>
            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-50 px-4 py-2 border-b ${card} backdrop-blur-sm`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                            <Plane className="text-white" size={18} />
                        </div>
                        <div>
                            <h1 className="text-base font-black tracking-tight">{t.title}</h1>
                            <p className={`text-[10px] font-bold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2">
                        {/* Lang */}
                        <div className={`flex rounded-3xl p-0.5 ${input}`}>
                            {(['FR', 'EN', 'CN'] as const).map(l => (
                                <button key={l} onClick={() => setLang(l)} className={`px-2 py-1 rounded-3xl text-[9px] font-black transition ${lang === l ? 'bg-indigo-600 text-white' : muted}`}>
                                    {l}
                                </button>
                            ))}
                        </div>
                        {/* Theme */}
                        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={`p-1.5 rounded-3xl ${input}`}>
                            {theme === 'dark' ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* ═══ DUAL-VIEW LAYOUT: 75% Matrix / 25% Simulator ═══ */}
            <div className="flex h-[calc(100vh-52px)]">
                {/* ═══ LEFT: MATRIX (75%) ═══ */}
                <div className="w-3/4 flex flex-col p-3 overflow-hidden">
                    {/* Filter Bar */}
                    <div className="flex items-center gap-2 mb-2">
                        {/* Agent Search (Vertical axis) */}
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl border flex-1 ${input}`}>
                            <Users size={12} className={muted} />
                            <input
                                type="text"
                                value={searchAgent}
                                onChange={(e) => setSearchAgent(e.target.value)}
                                placeholder={t.searchAgent}
                                className={`flex-1 bg-transparent text-xs font-bold outline-none placeholder:${muted}`}
                            />
                        </div>

                        {/* Module Search (Horizontal axis) */}
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl border flex-1 ${input}`}>
                            <Search size={12} className={muted} />
                            <input
                                type="text"
                                value={searchModule}
                                onChange={(e) => setSearchModule(e.target.value)}
                                placeholder={t.searchFormation}
                                className={`flex-1 bg-transparent text-xs font-bold outline-none placeholder:${muted}`}
                            />
                        </div>

                        {/* Company Selector */}
                        <select
                            value={filterCompany}
                            onChange={(e) => setFilterCompany(e.target.value)}
                            className={`px-3 py-1.5 rounded-3xl border text-xs font-black outline-none cursor-pointer ${input}`}
                        >
                            <option value="all">{t.allCompanies}</option>
                            {COMPANIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>

                        {/* Hide Acquired */}
                        <button
                            onClick={() => setHideAcquired(!hideAcquired)}
                            className={`px-3 py-1.5 rounded-3xl text-[10px] font-black flex items-center gap-1.5 border transition ${hideAcquired ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' : `${input} ${muted}`}`}
                        >
                            {hideAcquired ? <EyeOff size={12} /> : <Eye size={12} />}
                            {hideAcquired ? t.showGaps : t.showAll}
                        </button>
                    </div>

                    {/* Matrix Table */}
                    <div className={`flex-1 rounded-3xl border ${card} overflow-hidden`}>
                        <div className="overflow-auto h-full">
                            <table className="w-full border-collapse text-xs" style={{ minWidth: '1000px' }}>
                                <thead className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} sticky top-0 z-30`}>
                                    <tr>
                                        {/* 5 FIXED COLUMNS */}
                                        <th className={`sticky left-0 z-40 px-2 py-2 text-left text-[9px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`} style={{ minWidth: '140px' }}>
                                            <div className="flex items-center gap-1"><Users size={10} /> {t.name}</div>
                                        </th>
                                        <th className={`sticky z-40 px-2 py-2 text-left text-[9px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`} style={{ left: '140px', minWidth: '70px' }}>
                                            <div className="flex items-center gap-1"><Hash size={10} /> {t.matricule}</div>
                                        </th>
                                        <th className={`sticky z-40 px-2 py-2 text-left text-[9px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`} style={{ left: '210px', minWidth: '80px' }}>
                                            <div className="flex items-center gap-1"><Briefcase size={10} /> {t.role}</div>
                                        </th>
                                        <th className={`sticky z-40 px-2 py-2 text-left text-[9px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`} style={{ left: '290px', minWidth: '70px' }}>
                                            {t.dept}
                                        </th>
                                        <th className={`sticky z-40 px-2 py-2 text-left text-[9px] font-black uppercase ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} border-r ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`} style={{ left: '360px', minWidth: '70px', boxShadow: '4px 0 8px -4px rgba(0,0,0,0.2)' }}>
                                            <div className="flex items-center gap-1"><Building2 size={10} /> {t.company}</div>
                                        </th>

                                        {/* Module Columns */}
                                        {filteredModules.map(mod => {
                                            const cat = CATEGORY_COLORS[mod.category] || CATEGORY_COLORS.HSE;
                                            return (
                                                <th key={mod.id} className={`px-1 py-2 text-center text-[8px] font-black uppercase`} style={{ minWidth: '50px' }} title={mod.title}>
                                                    <div className={`${cat.text}`}>{mod.code}</div>
                                                    <div className={muted}>{mod.durationHours}h</div>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800/50' : 'divide-slate-100'}`}>
                                    {filteredEmployees.map((emp, i) => {
                                        const empSel = selections.get(emp.id) || new Set();
                                        const company = COMPANIES.find(c => c.id === emp.companyId);
                                        const isContractor = company?.type === 'CONTRACTOR';
                                        const rowBg = i % 2 === 0 ? '' : (theme === 'dark' ? 'bg-slate-800/20' : 'bg-slate-50/50');

                                        return (
                                            <tr key={emp.id} className={rowBg}>
                                                <td className={`sticky left-0 z-20 px-2 py-1.5 font-bold ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>{emp.name}</td>
                                                <td className={`sticky z-20 px-2 py-1.5 font-mono text-[10px] ${muted} ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`} style={{ left: '140px' }}>{emp.matricule}</td>
                                                <td className={`sticky z-20 px-2 py-1.5 text-[10px] ${muted} ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`} style={{ left: '210px' }}>{emp.role}</td>
                                                <td className={`sticky z-20 px-2 py-1.5 text-[10px] ${muted} ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'}`} style={{ left: '290px' }}>{emp.department}</td>
                                                <td className={`sticky z-20 px-2 py-1.5 ${theme === 'dark' ? 'bg-slate-900' : 'bg-white'} border-r ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`} style={{ left: '360px', boxShadow: '4px 0 8px -4px rgba(0,0,0,0.15)' }}>
                                                    <span className={`px-1.5 py-0.5 rounded-lg text-[8px] font-black ${isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                        {company?.name.split(' ')[0]}
                                                    </span>
                                                </td>

                                                {/* Checkboxes */}
                                                {filteredModules.map(mod => {
                                                    const isSelected = empSel.has(mod.id);
                                                    const isL1 = mod.level === 1;

                                                    if (hideAcquired && isSelected) {
                                                        return <td key={mod.id} className="px-1 py-1.5 text-center"></td>;
                                                    }

                                                    return (
                                                        <td key={mod.id} className="px-1 py-1.5 text-center">
                                                            <button
                                                                onClick={() => toggle(emp.id, mod.id)}
                                                                disabled={isL1}
                                                                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center mx-auto transition ${isSelected
                                                                        ? isL1 ? 'bg-red-500 border-red-500' : 'bg-indigo-500 border-indigo-500'
                                                                        : theme === 'dark' ? 'border-slate-700 hover:border-indigo-400' : 'border-slate-300 hover:border-indigo-400'
                                                                    } ${isL1 ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                                            >
                                                                {isSelected && <Check size={12} className="text-white" />}
                                                            </button>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Footer Stats */}
                    <div className={`flex items-center gap-4 mt-2 text-[10px] ${muted}`}>
                        <span><strong className={text}>{filteredEmployees.length}</strong> {t.agents}</span>
                        <span><strong className={text}>{filteredModules.length}</strong> {t.modules}</span>
                        {filterCompany !== 'all' && (
                            <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-bold">
                                {COMPANIES.find(c => c.id === filterCompany)?.name}
                            </span>
                        )}
                    </div>
                </div>

                {/* ═══ RIGHT: SIMULATOR (25%) ═══ */}
                <aside className={`w-1/4 p-3 border-l ${card} flex flex-col gap-3 overflow-y-auto`}>
                    {/* Capacity Gauge */}
                    <div className={`rounded-3xl p-4 border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className={`text-[10px] font-black uppercase ${muted}`}>{t.capacity}</span>
                            <span className="text-cyan-400 font-mono font-black">{calc.capacity.toLocaleString()}h</span>
                        </div>
                        {/* Gauge Bar */}
                        <div className={`h-3 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                            <div
                                className={`h-full rounded-full transition-all ${calc.usagePercent > 100 ? 'bg-red-500' : calc.usagePercent > 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                                style={{ width: `${Math.min(100, calc.usagePercent)}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-1.5 text-[9px] font-mono">
                            <span className={muted}>0%</span>
                            <span className={calc.isOver ? 'text-red-400 font-bold' : 'text-green-400'}>{Math.round(calc.usagePercent)}%</span>
                            <span className={muted}>100%</span>
                        </div>
                    </div>

                    {/* Trainers */}
                    <div className={`rounded-3xl p-3 border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className={`text-[10px] font-black uppercase ${muted}`}>{t.trainers}</span>
                            <span className={`text-[9px] ${muted}`}>× {HOURS_PER_TRAINER} {t.hoursYear}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={() => setNumTrainers(Math.max(1, numTrainers - 1))} className={`w-8 h-8 rounded-xl font-black ${input}`}>−</button>
                            <span className="flex-1 text-center font-mono font-black text-2xl">{numTrainers}</span>
                            <button onClick={() => setNumTrainers(numTrainers + 1)} className={`w-8 h-8 rounded-xl font-black ${input}`}>+</button>
                        </div>
                    </div>

                    {/* Budget */}
                    <div className={`rounded-3xl p-3 border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        <span className={`text-[10px] font-black uppercase ${muted}`}>{t.budget}</span>
                        <div className="relative mt-1.5">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-400 font-black">$</span>
                            <input
                                type="number"
                                value={budget}
                                onChange={(e) => setBudget(Number(e.target.value) || 0)}
                                className={`w-full pl-7 pr-3 py-2 rounded-2xl font-mono font-black text-lg border outline-none ${input}`}
                            />
                        </div>
                    </div>

                    {/* KPIs */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className={`p-3 rounded-3xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                            <Clock size={14} className="text-blue-400 mb-1" />
                            <p className={`text-[8px] font-black uppercase ${muted}`}>{t.hourSelected}</p>
                            <p className="font-mono font-black">{calc.totalHours}h</p>
                        </div>
                        <div className={`p-3 rounded-3xl border ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                            <TrendingUp size={14} className={calc.externalHours > 0 ? 'text-orange-400' : 'text-green-400'} />
                            <p className={`text-[8px] font-black uppercase ${muted}`}>{t.hourExternal}</p>
                            <p className={`font-mono font-black ${calc.externalHours > 0 ? 'text-orange-400' : ''}`}>{calc.externalHours}h</p>
                        </div>
                    </div>

                    {/* External Surplus */}
                    {calc.externalHours > 0 && (
                        <div className={`rounded-3xl p-3 border border-orange-500/30 bg-orange-500/10`}>
                            <p className={`text-[9px] font-black uppercase text-orange-400 mb-1`}>{t.surplus}</p>
                            <div className={`font-mono text-xs ${muted}`}>
                                <p>{calc.externalHours}h × ${EXTERNAL_RATE} = <span className="text-orange-400 font-bold">${calc.externalCost.toLocaleString()}</span></p>
                            </div>
                        </div>
                    )}

                    {/* Projected Cost */}
                    <div className={`rounded-3xl p-4 border ${calc.isOver ? 'border-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-green-500/30 bg-green-500/10'}`}>
                        <div className="flex items-center gap-2 mb-2">
                            {calc.isOver ? <AlertTriangle size={16} className="text-red-500" /> : <CheckCircle size={16} className="text-green-500" />}
                            <span className={`text-[10px] font-black uppercase ${calc.isOver ? 'text-red-400' : 'text-green-400'}`}>
                                {calc.isOver ? t.overBudget : t.underControl}
                            </span>
                        </div>
                        <p className={`text-[9px] font-black uppercase ${muted}`}>{t.projected}</p>
                        <p className={`text-2xl font-black font-mono ${calc.isOver ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
                            ${calc.projectedCost.toLocaleString()}
                        </p>
                    </div>

                    {/* Validate Button */}
                    <button
                        onClick={() => setPlanValidated(true)}
                        disabled={calc.isOver}
                        className={`w-full py-3 rounded-3xl font-black text-sm flex items-center justify-center gap-2 transition ${planValidated
                                ? 'bg-green-600 text-white'
                                : calc.isOver
                                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
                            }`}
                    >
                        {planValidated ? <><CheckCircle size={16} /> {t.validated}</> : <><Target size={16} /> {t.validatePlan}</>}
                    </button>
                </aside>
            </div>
        </div>
    );
}
