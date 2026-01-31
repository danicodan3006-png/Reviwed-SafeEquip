"use client";

import React, { useState, useEffect } from 'react';
import {
    Settings, Palette, Users, Shield, UserPlus, Save, Upload,
    Sun, Moon, Globe, Activity, Clock, AlertTriangle, CheckCircle2,
    Trash2, Edit, Eye, Mail, Key, Building2, FileCheck, History,
    Bell, Lock, RefreshCw, Download, Zap, X, Loader2, Plus, Crown, ChevronRight
} from 'lucide-react';
import { getAgents } from '@/lib/actions/hr';
import RoleModal from '@/components/roles/RoleModal';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { AccessLevel } from '@prisma/client';

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Configuration',
        subtitle: 'Réglages Système Centralisés',
        tabs: { branding: 'Branding', users: 'Utilisateurs', logs: 'Journal de Bord', system: 'Système' },
        logo: 'Logo Entreprise',
        uploadLogo: 'Uploader Logo',
        colorPalette: 'Palette de Couleurs',
        primaryColor: 'Couleur Principale',
        accentColor: 'Couleur Accent',
        theme: 'Thème',
        inviteUser: 'Inviter Utilisateur',
        email: 'Email',
        role: 'Rôle',
        status: 'Statut',
        actions: 'Actions',
        active: 'Actif',
        pending: 'En attente',
        blocked: 'Bloqué',
        admin: 'Administrateur',
        supervisor: 'Superviseur',
        dataclerk: 'DataClerk',
        viewer: 'Viewer',
        activityLog: 'Journal d\'Activité',
        timestamp: 'Date/Heure',
        user: 'Utilisateur',
        action: 'Action',
        target: 'Cible',
        save: 'Enregistrer',
        cancel: 'Annuler',
        syncStatus: 'Sync Active',
    },
    EN: {
        title: 'Configuration',
        subtitle: 'Centralized System Settings',
        tabs: { branding: 'Branding', users: 'Users', logs: 'Activity Log', system: 'System' },
        logo: 'Company Logo',
        uploadLogo: 'Upload Logo',
        colorPalette: 'Color Palette',
        primaryColor: 'Primary Color',
        accentColor: 'Accent Color',
        theme: 'Theme',
        inviteUser: 'Invite User',
        email: 'Email',
        role: 'Role',
        status: 'Status',
        actions: 'Actions',
        active: 'Active',
        pending: 'Pending',
        blocked: 'Blocked',
        admin: 'Administrator',
        supervisor: 'Supervisor',
        dataclerk: 'DataClerk',
        viewer: 'Viewer',
        activityLog: 'Activity Log',
        timestamp: 'Timestamp',
        user: 'User',
        action: 'Action',
        target: 'Target',
        save: 'Save',
        cancel: 'Cancel',
        syncStatus: 'Sync Active',
    },
    CN: {
        title: '配置',
        subtitle: '集中系统设置',
        tabs: { branding: '品牌', users: '用户', logs: '活动日志', system: '系统' },
        logo: '公司标志',
        uploadLogo: '上传标志',
        colorPalette: '调色板',
        primaryColor: '主色',
        accentColor: '强调色',
        theme: '主题',
        inviteUser: '邀请用户',
        email: '电子邮件',
        role: '角色',
        status: '状态',
        actions: '操作',
        active: '活跃',
        pending: '待定',
        blocked: '已封锁',
        admin: '管理员',
        supervisor: '主管',
        dataclerk: '数据员',
        viewer: '查看者',
        activityLog: '活动日志',
        timestamp: '时间戳',
        user: '用户',
        action: '操作',
        target: '目标',
        save: '保存',
        cancel: '取消',
        syncStatus: '同步激活',
    }
};

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════
type TabId = 'BRANDING' | 'USERS' | 'ROLES' | 'LOGS' | 'SYSTEM';
type UserRole = 'ADMIN' | 'SUPERVISOR' | 'DATACLERK' | 'VIEWER';
type UserStatus = 'ACTIVE' | 'PENDING' | 'BLOCKED';

