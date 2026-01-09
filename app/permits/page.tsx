"use client";

import React, { useState, useMemo, useEffect } from 'react';
import {
    Search, FileBadge, X, Printer, CheckCircle2, XCircle,
    AlertTriangle, Eye, Download, Building2, FileCheck, QrCode,
    Sun, Moon, Globe, Shield, Lock, Settings, Palette, Upload,
    Users, BadgeCheck, UserCheck, Layers, Activity
} from 'lucide-react';
import { useAuth } from '../layout';

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Centre de Certification',
        subtitle: 'Gestion des Permis & Validité',
        search: 'Rechercher par nom ou matricule...',
        allCompanies: 'Toutes les Sociétés',
        agents: 'Agents',
        designer: 'Badge Designer',
        matricule: 'Matricule',
        identity: 'Identité',
        company: 'Société',
        activeTypes: 'Types Actifs',
        status: 'État',
        actions: 'Actions',
        valid: 'VALIDES',
        permits: 'Permis du porteur',
        noPermits: 'Aucun permis actif',
        printBadge: 'Imprimer Badge',
        groupCert: 'Certificat Groupe',
        excelReport: 'Rapport Excel',
        viewOnly: 'Consultation Seule',
        qrVerify: 'QR Vérification',
        logoConfig: 'Logo Société',
        fieldsConfig: 'Champs Affichés',
        preview: 'Aperçu Badge',
        sync: 'Synchro Master Data',
    },
    EN: {
        title: 'Certification Center',
        subtitle: 'Permits & Validity Management',
        search: 'Search by name or ID...',
        allCompanies: 'All Companies',
        agents: 'Agents',
        designer: 'Badge Designer',
        matricule: 'ID Number',
        identity: 'Name',
        company: 'Company',
        activeTypes: 'Active Types',
        status: 'Status',
        actions: 'Actions',
        valid: 'VALID',
        permits: 'Agent Permits',
        noPermits: 'No active permits',
        printBadge: 'Print Badge',
        groupCert: 'Group Certificate',
        excelReport: 'Excel Report',
        viewOnly: 'View Only',
        qrVerify: 'QR Verification',
        logoConfig: 'Company Logo',
        fieldsConfig: 'Display Fields',
        preview: 'Badge Preview',
        sync: 'Master Data Sync',
    },
    CN: {
        title: '认证中心',
        subtitle: '许可证与有效期管理',
        search: '按姓名或ID搜索...',
        allCompanies: '所有公司',
        agents: '代理人',
        designer: '徽章设计',
        matricule: 'ID号',
        identity: '姓名',
        company: '公司',
        activeTypes: '活跃类型',
        status: '状态',
        actions: '操作',
        valid: '有效',
        permits: '代理许可证',
        noPermits: '无有效许可证',
        printBadge: '打印徽章',
        groupCert: '团体证书',
        excelReport: 'Excel报告',
        viewOnly: '仅查看',
        qrVerify: 'QR验证',
        logoConfig: '公司标志',
        fieldsConfig: '显示字段',
        preview: '徽章预览',
        sync: '主数据同步',
    }
};

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA (linked to Master Data)
// ═══════════════════════════════════════════════════════════════════════
const COMPANIES = [
    { id: 'c1', name: 'MMG Kinsevere', logo: '🏭' },
    { id: 'c2', name: 'EPS', logo: '⚡' },
    { id: 'c3', name: 'NB Mining', logo: '⛏️' },
    { id: 'c4', name: 'Kamoa Copper', logo: '🔶' },
    { id: 'c5', name: 'Sandvik', logo: '🔧' },
];

