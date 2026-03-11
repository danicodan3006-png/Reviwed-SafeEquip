"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Calendar,
    ClipboardCheck,
    ClipboardList,
    Database,
    IdCard,
    LayoutGrid,
    ShieldCheck,
    GraduationCap,
    UserCheck,
    Users,
    AlertTriangle,
    BookOpen,
    Settings,
    Shield,
    ChevronDown,
    ChevronRight,
    BarChart3,
    Target,
    Archive,
    Briefcase,
    PieChart,
    Loader2,
    KeyRound,
    Bell,
    Crown,
    Zap,
    MapPin,
    Leaf,
    Truck,
    Wallet,
    Globe,
    Sparkles
} from 'lucide-react';
import { useAlerts } from '@/lib/useAlerts';
import { useTenant } from '@/lib/TenantProvider';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { usePermissions } from '@/lib/hooks/usePermissions';

// Section definitions avec leurs éléments et permissions requises
const sidebarSections = [
    {
        title: 'Dashboard Global',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard', permission: null }, // Always visible
            { icon: BarChart3, label: 'Rapports & Stats', href: '/reports', permission: 'reports.hse' },
        ]
    },
    {
        title: 'Planning & Capacités',
        items: [
            { icon: Calendar, label: 'Planning', href: '/planning', permission: 'attendance.view' },
            { icon: PieChart, label: 'Skills Matrix & Planning', href: '/skills-planning', permission: 'training.view' },
        ]
    },
    {
        title: 'Discipline Opérationnelle',
        items: [
            { icon: Zap, label: 'AssetForce', href: '/watchtower/assetforce', permission: 'vme.view' },
            { icon: BarChart3, label: 'Teams KPIs', href: '/teams-kpis', permission: 'attendance.analytics' },
        ]
    },
    {
        title: 'Opérations Formation',
        items: [
            { icon: UserCheck, label: 'Mon Espace', href: '/formateur', permission: 'training.view' },
            { icon: ClipboardCheck, label: 'Registre (Attendance)', href: '/attendance', permission: 'attendance.view' },
        ]
    },
    {
        title: 'Coach HSE',
        items: [
            { icon: ShieldCheck, label: 'Dashboard HSE', href: '/hse/dashboard', permission: 'incident.view' },
            { icon: Shield, label: 'HSE Officer', href: '/hse-officer', permission: 'incident.create' },
            { icon: Leaf, label: 'EnviroGuard', href: '/environment', permission: 'incident.view' },
        ]
    },
    {
        title: 'Autorisation de Travail',
        items: [
            { icon: IdCard, label: 'Permit to Work', href: '/permits', permission: 'permit.view' },
        ]
    },
    {
        title: 'Gestion des Équipements',
        items: [
            { icon: Truck, label: 'Risque et Conformité', href: '/vme', permission: 'vme.view' },
        ]
    },
    {
        title: 'Data & Config',
        items: [
            { icon: Database, label: 'Resources', href: '/resources', permission: 'users.view' },
            { icon: Settings, label: 'Settings', href: '/settings', permission: 'company.view_settings' },
        ]
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { summary } = useAlerts();

    const [expandedSections, setExpandedSections] = useState<string[]>([]); // All collapsed by default
    const [showTenantDropdown, setShowTenantDropdown] = useState(false);
    const [olympeExpanded, setOlympeExpanded] = useState(false); // Collapsed by default

    // Tenant context for Company Selector
    const { currentTenant, isSuperAdmin, allTenants, switchTenant } = useTenant();

    // Permissions hook for role-based UI
    const { hasPermission, userRole, userName, companyName } = usePermissions();

    // Filter sections based on permissions
    const filteredSections = sidebarSections.map(section => ({
        ...section,
        items: section.items.filter(item =>
            !item.permission || hasPermission(item.permission)
        )
    })).filter(section => section.items.length > 0); // Remove empty sections

    // Auto-expand section that contains the active route
    useEffect(() => {
        if (pathname) {
            const activeSection = sidebarSections.find(section => 
                section.items.some(item => isActive(item.href))
            );
            if (activeSection && !expandedSections.includes(activeSection.title)) {
                setExpandedSections(prev => [...prev, activeSection.title]);
            }
        }
    }, [pathname]);

    const toggleSection = (title: string) => {
        setExpandedSections(prev =>
            prev.includes(title)
                ? prev.filter(t => t !== title)
                : [...prev, title]
        );
    };

    const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

    return (
        <aside className="w-72 bg-slate-900 text-white min-h-screen p-4 flex flex-col fixed left-0 top-0 h-full z-10 overflow-y-auto">
            {/* HEADER */}
            <div className="mb-6 px-2">
                <h1 className="text-xl font-bold text-blue-400">
                    SafeEquip Demo
                </h1>
                <p className="text-xs text-slate-500 mt-1">Cockpit de Gestion</p>
            </div>

            {/* 🏢 COMPANY SELECTOR (Super Admin Only) */}
            {isSuperAdmin && allTenants.length > 0 && (
                <div className="mb-4 px-2 relative">
                    <button
                        onClick={() => setShowTenantDropdown(!showTenantDropdown)}
                        className="w-full flex items-center justify-between p-3 bg-gradient-to-r from-blue-900/50 to-indigo-900/50 rounded-xl border border-blue-500/30 hover:border-blue-400/50 transition"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-500/30 rounded-lg flex items-center justify-center">
                                <Database className="text-blue-400" size={16} />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-bold text-blue-300">
                                    {currentTenant?.name || 'Sélectionner'}
                                </p>
                                <p className="text-[9px] text-slate-500">Tenant actif</p>
                            </div>
                        </div>
                        <ChevronDown size={14} className={`text-blue-400 transition-transform ${showTenantDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    {showTenantDropdown && (
                        <div className="absolute left-2 right-2 top-full mt-1 bg-slate-800/95 backdrop-blur-xl border border-slate-700/50 rounded-xl shadow-2xl shadow-black/50 z-50 max-h-48 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                            {allTenants.map(tenant => (
                                <button
                                    key={tenant.id}
                                    onClick={() => {
                                        switchTenant(tenant.id);
                                        setShowTenantDropdown(false);
                                    }}
                                    className={`w-full flex items-center gap-3 p-3 text-left hover:bg-slate-700/50 transition-all duration-150 hover:pl-4 ${currentTenant?.id === tenant.id ? 'bg-blue-500/20 border-l-2 border-blue-400' : ''}`}
                                >
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black ${tenant.type === 'INTERNAL' ? 'bg-blue-500/30 text-blue-400' : 'bg-orange-500/30 text-orange-400'}`}>
                                        {tenant.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-white">{tenant.name}</p>
                                        <p className="text-[9px] text-slate-500">{tenant.type}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* 👑 OLYMPE - SUPER ADMIN ACCESS (Only visible to Super Admin) */}
            {isSuperAdmin && (
                <div className="mb-4 px-2">
                    <button
                        onClick={() => setOlympeExpanded(!olympeExpanded)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${isActive('/watchtower') || isActive('/olympe') || isActive('/treasury')
                            ? 'bg-gradient-to-r from-amber-600 to-amber-500 border-amber-400 text-white shadow-lg shadow-amber-600/30'
                            : 'bg-gradient-to-r from-amber-900/40 to-amber-800/30 border-amber-700/50 text-amber-400 hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-900/30'
                            }`}
                    >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive('/watchtower') || isActive('/olympe') ? 'bg-amber-400/30' : 'bg-amber-500/20'
                            }`}>
                            <Crown className="text-amber-300" size={20} />
                        </div>
                        <div className="flex-1 text-left">
                            <span className="font-bold text-sm">Olympe</span>
                            <p className="text-[10px] opacity-70">Super Admin Portal</p>
                        </div>
                        <ChevronDown size={14} className={`text-amber-300 transition-transform ${olympeExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Olympe Sub-menu */}
                    {olympeExpanded && (
                        <div className="mt-2 ml-4 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200">
                            <Link
                                href="/watchtower"
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${isActive('/watchtower')
                                    ? 'bg-amber-500/30 text-amber-300 font-bold'
                                    : 'text-amber-400/70 hover:bg-amber-500/20 hover:text-amber-300'
                                    }`}
                            >
                                <Zap size={14} />
                                Watchtower
                            </Link>
                            <Link
                                href="/treasury"
                                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${isActive('/treasury')
                                    ? 'bg-amber-500/30 text-amber-300 font-bold'
                                    : 'text-amber-400/70 hover:bg-amber-500/20 hover:text-amber-300'
                                    }`}
                            >
                                <Wallet size={14} />
                                Trésorerie
                            </Link>
                        </div>
                    )}
                </div>
            )}

            {/* 👤 USER PROFILE - Shows for all users */}
            <div className="mb-4 px-2">
                <div className="p-3 bg-gradient-to-r from-blue-900/40 to-indigo-900/30 rounded-xl border border-blue-500/30">
                    {/* User Avatar & Name */}
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-blue-500/30 rounded-full flex items-center justify-center">
                            <span className="text-sm font-black text-blue-300">
                                {userName?.split(' ').map(n => n[0]).join('') || 'U'}
                            </span>
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-white truncate">{userName || 'Utilisateur'}</p>
                            <p className="text-[10px] text-slate-400 truncate">{userRole || 'Rôle'}</p>
                        </div>
                    </div>

                    {/* Company */}
                    <div className="pt-3 border-t border-slate-700/50">
                        <div className="flex items-center gap-2">
                            <Briefcase className="text-blue-400" size={12} />
                            <span className="text-xs text-blue-300 font-medium truncate">{companyName || currentTenant?.name || 'Entreprise'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ALERTS QUICK ACCESS */}
            <div className="mb-4 px-2">
                <Link
                    href="/dashboard"
                    className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/50 hover:border-amber-500/50 transition"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center">
                            <Bell className="text-amber-400" size={16} />
                        </div>
                        <span className="text-sm font-medium text-slate-300">Alertes</span>
                    </div>
                    {summary.total > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${summary.critical > 0
                            ? 'bg-red-500 text-white animate-pulse'
                            : summary.high > 0
                                ? 'bg-amber-500 text-black'
                                : 'bg-blue-500 text-white'
                            }`}>
                            {summary.total}
                        </span>
                    )}
                </Link>
            </div>

            <nav className="space-y-1 flex-1">
                {filteredSections.map((section) => {
                    const isExpanded = expandedSections.includes(section.title);
                    const hasActiveItem = section.items.some(item => isActive(item.href));

                    return (
                        <div key={section.title} className="mb-2">
                            {/* Section Header */}
                            <button
                                onClick={() => toggleSection(section.title)}
                                className={`w-full flex items-center justify-between px-3 py-2.5 text-[11px] font-bold uppercase tracking-wide rounded-lg transition-colors whitespace-nowrap ${hasActiveItem
                                    ? 'text-blue-300 bg-blue-900/40 border-l-2 border-blue-400'
                                    : 'text-slate-400 hover:text-blue-300 hover:bg-slate-800/50'
                                    }`}
                            >
                                <span>{section.title}</span>
                                {isExpanded ? (
                                    <ChevronDown size={14} />
                                ) : (
                                    <ChevronRight size={14} />
                                )}
                            </button>

                            {/* Section Items */}
                            {isExpanded && (
                                <div className="mt-1 space-y-0.5 ml-2 animate-in fade-in slide-in-from-top-1 duration-150">
                                    {section.items.map((item) => {
                                        const active = isActive(item.href);
                                        const ItemIcon = item.icon;
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`sidebar-item group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${active
                                                    ? 'active bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/30'
                                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70 hover:shadow-md hover:shadow-blue-500/10'
                                                    }`}
                                            >
                                                <ItemIcon size={18} className={`icon-hover transition-all duration-200 ${active ? '' : 'group-hover:scale-110 group-hover:text-blue-400'}`} />
                                                <span className="text-sm font-medium">{item.label}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* ASSETFORCE PREMIUM LINK */}
            <div className="border-t border-slate-800 pt-4 mt-4 px-2">
                <Link
                    href="/watchtower/assetforce"
                    className={`relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group ${isActive('/watchtower/assetforce')
                        ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white shadow-lg shadow-purple-500/40'
                        : 'bg-gradient-to-r from-purple-900/30 to-indigo-900/30 border border-purple-500/20 text-purple-300 hover:border-purple-400/50 hover:shadow-lg hover:shadow-purple-500/20'
                        }`}
                >
                    {/* Sparkle decorations */}
                    <Sparkles size={16} className="text-purple-400 group-hover:text-yellow-300 transition-colors" />
                    <span className="text-sm font-bold">AssetForce</span>
                    <div className="ml-auto flex items-center gap-1">
                        <span className="text-[10px] font-black bg-gradient-to-r from-yellow-400 to-amber-500 text-black px-1.5 py-0.5 rounded">PRO</span>
                    </div>
                    {/* Animated glow effect */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Link>
            </div>

            <div className="border-t border-slate-800 pt-4 mt-4">
                {/* Language Switcher */}
                <div className="px-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Globe size={14} className="text-slate-500" />
                        <span className="text-xs text-slate-500 font-medium">Langue</span>
                    </div>
                    <LanguageSwitcher variant="buttons" />
                </div>

                <div className="text-xs text-slate-600 px-4 flex justify-between items-center">
                    <span className="font-mono">v1.4.1</span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50"></span>
                        <span className="text-emerald-400">Online</span>
                    </span>
                </div>
            </div>
        </aside>
    );
}