interface AppUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    avatar: string;
    invitedAt: string;
}

interface ActivityLog {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    target: string;
    type: 'SUCCESS' | 'WARNING' | 'INFO';
}

// ═══════════════════════════════════════════════════════════════════════
// INITIAL DATA (sera remplacé par DB)
// ═══════════════════════════════════════════════════════════════════════
const INITIAL_USERS: AppUser[] = [];

const INITIAL_LOGS: ActivityLog[] = [
    { id: 'l1', timestamp: '2026-01-03 09:15', user: 'System', action: 'Permis Imprimé', target: 'MAT-203158', type: 'SUCCESS' },
    { id: 'l2', timestamp: '2026-01-03 08:45', user: 'System', action: 'Agent Ajouté', target: 'MAT-203201', type: 'INFO' },
];

const COLOR_PALETTES = [
    { id: 'indigo', name: 'Indigo', primary: '#6366f1', accent: '#818cf8' },
    { id: 'blue', name: 'Blue', primary: '#3b82f6', accent: '#60a5fa' },
    { id: 'emerald', name: 'Emerald', primary: '#10b981', accent: '#34d399' },
    { id: 'amber', name: 'Amber', primary: '#f59e0b', accent: '#fbbf24' },
    { id: 'rose', name: 'Rose', primary: '#f43f5e', accent: '#fb7185' },
    { id: 'purple', name: 'Purple', primary: '#a855f7', accent: '#c084fc' },
];

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function SettingsPage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [activeTab, setActiveTab] = useState<TabId>('BRANDING');
    const [hasChanges, setHasChanges] = useState(false);
    const [loading, setLoading] = useState(true);

    // Branding state
    const [selectedPalette, setSelectedPalette] = useState('indigo');
    const [logo, setLogo] = useState<string | null>(null);

    // User management state - chargé depuis DB
    const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
    const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_LOGS);
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [newInvite, setNewInvite] = useState({ email: '', role: 'VIEWER' as UserRole });

    // Roles management state
    const [roles, setRoles] = useState<any[]>([]);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
    const [editingRole, setEditingRole] = useState<any>(null);
    const { session, hasPermission } = usePermissions();
    const companyId = session?.companyId;

    // Load settings and users from DB
    useEffect(() => {
        const loadData = async () => {
            // Load local settings
            if (typeof window !== 'undefined') {
                const savedLang = localStorage.getItem('safeequip_language') as any;
                const savedTheme = localStorage.getItem('safeequip_theme') as any;
                const savedPalette = localStorage.getItem('safeequip_palette');
                if (savedLang) setLang(savedLang);
                if (savedTheme) setTheme(savedTheme);
                if (savedPalette) setSelectedPalette(savedPalette);
            }

            // Load users from HR Portal
            try {
                const agentsData = await getAgents(undefined, undefined, 50); // Top 50 agents
                const transformedUsers: AppUser[] = agentsData.map((agent: any) => ({
                    id: agent.id,
                    name: `${agent.firstName} ${agent.lastName}`,
                    email: agent.email || `${agent.firstName.toLowerCase()}.${agent.lastName.toLowerCase()}@company.com`,
                    role: agent.function?.includes('HSE') ? 'SUPERVISOR' :
                        agent.function?.includes('Chef') ? 'ADMIN' :
                            agent.function?.includes('Superviseur') ? 'SUPERVISOR' : 'VIEWER',
                    status: agent.status === 'ACTIVE' ? 'ACTIVE' : 'BLOCKED',
                    avatar: agent.firstName.charAt(0).toUpperCase(),
                    invitedAt: agent.hireDate?.split('T')[0] || agent.createdAt?.split('T')[0] || '2025-01-01',
                }));

                if (transformedUsers.length > 0) {
                    setUsers(transformedUsers);
                }
            } catch (error) {
                console.error('Error loading users:', error);
            }

            // Load roles for Roles tab
            if (companyId) {
                try {
                    const rolesResponse = await fetch(`/api/roles/list?companyId=${companyId}`);
                    const rolesData = await rolesResponse.json();
                    if (rolesData.success) {
                        setRoles(rolesData.roles);
                    }

                    const permsResponse = await fetch('/api/permissions/list');
                    const permsData = await permsResponse.json();
                    if (permsData.success) {
                        setPermissions(permsData.permissions);
                    }
                } catch (error) {
                    console.error('Error loading roles:', error);
                }
            }

            setLoading(false);
        };
        loadData();
    }, []);

    const t = TRANSLATIONS[lang];

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50';
    const card = theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-800';
    const muted = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
    const input = theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-slate-200 text-slate-800';

    // Save settings
    const saveSettings = () => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('safeequip_palette', selectedPalette);
            setHasChanges(false);
        }
    };

    // Invite user
    const inviteUser = () => {
        const newUser: AppUser = {
            id: `u${Date.now()}`,
            name: newInvite.email.split('@')[0],
            email: newInvite.email,
            role: newInvite.role,
            status: 'PENDING',
            avatar: newInvite.email.charAt(0).toUpperCase(),
            invitedAt: new Date().toISOString().split('T')[0],
        };
        setUsers([...users, newUser]);
        setShowInviteModal(false);
        setNewInvite({ email: '', role: 'VIEWER' });
    };

    // Toggle user status
    const toggleUserStatus = (userId: string) => {
        setUsers(users.map(u => u.id === userId ? {
            ...u,
            status: u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
        } : u));
    };

    // Tab config
    const TABS: { id: TabId; label: string; icon: any }[] = [
        { id: 'BRANDING', label: t.tabs.branding, icon: Palette },
        { id: 'USERS', label: t.tabs.users, icon: Users },
        { id: 'ROLES', label: 'Rôles', icon: Shield },
        { id: 'LOGS', label: t.tabs.logs, icon: History },
        { id: 'SYSTEM', label: t.tabs.system, icon: Settings },
    ];

    // Role badge color
    const getRoleBadge = (role: UserRole) => {
        switch (role) {
            case 'ADMIN': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            case 'SUPERVISOR': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'DATACLERK': return 'bg-green-500/20 text-green-400 border-green-500/30';
            default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };

    // Status badge color
    const getStatusBadge = (status: UserStatus) => {
        switch (status) {
            case 'ACTIVE': return 'bg-green-500/20 text-green-400';
            case 'PENDING': return 'bg-amber-500/20 text-amber-400 animate-pulse';
            case 'BLOCKED': return 'bg-red-500/20 text-red-400';
        }
    };

    return (
        <div className={`min-h-screen ${bg} font-sans transition-colors duration-300`}>
            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-40 px-8 py-4 border-b backdrop-blur-sm ${theme === 'dark' ? 'bg-slate-900/95 border-slate-700' : 'bg-white/95 border-slate-200'
                }`}>
                <div className="flex justify-between items-center max-w-[1400px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-slate-600 to-slate-700 text-white rounded-2xl shadow-lg">
                            <Settings size={24} />
                        </div>
                        <div>
                            <h1 className={`text-xl font-black ${text}`}>{t.title}</h1>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${muted}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Sync Indicator */}
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${theme === 'dark' ? 'bg-green-500/20 border border-green-500/30' : 'bg-green-50 border border-green-200'
                            }`}>
                            <Activity size={14} className="text-green-500 animate-pulse" />
                            <span className="text-[10px] font-black text-green-500">{t.syncStatus}</span>
                        </div>

                        {/* Language Selector */}
                        <div className={`flex items-center gap-1 p-1 rounded-xl ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            {(['FR', 'EN', 'CN'] as const).map((l) => (
                                <button
                                    key={l}
                                    onClick={() => setLang(l)}
                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${lang === l
                                        ? 'bg-slate-600 text-white shadow-lg'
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
                                onClick={saveSettings}
                                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg hover:bg-emerald-500 transition"
                            >
                                <Save size={14} /> {t.save}
                            </button>
                        )}
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-2 mt-4 max-w-[1400px] mx-auto">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-black transition ${activeTab === tab.id
                                ? 'bg-slate-600 text-white shadow-lg'
                                : theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                }`}
                        >
                            <tab.icon size={16} /> {tab.label}
                        </button>
                    ))}
                </div>
            </header>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="p-8 max-w-[1400px] mx-auto space-y-6">

                {/* ═══ TAB: BRANDING ═══ */}
                {activeTab === 'BRANDING' && (
                    <div className="grid grid-cols-2 gap-6">
                        {/* Logo Upload */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 mb-6 ${text}`}>
                                <Building2 size={20} className="text-indigo-400" />
                                {t.logo}
                            </h3>
                            <div className={`border-2 border-dashed rounded-2xl p-8 text-center ${theme === 'dark' ? 'border-slate-600 bg-slate-800/30' : 'border-slate-300 bg-slate-50'
                                }`}>
                                {logo ? (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                                            <span className="text-4xl">🏭</span>
                                        </div>
                                        <button className="text-xs text-red-400 font-bold hover:underline" onClick={() => setLogo(null)}>
                                            Supprimer
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <Upload size={32} className={`mx-auto mb-3 ${muted}`} />
                                        <p className={`text-sm font-bold ${text}`}>Glisser ou cliquer pour uploader</p>
                                        <p className={`text-[10px] ${muted}`}>PNG, JPG jusqu'à 2MB</p>
                                        <button
                                            onClick={() => setLogo('demo')}
                                            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition"
                                        >
                                            {t.uploadLogo}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Color Palette */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 mb-6 ${text}`}>
                                <Palette size={20} className="text-indigo-400" />
                                {t.colorPalette}
                            </h3>
                            <div className="grid grid-cols-3 gap-3">
                                {COLOR_PALETTES.map(palette => (
                                    <button
                                        key={palette.id}
                                        onClick={() => { setSelectedPalette(palette.id); setHasChanges(true); }}
                                        className={`p-4 rounded-2xl border-2 transition ${selectedPalette === palette.id
                                            ? 'border-white shadow-lg'
                                            : 'border-transparent opacity-70 hover:opacity-100'
                                            }`}
                                        style={{ background: `linear-gradient(135deg, ${palette.primary}, ${palette.accent})` }}
                                    >
                                        <p className="text-white font-black text-sm">{palette.name}</p>
                                        <div className="flex gap-1 mt-2">
                                            <div className="w-4 h-4 rounded-full bg-white/30" />
                                            <div className="w-4 h-4 rounded-full bg-white/20" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ═══ TAB: USERS ═══ */}
                {activeTab === 'USERS' && (
                    <div className={`rounded-3xl border overflow-hidden ${card}`}>
                        <div className={`px-6 py-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                <Users size={20} className="text-indigo-400" />
                                Gestion des Utilisateurs
                            </h3>
                            <button
                                onClick={() => setShowInviteModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black hover:bg-indigo-700 transition"
                            >
                                <UserPlus size={14} /> {t.inviteUser}
                            </button>
                        </div>
                        <table className="w-full">
                            <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                <tr className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>
                                    <th className="px-6 py-4 text-left">Utilisateur</th>
                                    <th className="px-6 py-4 text-left">{t.email}</th>
                                    <th className="px-6 py-4 text-center">{t.role}</th>
                                    <th className="px-6 py-4 text-center">{t.status}</th>
                                    <th className="px-6 py-4 text-right">{t.actions}</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                {users.map(user => (
                                    <tr key={user.id} className={`transition ${theme === 'dark' ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50'}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center font-black text-indigo-400">
                                                    {user.avatar}
                                                </div>
                                                <p className={`font-black ${text}`}>{user.name}</p>
                                            </div>
                                        </td>
                                        <td className={`px-6 py-4 text-sm ${muted}`}>{user.email}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black border ${getRoleBadge(user.role)}`}>
                                                {t[user.role.toLowerCase() as keyof typeof t] || user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black ${getStatusBadge(user.status)}`}>
                                                {t[user.status.toLowerCase() as keyof typeof t] || user.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                                    <Edit size={14} className={muted} />
                                                </button>
                                                <button
                                                    onClick={() => toggleUserStatus(user.id)}
                                                    className={`p-2 rounded-lg ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}
                                                >
                                                    {user.status === 'BLOCKED' ? (
                                                        <CheckCircle2 size={14} className="text-green-400" />
                                                    ) : (
                                                        <Lock size={14} className="text-red-400" />
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ═══ TAB: ROLES ═══ */}
                {activeTab === 'ROLES' && (
                    <div className="space-y-6">
                        {/* Header Stats */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className={`rounded-3xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <Shield className="text-blue-400" size={20} />
                                    <div>
                                        <p className={`text-2xl font-black ${text}`}>{roles.length}</p>
                                        <p className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>Rôles Totaux</p>
                                    </div>
                                </div>
                            </div>
                            <div className={`rounded-3xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <Crown className="text-amber-400" size={20} />
                                    <div>
                                        <p className={`text-2xl font-black ${text}`}>
                                            {roles.filter((r: any) => r.isDefault).length}
                                        </p>
                                        <p className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>Rôles par Défaut</p>
                                    </div>
                                </div>
                            </div>
                            <div className={`rounded-3xl border p-4 ${card}`}>
                                <div className="flex items-center gap-3">
                                    <Users className="text-green-400" size={20} />
                                    <div>
                                        <p className={`text-2xl font-black ${text}`}>
                                            {roles.reduce((sum: number, r: any) => sum + (r._count?.users || 0), 0)}
                                        </p>
                                        <p className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>Utilisateurs Assignés</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Create Button */}
                        {(hasPermission('roles.create') || hasPermission('roles.update')) && (
                            <div className="flex justify-end">
                                <button
                                    onClick={() => setShowCreateRoleModal(true)}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-200 font-black text-sm"
                                >
                                    <Plus size={18} />
                                    Créer un Rôle
                                </button>
                            </div>
                        )}

                        {/* Roles Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {roles.map((role: any) => (
                                <RoleCardInline
                                    key={role.id}
                                    role={role}
                                    theme={theme}
                                    onEdit={() => setEditingRole(role)}
                                    onDelete={async (roleId: string) => {
                                        if (!confirm('Êtes-vous sûr de vouloir supprimer ce rôle ?')) return;
                                        try {
                                            const response = await fetch('/api/roles/delete', {
                                                method: 'DELETE',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ id: roleId }),
                                            });
                                            const data = await response.json();
                                            if (data.success) {
                                                // Reload roles
                                                const rolesResponse = await fetch(`/api/roles/list?companyId=${companyId}`);
                                                const rolesData = await rolesResponse.json();
                                                if (rolesData.success) {
                                                    setRoles(rolesData.roles);
                                                }
                                            }
                                        } catch (error) {
                                            console.error('Error deleting role:', error);
                                        }
                                    }}
                                />
                            ))}
                        </div>

                        {/* Empty State */}
                        {roles.length === 0 && (
                            <div className={`text-center py-16 rounded-3xl border ${card}`}>
                                <Shield className={`mx-auto mb-4 ${muted}`} size={48} />
                                <h3 className={`text-xl font-black ${text} mb-2`}>Aucun rôle</h3>
                                <p className={muted}>Créez votre premier rôle pour commencer</p>
                            </div>
                        )}

                        {/* Role Modals */}
                        <RoleModal
                            isOpen={showCreateRoleModal}
                            onClose={() => setShowCreateRoleModal(false)}
                            onSave={async (roleData: any) => {
                                try {
                                    const response = await fetch('/api/roles/list', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            ...roleData,
                                            companyId,
                                        }),
                                    });
                                    const data = await response.json();
                                    if (data.success) {
                                        // Reload roles
                                        const rolesResponse = await fetch(`/api/roles/list?companyId=${companyId}`);
                                        const rolesData = await rolesResponse.json();
                                        if (rolesData.success) {
                                            setRoles(rolesData.roles);
                                        }
                                        setShowCreateRoleModal(false);
                                    }
                                } catch (error) {
                                    console.error('Error creating role:', error);
                                }
                            }}
                            permissions={permissions}
                            companyId={companyId || ''}
                        />

                        <RoleModal
                            isOpen={!!editingRole}
                            onClose={() => setEditingRole(null)}
                            onSave={async (roleData: any) => {
                                if (!editingRole) return;
                                try {
                                    const response = await fetch('/api/roles/update', {
                                        method: 'PUT',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            id: editingRole.id,
                                            ...roleData,
                                        }),
                                    });
                                    const data = await response.json();
                                    if (data.success) {
                                        // Reload roles
                                        const rolesResponse = await fetch(`/api/roles/list?companyId=${companyId}`);
                                        const rolesData = await rolesResponse.json();
                                        if (rolesData.success) {
                                            setRoles(rolesData.roles);
                                        }
                                        setEditingRole(null);
                                    }
                                } catch (error) {
                                    console.error('Error updating role:', error);
                                }
                            }}
                            existingRole={editingRole}
                            permissions={permissions}
                            companyId={companyId || ''}
                        />
                    </div>
                )}

                {/* ═══ TAB: ACTIVITY LOGS ═══ */}
                {activeTab === 'LOGS' && (
                    <div className={`rounded-3xl border overflow-hidden ${card}`}>
                        <div className={`px-6 py-4 border-b flex justify-between items-center ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 ${text}`}>
                                <History size={20} className="text-indigo-400" />
                                {t.activityLog} - Permis & Validité
                            </h3>
                            <button className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                                }`}>
                                <Download size={14} /> Export CSV
                            </button>
                        </div>
                        <table className="w-full">
                            <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                <tr className={`text-[10px] font-black uppercase tracking-widest ${muted}`}>
                                    <th className="px-6 py-4 text-left">{t.timestamp}</th>
                                    <th className="px-6 py-4 text-left">{t.user}</th>
                                    <th className="px-6 py-4 text-left">{t.action}</th>
                                    <th className="px-6 py-4 text-left">{t.target}</th>
                                    <th className="px-6 py-4 text-center">Type</th>
                                </tr>
                            </thead>
                            <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                {activityLogs.map(log => (
                                    <tr key={log.id} className={`transition ${theme === 'dark' ? 'hover:bg-slate-700/30' : 'hover:bg-slate-50'}`}>
                                        <td className={`px-6 py-4 text-sm font-mono ${muted}`}>
                                            <div className="flex items-center gap-2">
                                                <Clock size={12} />
                                                {log.timestamp}
                                            </div>
                                        </td>
                                        <td className={`px-6 py-4 font-bold ${text}`}>{log.user}</td>
                                        <td className={`px-6 py-4 ${text}`}>{log.action}</td>
                                        <td className="px-6 py-4">
                                            <span className={`font-mono text-sm ${muted}`}>{log.target}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {log.type === 'SUCCESS' && <CheckCircle2 size={18} className="mx-auto text-green-400" />}
                                            {log.type === 'WARNING' && <AlertTriangle size={18} className="mx-auto text-amber-400" />}
                                            {log.type === 'INFO' && <Activity size={18} className="mx-auto text-blue-400" />}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ═══ TAB: SYSTEM ═══ */}
                {activeTab === 'SYSTEM' && (
                    <div className="grid grid-cols-2 gap-6">
                        {/* System Info */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 mb-6 ${text}`}>
                                <Settings size={20} className="text-indigo-400" />
                                Informations Système
                            </h3>
                            <div className="space-y-4">
                                <div className={`flex justify-between p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                    <span className={muted}>Version</span>
                                    <span className={`font-black ${text}`}>v2.1.0</span>
                                </div>
                                <div className={`flex justify-between p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                    <span className={muted}>Environnement</span>
                                    <span className="font-black text-green-400">Production</span>
                                </div>
                                <div className={`flex justify-between p-4 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                    <span className={muted}>Dernière Sync</span>
                                    <span className={`font-black ${text}`}>{new Date().toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <h3 className={`text-lg font-black flex items-center gap-2 mb-6 ${text}`}>
                                <Zap size={20} className="text-indigo-400" />
                                Actions Rapides
                            </h3>
                            <div className="space-y-3">
                                <button className={`w-full flex items-center gap-3 p-4 rounded-xl transition ${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'
                                    }`}>
                                    <RefreshCw size={18} className="text-blue-400" />
                                    <span className={`font-bold ${text}`}>Forcer Synchronisation</span>
                                </button>
                                <button className={`w-full flex items-center gap-3 p-4 rounded-xl transition ${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700' : 'bg-slate-50 hover:bg-slate-100'
                                    }`}>
                                    <Download size={18} className="text-green-400" />
                                    <span className={`font-bold ${text}`}>Exporter Données</span>
                                </button>
                                <button className={`w-full flex items-center gap-3 p-4 rounded-xl transition ${theme === 'dark' ? 'bg-red-500/10 hover:bg-red-500/20' : 'bg-red-50 hover:bg-red-100'
                                    }`}>
                                    <Trash2 size={18} className="text-red-400" />
                                    <span className="font-bold text-red-400">Purger Cache</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* ═══ INVITE MODAL ═══ */}
            {showInviteModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-md overflow-hidden ${card}`}>
                        <div className={`px-6 py-4 flex justify-between items-center border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <h3 className={`font-black text-lg ${text}`}>{t.inviteUser}</h3>
                            <button onClick={() => setShowInviteModal(false)} className={`p-2 rounded-full ${theme === 'dark' ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                <X size={16} className={muted} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className={`text-[10px] font-black uppercase ${muted}`}>{t.email}</label>
                                <input
                                    type="email"
                                    value={newInvite.email}
                                    onChange={(e) => setNewInvite({ ...newInvite, email: e.target.value })}
                                    placeholder="email@company.com"
                                    className={`w-full mt-1 px-4 py-3 rounded-xl border ${input}`}
                                />
                            </div>
                            <div>
                                <label className={`text-[10px] font-black uppercase ${muted}`}>{t.role}</label>
                                <select
                                    value={newInvite.role}
                                    onChange={(e) => setNewInvite({ ...newInvite, role: e.target.value as UserRole })}
                                    className={`w-full mt-1 px-4 py-3 rounded-xl border ${input}`}
                                >
                                    <option value="ADMIN">{t.admin}</option>
                                    <option value="SUPERVISOR">{t.supervisor}</option>
                                    <option value="DATACLERK">{t.dataclerk}</option>
                                    <option value="VIEWER">{t.viewer}</option>
                                </select>
                            </div>
                        </div>
                        <div className={`px-6 py-4 border-t flex justify-end gap-3 ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                            <button onClick={() => setShowInviteModal(false)} className={`px-4 py-2 rounded-xl text-sm font-bold ${muted}`}>
                                {t.cancel}
                            </button>
                            <button onClick={inviteUser} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-black hover:bg-indigo-700 transition">
                                <Mail size={14} className="inline mr-2" /> Envoyer Invitation
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// RoleCardInline component for settings Roles tab
function RoleCardInline({
    role,
    theme,
    onEdit,
    onDelete,
}: {
    role: any;
    theme: 'dark' | 'light';
    onEdit: () => void;
    onDelete: (roleId: string) => void;
}) {
    const ACCESS_LEVEL_COLORS: Record<string, { color: string; badge: string }> = {
        LEVEL_1A: { color: 'from-purple-600 to-indigo-600', badge: 'bg-purple-500' },
        LEVEL_1B: { color: 'from-purple-600 to-indigo-600', badge: 'bg-purple-500' },
        LEVEL_2A: { color: 'from-blue-600 to-cyan-600', badge: 'bg-blue-500' },
        LEVEL_2B: { color: 'from-blue-600 to-cyan-600', badge: 'bg-blue-500' },
        LEVEL_3A: { color: 'from-cyan-600 to-teal-600', badge: 'bg-cyan-500' },
        LEVEL_3B: { color: 'from-cyan-600 to-teal-600', badge: 'bg-cyan-500' },
        LEVEL_4A: { color: 'from-teal-600 to-green-600', badge: 'bg-teal-500' },
        LEVEL_4B: { color: 'from-teal-600 to-green-600', badge: 'bg-teal-500' },
        LEVEL_5A: { color: 'from-green-600 to-emerald-600', badge: 'bg-green-500' }, LEVEL_5B: { color: 'from-green-600 to-emerald-600', badge: 'bg-green-500' },
        LEVEL_6A: { color: 'from-yellow-600 to-orange-600', badge: 'bg-yellow-500' },
        LEVEL_6B: { color: 'from-yellow-600 to-orange-600', badge: 'bg-yellow-500' },
    };

    const levelInfo = ACCESS_LEVEL_COLORS[role.accessLevel] || ACCESS_LEVEL_COLORS.LEVEL_6B;
    const canManage = !role.isDefault;

    return (
        <div className={`rounded-2xl border p-4 transition hover:shadow-lg ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-blue-500/50' : 'bg-white border-slate-200 hover:border-blue-400'
            }`}>
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                            {role.title}
                        </h4>
                        {role.isDefault && (
                            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[9px] font-black rounded">
                                DEFAULT
                            </span>
                        )}
                    </div>
                    <p className={`text-xs line-clamp-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                        {role.description || 'Aucune description'}
                    </p>
                </div>

                {/* Actions */}
                {canManage && (
                    <div className="flex gap-1">
                        <button
                            onClick={onEdit}
                            className={`p-1.5 rounded-lg transition ${theme === 'dark' ? 'text-blue-400 hover:bg-blue-500/10' : 'text-blue-600 hover:bg-blue-50'
                                }`}
                        >
                            <Edit size={14} />
                        </button>
                        <button
                            onClick={() => onDelete(role.id)}
                            className={`p-1.5 rounded-lg transition ${theme === 'dark' ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'
                                }`}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                )}
            </div>

            {/* Access Level Badge */}
            <div className={`bg-gradient-to-r ${levelInfo.color} rounded-lg p-2.5 mb-3`}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[9px] text-white/70 font-medium">Niveau d'Accès</p>
                        <p className="text-xs font-black text-white">{role.accessLevel}</p>
                    </div>
                    <div className={`${levelInfo.badge} px-2 py-0.5 rounded-full`}>
                        <p className="text-[9px] font-black text-white">
                            {role.accessLevel.startsWith('LEVEL_1') ? 'Executive' :
                                role.accessLevel.startsWith('LEVEL_2') ? 'Management' :
                                    role.accessLevel.startsWith('LEVEL_3') ? 'Operations' :
                                        role.accessLevel.startsWith('LEVEL_4') ? 'Supervision' :
                                            role.accessLevel.startsWith('LEVEL_5') ? 'Technical' : 'Operational'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Users Count */}
            <div className={`flex items-center gap-2 pt-3 border-t ${theme === 'dark' ? 'border-slate-700/50' : 'border-slate-200'
                }`}>
                <Users className={theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} size={14} />
                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                    {role._count?.users || 0} utilisateur{(role._count?.users || 0) > 1 ? 's' : ''}
                </span>
            </div>
        </div>
    );
}