const PERMITS_DATA = [
    { id: '1', matricule: 'MAT-203158', name: 'Dan Kabeya', companyId: 'c1', status: 'valid', count: 3, permits: [{ label: 'LV License', icon: '🚗' }, { label: 'Forklift', icon: '🏗️' }, { label: 'HSE Induction', icon: '🛡️' }], lang: 'FR' },
    { id: '2', matricule: 'MAT-203176', name: 'Jean Kabeya', companyId: 'c1', status: 'none', count: 0, permits: [], lang: 'FR' },
    { id: '3', matricule: 'MAT-203075', name: 'Sarah Mbiya', companyId: 'c4', status: 'warning', count: 1, permits: [{ label: 'HSE Expert', icon: '🛡️' }], lang: 'EN' },
    { id: '4', matricule: 'MAT-203126', name: 'Moise Tshibangu', companyId: 'c5', status: 'valid', count: 2, permits: [{ label: 'Technician', icon: '🔧' }, { label: 'Crane Operator', icon: '🏗️' }], lang: 'FR' },
    { id: '5', matricule: 'EPS-001', name: 'Pierre Lunda', companyId: 'c2', status: 'valid', count: 2, permits: [{ label: 'Electrical', icon: '⚡' }, { label: 'HSE Induction', icon: '🛡️' }], lang: 'EN' },
    { id: '6', matricule: 'NB-045', name: 'Marie Kasongo', companyId: 'c3', status: 'valid', count: 1, permits: [{ label: 'Heavy Vehicle', icon: '🚚' }], lang: 'CN' },
];

