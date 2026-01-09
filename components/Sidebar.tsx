"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
    LayoutDashboard,
    Calendar,
    FileText,
    ClipboardCheck,
    Database,
    IdCard,
    LayoutGrid,
    ShieldCheck,
    GraduationCap,
    UserCheck,
    Users,
    Eye,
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
    Building2
} from 'lucide-react';

// Section definitions avec leurs éléments
const sidebarSections = [
    {
        title: 'Dashboard Global',
        items: [
            { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
            { icon: BarChart3, label: 'Rapports & Stats', href: '/reports' },
        ]
    },
    {
        title: 'Planning & Capacités',
        items: [
            { icon: Calendar, label: 'Planning', href: '/planning' },
            { icon: Target, label: 'Strategic Planning', href: '/strategic-planning' },
            { icon: LayoutGrid, label: 'Stratégie & Matrice', href: '/strategic-matrix' },
            { icon: PieChart, label: 'Skills Matrix', href: '/skills-matrix' },
        ]
    },
    {
        title: 'Opérations Formation',
        items: [
            { icon: GraduationCap, label: 'Formations', href: '/formations' },
            { icon: UserCheck, label: 'Mon Espace', href: '/formateur' },
            { icon: Users, label: 'Trainer Dashboard', href: '/trainer-dashboard' },
            { icon: Eye, label: 'Supervision Formateur', href: '/supervision-formateur' },
            { icon: ClipboardCheck, label: 'Registre (Attendance)', href: '/attendance' },
            { icon: BookOpen, label: 'Librairie', href: '/learning-library' },
        ]
    },
    {
        title: 'Coach HSE',
        items: [
            { icon: ShieldCheck, label: 'Dashboard HSE', href: '/hse/dashboard' },
            { icon: Shield, label: 'HSE Officer', href: '/hse-officer' },
            { icon: Eye, label: 'HSE Supervision', href: '/hse-supervision' },
            { icon: AlertTriangle, label: 'Incidents', href: '/hse/incidents' },
            { icon: Database, label: 'HSE Data', href: '/hse/data' },
        ]
    },
    {
        title: 'Permis & Validité',
        items: [
            { icon: IdCard, label: 'Permis', href: '/permits' },
            { icon: KeyRound, label: 'Policy Engine', href: '/policy-engine' },
        ]
    },
    {
        title: 'Data & Config',
        items: [
            { icon: Database, label: 'Master Data', href: '/master-data' },
            { icon: Archive, label: 'Archive Master', href: '/archive-master' },
            { icon: FileText, label: 'Internal Details', href: '/internal-details' },
            { icon: Settings, label: 'Settings', href: '/settings' },
        ]
    },
    {
        title: 'Administration',
        items: [
            { icon: Building2, label: 'Super Admin', href: '/super-admin' },
            { icon: Briefcase, label: 'Watchtower', href: '/watchtower' },
            { icon: Loader2, label: 'AssetForce', href: '/watchtower/assetforce' },
            { icon: FileText, label: 'Handover', href: '/watchtower/handover' },
        ]
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [expandedSections, setExpandedSections] = useState<string[]>(
        sidebarSections.map(s => s.title) // Toutes ouvertes par défaut
    );

    const toggleSection = (title: string) => {
        setExpandedSections(prev =>
            prev.includes(title)
                ? prev.filter(t => t !== title)
                : [...prev, title]
        );
    };

    const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

    return (
        <aside className="w-64 bg-slate-900 text-white min-h-screen p-4 flex flex-col fixed left-0 top-0 h-full z-10 overflow-y-auto">
            <div className="mb-6 px-2">
                <h1
                    className="text-xl font-bold text-blue-400 cursor-default select-none"
                    data-zeus-portal
                >
                    SafeEquip Manager
                </h1>
                <p className="text-xs text-slate-500 mt-1">Cockpit de Gestion</p>
            </div>

            <nav className="space-y-1 flex-1">
                {sidebarSections.map((section) => {
                    const isExpanded = expandedSections.includes(section.title);
                    const hasActiveItem = section.items.some(item => isActive(item.href));

                    return (
                        <div key={section.title} className="mb-2">
                            {/* Section Header */}
                            <button
                                onClick={() => toggleSection(section.title)}
                                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors ${hasActiveItem
                                        ? 'text-blue-400 bg-slate-800/50'
                                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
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
                                <div className="mt-1 space-y-0.5 ml-2">
                                    {section.items.map((item) => {
                                        const active = isActive(item.href);
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${active
                                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                                                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                                    }`}
                                            >
                                                <item.icon size={18} />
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

            <div className="border-t border-slate-800 pt-4 mt-4">
                <div className="text-xs text-slate-600 px-4 flex justify-between">
                    <span>v1.3.0</span>
                    <span className="text-emerald-500">● Online</span>
                </div>
            </div>
        </aside>
    );
}