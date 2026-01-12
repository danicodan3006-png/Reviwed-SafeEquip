"use client";

import React, { useState, useEffect } from 'react';
import {
    Shield, Users, Building2, Key, CheckCircle, XCircle, Clock,
    FileText, DollarSign, AlertTriangle, Search, Filter, Plus,
    ChevronRight, Eye, Edit, Trash2, RefreshCw, Send, Lock, Unlock, Loader2
} from 'lucide-react';
import { getCompanies, getHRStats } from '@/lib/actions/hr';

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const PENDING_ENROLLMENTS = [
    { id: 'ENR-001', company: 'Kibali Gold', contact: 'Jean Mutombo', email: 'j.mutombo@kibali.cd', agents: 250, licenses: { admin: 2, manager: 5, instructor: 10 }, requestedAt: new Date('2026-01-08'), status: 'PENDING' },
    { id: 'ENR-002', company: 'Randgold DRC', contact: 'Marie Kasongo', email: 'm.kasongo@randgold.cd', agents: 180, licenses: { admin: 1, manager: 3, instructor: 6 }, requestedAt: new Date('2026-01-09'), status: 'PENDING' },
    { id: 'ENR-003', company: 'First Quantum', contact: 'Patrick Ilunga', email: 'p.ilunga@fqm.cd', agents: 420, licenses: { admin: 3, manager: 8, instructor: 15 }, requestedAt: new Date('2026-01-10'), status: 'PENDING' },
];

const QUOTE_REQUESTS = [
    { id: 'QT-001', company: 'Glencore Katanga', contact: 'David Kabila', modules: ['HSE', 'Training', 'AssetForce'], agents: 500, status: 'SENT', amount: 45000, sentAt: new Date('2026-01-05') },
    { id: 'QT-002', company: 'ERG Africa', contact: 'Sophie Mwamba', modules: ['HSE', 'Training'], agents: 300, status: 'DRAFT', amount: 28000, sentAt: null },
    { id: 'QT-003', company: 'China Molybdenum', contact: 'Li Wei', modules: ['Full Suite'], agents: 800, status: 'ACCEPTED', amount: 72000, sentAt: new Date('2026-01-02') },
];

const PENDING_PAYMENTS = [
    { id: 'PAY-001', company: 'China Molybdenum', invoice: 'INV-2026-001', amount: 25000, type: 'Deposit', dueDate: new Date('2026-01-15'), status: 'AWAITING' },
    { id: 'PAY-002', company: 'Kibali Gold', invoice: 'INV-2026-002', amount: 15000, type: 'Deployment Fee', dueDate: new Date('2026-01-20'), status: 'AWAITING' },
];

const ACCESS_REQUESTS = [
    { id: 'ACC-001', user: 'Jean Mukendi', company: 'MMG Kinsevere', role: 'Manager', requestedBy: 'Admin Principal', status: 'PENDING' },
    { id: 'ACC-002', user: 'Marie Lunda', company: 'Tenke Fungurume', role: 'Instructor', requestedBy: 'HR Manager', status: 'PENDING' },
];

// ═══════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════

function StatCard({ icon: Icon, label, value, color, subvalue }: any) {
    return (
        <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
                    <Icon className="text-white" size={24} />
                </div>
                <div>
                    <p className="text-2xl font-black text-slate-50">{value}</p>
                    <p className="text-xs text-slate-500 font-bold uppercase">{label}</p>
                    {subvalue && <p className="text-[10px] text-slate-600">{subvalue}</p>}
                </div>
            </div>
        </div>
    );
}