// ═══════════════════════════════════════════════════════════════════════
// QR CODE COMPONENT (SVG)
// ═══════════════════════════════════════════════════════════════════════
const QRCodeSVG = ({ agentId, size = 80 }: { agentId: string; size?: number }) => {
    // Simple QR-like pattern (visual representation)
    const pattern = agentId.split('').map((c, i) => (c.charCodeAt(0) + i) % 2);
    const gridSize = 8;

    return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-lg">
            <rect width="100" height="100" fill="white" />
            {/* Corner squares */}
            <rect x="5" y="5" width="25" height="25" fill="#1e293b" />
            <rect x="10" y="10" width="15" height="15" fill="white" />
            <rect x="13" y="13" width="9" height="9" fill="#1e293b" />

            <rect x="70" y="5" width="25" height="25" fill="#1e293b" />
            <rect x="75" y="10" width="15" height="15" fill="white" />
            <rect x="78" y="13" width="9" height="9" fill="#1e293b" />

            <rect x="5" y="70" width="25" height="25" fill="#1e293b" />
            <rect x="10" y="75" width="15" height="15" fill="white" />
            <rect x="13" y="78" width="9" height="9" fill="#1e293b" />

            {/* Data pattern */}
            {pattern.map((bit, i) => (
                <rect
                    key={i}
                    x={35 + (i % 5) * 8}
                    y={35 + Math.floor(i / 5) * 8}
                    width="6"
                    height="6"
                    fill={bit ? "#1e293b" : "#e2e8f0"}
                />
            ))}
        </svg>
    );
};

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function PermitsPage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [search, setSearch] = useState('');
    const [selectedCompany, setSelectedCompany] = useState('all');
    const [selectedAgent, setSelectedAgent] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'agents' | 'designer'>('agents');

    // Badge Designer State
    const [badgeConfig, setBadgeConfig] = useState({
        showMatricule: true,
        showCompany: true,
        showTypes: true,
        showPhoto: true,
        showQR: true,
        selectedCompanyId: 'c1'
    });

    // Auth context for role-based access
    const auth = useAuth();
    const canPrint = auth?.isSuperAdmin || auth?.user?.role === 'SUPERVISOR' || auth?.user?.role === 'ADMIN';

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

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50';
    const card = theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-800';
    const muted = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';

    // Filtered agents
    const filteredAgents = useMemo(() => {
        return PERMITS_DATA.filter(agent => {
            const matchesSearch = agent.name.toLowerCase().includes(search.toLowerCase()) ||
                agent.matricule.toLowerCase().includes(search.toLowerCase());
            const matchesCompany = selectedCompany === 'all' || agent.companyId === selectedCompany;
            return matchesSearch && matchesCompany;
        });
    }, [search, selectedCompany]);

    // Stats
    const stats = useMemo(() => ({
        total: PERMITS_DATA.length,
        valid: PERMITS_DATA.filter(a => a.status === 'valid').length,
        warning: PERMITS_DATA.filter(a => a.status === 'warning').length,
        none: PERMITS_DATA.filter(a => a.status === 'none').length,
    }), []);

    const getCompanyName = (id: string) => COMPANIES.find(c => c.id === id)?.name || id;
    const getCompanyLogo = (id: string) => COMPANIES.find(c => c.id === id)?.logo || '🏢';

    return (
        <div className={`min-h-screen ${bg} font-sans transition-colors duration-300`}>
            {/* DRAFT WATERMARK for non-authorized users */}
            {!canPrint && (
                <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center opacity-[0.03]">
                    <span className="text-[200px] font-black text-slate-500 rotate-[-30deg] select-none">DRAFT</span>
                </div>
            )}

            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-40 px-8 py-4 border-b backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'}`}>
                <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-lg">
                            <FileBadge size={24} />
                        </div>
                        <div>
                            <h1 className={`text-xl font-black ${text}`}>{t.title}</h1>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${muted}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Role Badge */}
                        {!canPrint ? (
                            <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/20 border border-amber-500/30 rounded-xl">
                                <Eye size={14} className="text-amber-400" />
                                <span className="text-[10px] font-black text-amber-400 uppercase">{t.viewOnly}</span>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-xl">
                                <Shield size={14} className="text-green-400" />
                                <span className="text-[10px] font-black text-green-400 uppercase">Admin</span>
                            </div>
                        )}

                        {/* Language Selector */}
                        <div className={`flex items-center gap-1 p-1 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            {(['FR', 'EN', 'CN'] as const).map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setLang(l)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${lang === l
                                            ? 'bg-indigo-600 text-white shadow-lg'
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

                        {/* Action Buttons - Only for authorized users */}
                        {canPrint && (
                            <>
                                <button className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase transition ${theme === 'dark' ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                                    <Download size={14} /> {t.excelReport}
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg hover:bg-indigo-700 transition">
                                    <FileCheck size={14} /> {t.groupCert}
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-2 mt-4">
                    <button
                        onClick={() => setActiveTab('agents')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition ${activeTab === 'agents'
                                ? 'bg-indigo-600 text-white shadow-lg'
                                : theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                    >
                        <Users size={16} /> {t.agents}
                    </button>
                    {canPrint && (
                        <button
                            onClick={() => setActiveTab('designer')}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition ${activeTab === 'designer'
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                        >
                            <Palette size={16} /> {t.designer}
                        </button>
                    )}
                </div>
            </header>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className={`p-8 transition-all ${selectedAgent ? 'mr-[450px]' : ''}`}>

                {/* ═══ TAB: AGENTS ═══ */}
                {activeTab === 'agents' && (
                    <div className="space-y-6">
                        {/* KPI Bar */}
                        <div className="grid grid-cols-4 gap-4">
                            <div className={`rounded-2xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                                        <Users size={18} className="text-indigo-400" />
                                    </div>
                                    <div>
                                        <p className={`text-2xl font-black ${text}`}>{stats.total}</p>
                                        <p className={`text-[10px] uppercase font-bold ${muted}`}>Total</p>
                                    </div>
                                </div>
                            </div>
                            <div className={`rounded-2xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                                        <CheckCircle2 size={18} className="text-green-400" />
                                    </div>
                                    <div>
                                        <p className={`text-2xl font-black text-green-400`}>{stats.valid}</p>
                                        <p className={`text-[10px] uppercase font-bold ${muted}`}>{t.valid}</p>
                                    </div>
                                </div>
                            </div>
                            <div className={`rounded-2xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                        <AlertTriangle size={18} className="text-amber-400" />
                                    </div>
                                    <div>
                                        <p className={`text-2xl font-black text-amber-400`}>{stats.warning}</p>
                                        <p className={`text-[10px] uppercase font-bold ${muted}`}>Expiring</p>
                                    </div>
                                </div>
                            </div>
                            <div className={`rounded-2xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                                        <XCircle size={18} className="text-red-400" />
                                    </div>
                                    <div>
                                        <p className={`text-2xl font-black text-red-400`}>{stats.none}</p>
                                        <p className={`text-[10px] uppercase font-bold ${muted}`}>0 {t.valid}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="flex gap-4">
                            <div className={`flex-1 relative rounded-2xl border ${card}`}>
                                <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${muted}`} size={18} />
                                <input
                                    type="text"
                                    placeholder={t.search}
                                    className={`w-full pl-14 pr-6 py-4 bg-transparent rounded-2xl font-bold outline-none ${text}`}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className={`flex items-center gap-3 px-5 rounded-2xl border ${card}`}>
                                <Building2 size={16} className={muted} />
                                <select
                                    className={`bg-transparent py-4 font-black text-sm outline-none cursor-pointer ${text}`}
                                    value={selectedCompany}
                                    onChange={(e) => setSelectedCompany(e.target.value)}
                                >
                                    <option value="all">{t.allCompanies}</option>
                                    {COMPANIES.map(c => (
                                        <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Agents Table */}
                        <div className={`rounded-3xl border overflow-hidden ${card}`}>
                            <table className="w-full text-left">
                                <thead className={`border-b ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                                    <tr className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>
                                        <th className="px-6 py-4">{t.matricule}</th>
                                        <th className="px-6 py-4">{t.identity}</th>
                                        <th className="px-6 py-4">{t.company}</th>
                                        <th className="px-6 py-4">{t.activeTypes}</th>
                                        <th className="px-6 py-4 text-center">{t.status}</th>
                                        <th className="px-6 py-4 text-center">{t.qrVerify}</th>
                                        <th className="px-6 py-4 text-right">{t.actions}</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                    {filteredAgents.map((agent) => (
                                        <tr
                                            key={agent.id}
                                            onClick={() => setSelectedAgent(agent)}
                                            className={`cursor-pointer transition ${theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-indigo-50/50'}`}
                                        >
                                            <td className={`px-6 py-5 font-mono text-xs ${muted}`}>{agent.matricule}</td>
                                            <td className={`px-6 py-5 font-black ${text}`}>{agent.name}</td>
                                            <td className="px-6 py-5">
                                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl text-[10px] font-black ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                                                    {getCompanyLogo(agent.companyId)} {getCompanyName(agent.companyId)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex gap-1">
                                                    {agent.permits?.map((p: any, i: number) => (
                                                        <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-sm ${theme === 'dark' ? 'bg-slate-700' : 'bg-white border border-slate-200'}`} title={p.label}>
                                                            {p.icon}
                                                        </div>
                                                    ))}
                                                    {agent.permits?.length === 0 && <span className={`text-xs ${muted}`}>—</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-block px-4 py-1.5 rounded-full text-[10px] font-black uppercase ${agent.status === 'valid'
                                                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                        : agent.status === 'warning'
                                                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                                                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                    }`}>
                                                    {agent.count} {t.valid}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <div className="flex justify-center">
                                                    <QRCodeSVG agentId={agent.id} size={40} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Eye size={18} className={`ml-auto ${muted} hover:text-indigo-400 transition`} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: BADGE DESIGNER ═══ */}
                {activeTab === 'designer' && canPrint && (
                    <div className="grid grid-cols-2 gap-8">
                        {/* Configuration Panel */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black mb-6 flex items-center gap-2 ${text}`}>
                                <Settings size={20} className="text-indigo-400" />
                                Configuration Template
                            </h3>

                            {/* Company Selection */}
                            <div className="mb-6">
                                <label className={`block text-[10px] font-black uppercase mb-2 ${muted}`}>{t.logoConfig}</label>
                                <select
                                    value={badgeConfig.selectedCompanyId}
                                    onChange={(e) => setBadgeConfig({ ...badgeConfig, selectedCompanyId: e.target.value })}
                                    className={`w-full p-4 rounded-xl border font-bold ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                                >
                                    {COMPANIES.map(c => (
                                        <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Field Toggles */}
                            <div className="space-y-3">
                                <label className={`block text-[10px] font-black uppercase mb-2 ${muted}`}>{t.fieldsConfig}</label>
                                {[
                                    { key: 'showMatricule', label: 'Matricule', icon: '🔢' },
                                    { key: 'showCompany', label: 'Société', icon: '🏢' },
                                    { key: 'showTypes', label: 'Types Actifs', icon: '📋' },
                                    { key: 'showPhoto', label: 'Photo Agent', icon: '📷' },
                                    { key: 'showQR', label: 'QR Code', icon: '📱' },
                                ].map(field => (
                                    <label key={field.key} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-700' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                                        <span className={`flex items-center gap-3 font-bold ${text}`}>
                                            <span>{field.icon}</span> {field.label}
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={badgeConfig[field.key as keyof typeof badgeConfig] as boolean}
                                            onChange={(e) => setBadgeConfig({ ...badgeConfig, [field.key]: e.target.checked })}
                                            className="w-5 h-5 rounded accent-indigo-600"
                                        />
                                    </label>
                                ))}
                            </div>

                            {/* Sync Indicator */}
                            <div className={`mt-6 p-4 rounded-xl border ${theme === 'dark' ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                <div className="flex items-center gap-2">
                                    <Activity size={14} className="text-green-500 animate-pulse" />
                                    <span className="text-[10px] font-black text-green-500">{t.sync}</span>
                                </div>
                            </div>
                        </div>

                        {/* Badge Preview */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black mb-6 flex items-center gap-2 ${text}`}>
                                <BadgeCheck size={20} className="text-indigo-400" />
                                {t.preview}
                            </h3>

                            {/* Badge Card Preview */}
                            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl text-white aspect-[1.6/1]">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="text-3xl">{COMPANIES.find(c => c.id === badgeConfig.selectedCompanyId)?.logo}</div>
                                    {badgeConfig.showQR && <QRCodeSVG agentId="preview" size={60} />}
                                </div>

                                <div className="space-y-2">
                                    {badgeConfig.showCompany && (
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                            {COMPANIES.find(c => c.id === badgeConfig.selectedCompanyId)?.name}
                                        </p>
                                    )}
                                    <p className="text-xl font-black">Dan Kabeya</p>
                                    {badgeConfig.showMatricule && (
                                        <p className="text-sm font-mono text-indigo-400">MAT-203158</p>
                                    )}
                                </div>

                                {badgeConfig.showTypes && (
                                    <div className="flex gap-2 mt-4">
                                        {['🚗', '🏗️', '🛡️'].map((icon, i) => (
                                            <div key={i} className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-sm">
                                                {icon}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Print Button */}
                            <button className="w-full mt-6 flex items-center justify-center gap-2 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase shadow-lg hover:bg-indigo-700 transition">
                                <Printer size={18} /> {t.printBadge}
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* ═══ SIDE PANEL ═══ */}
            <aside className={`fixed top-0 right-0 h-full w-[450px] shadow-2xl z-40 transform transition-transform duration-500 ${selectedAgent ? 'translate-x-0' : 'translate-x-full'
                } ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'}`}>
                {selectedAgent && (
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className={`p-6 border-b flex justify-between items-center ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg">
                                    {selectedAgent.name.charAt(0)}
                                </div>
                                <div>
                                    <h2 className={`font-black text-lg ${text}`}>{selectedAgent.name}</h2>
                                    <p className="text-[10px] font-mono text-indigo-400">{selectedAgent.matricule}</p>
                                    <p className={`text-[10px] ${muted}`}>{getCompanyName(selectedAgent.companyId)}</p>
                                </div>
                            </div>
                            <button onClick={() => setSelectedAgent(null)} className={`p-2 rounded-full transition ${theme === 'dark' ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-200 text-slate-400'} hover:text-red-500`}>
                                <X size={24} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* QR Code Section */}
                            <div className={`rounded-2xl border p-6 text-center ${card}`}>
                                <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${muted}`}>{t.qrVerify}</h4>
                                <div className="flex justify-center mb-3">
                                    <QRCodeSVG agentId={selectedAgent.id} size={120} />
                                </div>
                                <p className={`text-[10px] ${muted}`}>
                                    Scan → /verify/{selectedAgent.id}
                                </p>
                            </div>

                            {/* Permits */}
                            <div>
                                <h4 className={`text-[10px] font-black uppercase tracking-widest mb-4 ${muted}`}>{t.permits}</h4>
                                <div className="space-y-2">
                                    {selectedAgent.permits?.length > 0 ? selectedAgent.permits.map((p: any, i: number) => (
                                        <div key={i} className={`flex items-center gap-4 p-4 rounded-2xl border ${card}`}>
                                            <span className="text-2xl">{p.icon}</span>
                                            <div className={`flex-1 font-black text-sm ${text}`}>{p.label}</div>
                                            <CheckCircle2 size={18} className="text-green-500" />
                                        </div>
                                    )) : (
                                        <p className={`text-sm italic ${muted}`}>{t.noPermits}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Footer - Print Button */}
                        <div className={`p-6 border-t ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                            {canPrint ? (
                                <button className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-black text-sm uppercase shadow-xl hover:opacity-90 transition">
                                    <Printer size={18} /> {t.printBadge}
                                </button>
                            ) : (
                                <div className="w-full flex items-center justify-center gap-2 py-4 bg-slate-600/50 text-slate-400 rounded-2xl font-black text-sm uppercase cursor-not-allowed">
                                    <Lock size={18} /> {t.viewOnly}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
}