function ActionButton({ icon: Icon, label, onClick, variant = 'primary' }: any) {
    const variants: Record<string, string> = {
        primary: 'bg-blue-600 hover:bg-blue-500 text-white',
        success: 'bg-emerald-600 hover:bg-emerald-500 text-white',
        danger: 'bg-red-600 hover:bg-red-500 text-white',
        warning: 'bg-amber-600 hover:bg-amber-500 text-black',
        ghost: 'bg-slate-700 hover:bg-slate-600 text-slate-300',
    };

    return (
        <button onClick={onClick} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition ${variants[variant]}`}>
            <Icon size={14} />
            {label}
        </button>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function PortailAdminPage() {
    const [activeTab, setActiveTab] = useState<'enrollments' | 'quotes' | 'payments' | 'access'>('enrollments');
    const [loading, setLoading] = useState(true);
    const [dbCompanies, setDbCompanies] = useState<any[]>([]);
    const [dbStats, setDbStats] = useState<any>(null);

    // Load companies from database
    useEffect(() => {
        async function loadData() {
            try {
                const [companies, stats] = await Promise.all([
                    getCompanies(),
                    getHRStats(),
                ]);
                setDbCompanies(companies);
                setDbStats(stats);
                console.log('🏛️ Portail Admin loaded:', { companies: companies.length, stats });
            } catch (error) {
                console.error('Error loading Portail data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Generate enrollments from DB companies
    const dbEnrollments = dbCompanies.map((company, idx) => ({
        id: `ENR-DB-${idx + 1}`,
        company: company.name,
        contact: company.contactPerson || 'Contact principal',
        email: company.email || `contact@${company.name.toLowerCase().replace(/\s/g, '')}.com`,
        agents: company._count?.agents || 0,
        licenses: {
            admin: Math.ceil((company._count?.agents || 0) / 100) || 1,
            manager: Math.ceil((company._count?.agents || 0) / 50) || 1,
            instructor: Math.ceil((company._count?.agents || 0) / 30) || 2
        },
        requestedAt: company.createdAt ? new Date(company.createdAt) : new Date(),
        status: 'ACTIVE',
    }));

    // Combine mock with DB
    const allEnrollments = [...dbEnrollments, ...PENDING_ENROLLMENTS];

    const tabs = [
        { id: 'enrollments', label: 'Clients Actifs & Demandes', icon: Building2, count: allEnrollments.length },
        { id: 'quotes', label: 'Cotations', icon: FileText, count: QUOTE_REQUESTS.filter(q => q.status === 'DRAFT').length },
        { id: 'payments', label: 'Paiements en Attente', icon: DollarSign, count: PENDING_PAYMENTS.length },
        { id: 'access', label: 'Demandes d\'Accès', icon: Key, count: ACCESS_REQUESTS.length },
    ];

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">

            {/* HEADER */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-600/30">
                            <Shield className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-50 tracking-tight">Portail Super Admin</h1>
                            <p className="text-slate-500 text-sm">Gestion des permissions, accès et approbations</p>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
                        <RefreshCw size={16} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* STATS ROW - Mixed DB + Pending */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <StatCard
                    icon={Users}
                    label="Agents Totaux"
                    value={loading ? '...' : (dbStats?.totalAgents || 0)}
                    color="bg-emerald-500"
                    subvalue={`${dbCompanies.length} companies en DB`}
                />
                <StatCard icon={Building2} label="Demandes Enrôlement" value={PENDING_ENROLLMENTS.length} color="bg-blue-500" />
                <StatCard icon={FileText} label="Cotations Draft" value={QUOTE_REQUESTS.filter(q => q.status === 'DRAFT').length} color="bg-purple-500" />
                <StatCard icon={DollarSign} label="Paiements Attendus" value={`$${PENDING_PAYMENTS.reduce((s, p) => s + p.amount, 0).toLocaleString()}`} color="bg-amber-500" />
                <StatCard icon={Key} label="Demandes Accès" value={ACCESS_REQUESTS.length} color="bg-cyan-500" />
            </div>

            {/* TABS */}
            <div className="flex gap-2 mb-6 border-b border-slate-800 pb-4">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${activeTab === tab.id
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                            : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                        {tab.count > 0 && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${activeTab === tab.id ? 'bg-white/20' : 'bg-amber-500 text-black'
                                }`}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* CONTENT */}
            <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">

                {/* ENROLLMENTS TAB */}
                {activeTab === 'enrollments' && (
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-black">Clients Actifs & Demandes ({dbCompanies.length} en DB)</h2>
                            <div className="flex gap-2">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                    <input type="text" placeholder="Rechercher..." className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:border-blue-500" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {allEnrollments.map(enrollment => (
                                <div key={enrollment.id} className={`bg-slate-800/50 rounded-xl p-5 border ${enrollment.status === 'ACTIVE' ? 'border-emerald-500/30' : 'border-slate-700/50'} hover:border-blue-500/30 transition`}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className={`w-12 h-12 ${enrollment.status === 'ACTIVE' ? 'bg-emerald-500/20' : 'bg-blue-500/20'} rounded-xl flex items-center justify-center text-xl font-black ${enrollment.status === 'ACTIVE' ? 'text-emerald-400' : 'text-blue-400'}`}>
                                                {enrollment.company.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-slate-50">{enrollment.company}</h3>
                                                    {enrollment.status === 'ACTIVE' && <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded">ACTIF</span>}
                                                </div>
                                                <p className="text-sm text-slate-400">{enrollment.contact} • {enrollment.email}</p>
                                                <div className="flex gap-3 mt-2">
                                                    <span className="text-xs bg-slate-700 px-2 py-1 rounded">{enrollment.agents} agents</span>
                                                    <span className="text-xs bg-slate-700 px-2 py-1 rounded">{enrollment.licenses.admin}A / {enrollment.licenses.manager}M / {enrollment.licenses.instructor}I</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <span className="text-xs text-slate-500">{enrollment.status === 'ACTIVE' ? 'Inscrit' : 'Demandé'} le {enrollment.requestedAt.toLocaleDateString('fr-FR')}</span>
                                            <div className="flex gap-2">
                                                <ActionButton icon={Eye} label="Voir" variant="ghost" />
                                                {enrollment.status !== 'ACTIVE' && <ActionButton icon={Send} label="Envoyer Cotation" variant="primary" />}
                                                {enrollment.status !== 'ACTIVE' && <ActionButton icon={XCircle} label="Rejeter" variant="danger" />}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* QUOTES TAB */}
                {activeTab === 'quotes' && (
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-black">Cotations & Devis</h2>
                            <ActionButton icon={Plus} label="Nouvelle Cotation" variant="primary" />
                        </div>

                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-xs text-slate-500 uppercase">
                                    <th className="pb-4 px-4">ID</th>
                                    <th className="pb-4">Entreprise</th>
                                    <th className="pb-4">Modules</th>
                                    <th className="pb-4">Agents</th>
                                    <th className="pb-4">Montant</th>
                                    <th className="pb-4">Status</th>
                                    <th className="pb-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {QUOTE_REQUESTS.map(quote => (
                                    <tr key={quote.id} className="border-t border-slate-800 hover:bg-slate-800/30">
                                        <td className="py-4 px-4 text-sm font-mono text-slate-400">{quote.id}</td>
                                        <td className="py-4">
                                            <p className="font-bold text-slate-50">{quote.company}</p>
                                            <p className="text-xs text-slate-500">{quote.contact}</p>
                                        </td>
                                        <td className="py-4 text-sm text-slate-400">{quote.modules.join(', ')}</td>
                                        <td className="py-4 text-sm">{quote.agents}</td>
                                        <td className="py-4 font-bold text-emerald-400">${quote.amount.toLocaleString()}</td>
                                        <td className="py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${quote.status === 'ACCEPTED' ? 'bg-emerald-500/20 text-emerald-400' :
                                                quote.status === 'SENT' ? 'bg-blue-500/20 text-blue-400' :
                                                    'bg-slate-700 text-slate-400'
                                                }`}>
                                                {quote.status}
                                            </span>
                                        </td>
                                        <td className="py-4">
                                            <div className="flex gap-2">
                                                <button className="p-2 hover:bg-slate-700 rounded-lg"><Eye size={16} /></button>
                                                <button className="p-2 hover:bg-slate-700 rounded-lg"><Edit size={16} /></button>
                                                <button className="p-2 hover:bg-slate-700 rounded-lg"><Send size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PAYMENTS TAB */}
                {activeTab === 'payments' && (
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-black">Paiements en Attente de Confirmation</h2>
                        </div>

                        <div className="space-y-4">
                            {PENDING_PAYMENTS.map(payment => (
                                <div key={payment.id} className="bg-slate-800/50 rounded-xl p-5 border border-amber-500/30">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                                <DollarSign className="text-amber-400" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-50">{payment.company}</h3>
                                                <p className="text-sm text-slate-400">{payment.invoice} • {payment.type}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-2xl font-black text-amber-400">${payment.amount.toLocaleString()}</p>
                                            <p className="text-xs text-slate-500">Échéance: {payment.dueDate.toLocaleDateString('fr-FR')}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <ActionButton icon={CheckCircle} label="Confirmer Paiement" variant="success" />
                                            <ActionButton icon={AlertTriangle} label="Relancer" variant="warning" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 p-4 bg-emerald-900/30 rounded-xl border border-emerald-500/30">
                            <p className="text-sm text-emerald-400">
                                💡 <strong>Workflow:</strong> Une fois le paiement confirmé, l'entreprise est automatiquement activée et les accès sont provisionnés.
                            </p>
                        </div>
                    </div>
                )}

                {/* ACCESS TAB */}
                {activeTab === 'access' && (
                    <div className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-black">Demandes d'Accès & Permissions</h2>
                        </div>

                        <div className="space-y-4">
                            {ACCESS_REQUESTS.map(request => (
                                <div key={request.id} className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-cyan-500/20 rounded-full flex items-center justify-center">
                                            <Key className="text-cyan-400" size={18} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-50">{request.user}</h3>
                                            <p className="text-sm text-slate-400">
                                                {request.company} • Rôle demandé: <span className="text-blue-400">{request.role}</span>
                                            </p>
                                            <p className="text-xs text-slate-500">Demandé par: {request.requestedBy}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <ActionButton icon={Unlock} label="Approuver" variant="success" />
                                        <ActionButton icon={Lock} label="Refuser" variant="danger" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
