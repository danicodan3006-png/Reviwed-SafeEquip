"use client";

import React, { useState, useEffect } from 'react';
import {
    Wallet, TrendingUp, TrendingDown, PieChart, Settings, History, DollarSign,
    Users, Code, Megaphone, Shield, Scale, Save, RefreshCcw, Download,
    ChevronDown, Calendar, ArrowUpRight, ArrowDownRight, Edit2, Check, X,
    Building2, AlertTriangle, Clock, FileText, Plus, Filter, Eye, Target, Rocket
} from 'lucide-react';
import { useTenant } from '@/lib/TenantProvider';
import { getProspects } from '@/lib/actions/onboarding';

// ═══════════════════════════════════════════════════════════════
// TYPES & CONSTANTS
// ═══════════════════════════════════════════════════════════════

interface DistributionCategory {
    id: string;
    name: string;
    percentage: number;
    icon: React.ElementType;
    color: string;
    description: string;
    type: 'subcontractor' | 'shareholder';
}

interface Transaction {
    id: string;
    date: string;
    type: 'income' | 'expense' | 'distribution';
    category: string;
    description: string;
    amount: number;
    currency: string;
    reference?: string;
}

interface AuditEntry {
    id: string;
    timestamp: string;
    user: string;
    action: string;
    oldValue: string;
    newValue: string;
}

// Default distribution configuration
const DEFAULT_DISTRIBUTION: DistributionCategory[] = [
    { id: 'dev', name: 'Développement & Scalabilité', percentage: 15, icon: Code, color: 'blue', description: 'Sous-traitant R&D et infrastructure', type: 'subcontractor' },
    { id: 'marketing', name: 'Marketing & Commercialisation', percentage: 15, icon: Megaphone, color: 'pink', description: 'Sous-traitant communication', type: 'subcontractor' },
    { id: 'admin', name: 'Administration & Data', percentage: 15, icon: Building2, color: 'amber', description: 'Sous-traitant analyse et maintenance', type: 'subcontractor' },
    { id: 'legal', name: 'Légal & Sécurité Cyber', percentage: 15, icon: Shield, color: 'purple', description: 'Sous-traitant juridique et sécurité', type: 'subcontractor' },
    { id: 'zeus', name: 'Zeus & Actionnaires', percentage: 40, icon: Users, color: 'emerald', description: 'Dividendes et réserves', type: 'shareholder' },
];

// Demo transactions
const DEMO_TRANSACTIONS: Transaction[] = [
    { id: 'tx-1', date: '2026-01-11', type: 'income', category: 'Licence', description: 'Licence ADMIN - MMG Mining Corp', amount: 15000, currency: 'USD', reference: 'LIC-2026-001' },
    { id: 'tx-2', date: '2026-01-10', type: 'income', category: 'Licence', description: 'Licence COORDINATEUR - GCM', amount: 8000, currency: 'USD', reference: 'LIC-2026-002' },
    { id: 'tx-3', date: '2026-01-10', type: 'income', category: 'Support', description: 'Support Premium Q1 2026', amount: 5000, currency: 'USD', reference: 'SUP-2026-Q1' },
    { id: 'tx-4', date: '2026-01-09', type: 'income', category: 'Formation', description: 'Formation HSE sur site', amount: 3500, currency: 'USD', reference: 'TRN-2026-004' },
    { id: 'tx-5', date: '2026-01-08', type: 'distribution', category: 'Développement', description: 'Distribution mensuelle Dev', amount: 4725, currency: 'USD' },
    { id: 'tx-6', date: '2026-01-08', type: 'distribution', category: 'Marketing', description: 'Distribution mensuelle Marketing', amount: 4725, currency: 'USD' },
    { id: 'tx-7', date: '2026-01-05', type: 'income', category: 'Licence', description: 'Licence INSTRUCTEUR x5 - TFM', amount: 2500, currency: 'USD', reference: 'LIC-2026-003' },
];

const DEMO_AUDIT: AuditEntry[] = [
    { id: 'aud-1', timestamp: '2026-01-01T10:30:00Z', user: 'Admin Zeus', action: 'Création système', oldValue: '-', newValue: 'Configuration initiale' },
];

// Currency rates (demo)
const CURRENCY_RATES = {
    USD: 1,
    EUR: 0.92,
    CDF: 2750,
};

export default function TreasuryPage() {
    const { currentTenant } = useTenant();

    // State
    const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'distribution' | 'vision' | 'settings'>('dashboard');
    const [distribution, setDistribution] = useState<DistributionCategory[]>(DEFAULT_DISTRIBUTION);
    const [transactions, setTransactions] = useState<Transaction[]>(DEMO_TRANSACTIONS);
    const [auditLog, setAuditLog] = useState<AuditEntry[]>(DEMO_AUDIT);
    const [currency, setCurrency] = useState<'USD' | 'EUR' | 'CDF'>('USD');
    const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState<number>(0);
    const [showAddTransaction, setShowAddTransaction] = useState(false);
    const [showAddService, setShowAddService] = useState(false);

    // Real stats from prospects (for Vision tab sync)
    const [prospectsStats, setProspectsStats] = useState({
        companies: 0,
        admins: 0,
        managers: 0,
        instructors: 0,
        dataclerks: 0,
        agents: 0,
        totalRevenue: 0, // Total encaissé réel
    });

    // New transaction form
    const [newTx, setNewTx] = useState({
        type: 'income' as 'income' | 'expense',
        category: 'Licence',
        description: '',
        amount: '',
        currency: 'USD',
        reference: '',
    });

    // Load real data from prospects
    useEffect(() => {
        const loadProspectsData = async () => {
            try {
                const result = await getProspects();
                if (result.success && result.prospects) {
                    // Convert prospects to transactions
                    const prospectTransactions: Transaction[] = result.prospects
                        .filter((p: any) => p.status === 'ACTIVE' || p.status === 'PAYMENT_CONFIRMED')
                        .map((p: any) => ({
                            id: `prospect-${p.id}`,
                            date: p.paymentConfirmedAt ? new Date(p.paymentConfirmedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                            type: 'income' as 'income',
                            category: 'Licence',
                            description: `Contrat ${p.companyName} - ${p.admins} Admin, ${p.managers} Mgr, ${p.instructors} HSE, ${p.agents} agents`,
                            amount: p.totalFirstYear || 0,
                            currency: 'USD',
                            reference: p.reference,
                        }));

                    // Also add pending prospects as "pending income"
                    const pendingProspects = result.prospects
                        .filter((p: any) => ['PENDING_APPROVAL', 'QUOTATION_APPROVED', 'INVOICE_SENT', 'PAYMENT_SUBMITTED'].includes(p.status));

                    // Calculate real license counts from all ACTIVE prospects
                    const activeProspects = result.prospects.filter((p: any) =>
                        p.status === 'ACTIVE' || p.status === 'PAYMENT_CONFIRMED'
                    );

                    const stats = {
                        companies: activeProspects.length,
                        admins: activeProspects.reduce((sum: number, p: any) => sum + (p.admins || 0), 0),
                        managers: activeProspects.reduce((sum: number, p: any) => sum + (p.managers || 0), 0),
                        instructors: activeProspects.reduce((sum: number, p: any) => sum + (p.instructors || 0), 0),
                        dataclerks: activeProspects.reduce((sum: number, p: any) => sum + (p.dataclercs || 0), 0),
                        agents: activeProspects.reduce((sum: number, p: any) => sum + (p.agents || 0), 0),
                        totalRevenue: activeProspects.reduce((sum: number, p: any) => sum + (p.totalFirstYear || 0), 0),
                    };
                    setProspectsStats(stats);

                    if (prospectTransactions.length > 0) {
                        setTransactions(prospectTransactions);
                        console.log('💰 Treasury - Transactions chargées depuis Prospects:', prospectTransactions.length);
                    }
                }
            } catch (error) {
                console.error('Error loading prospects for treasury:', error);
            }
        };
        loadProspectsData();
    }, []);

    // New service form
    const [newService, setNewService] = useState({
        name: '',
        percentage: '',
        description: '',
        type: 'subcontractor' as 'subcontractor' | 'shareholder',
        color: 'blue',
    });

    // Calculate totals
    const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const totalDistributed = transactions.filter(t => t.type === 'distribution').reduce((acc, t) => acc + t.amount, 0);
    const availableBalance = totalIncome - totalDistributed;

    // Convert to selected currency
    const convertCurrency = (amount: number): number => {
        return amount * CURRENCY_RATES[currency];
    };

    const formatCurrency = (amount: number): string => {
        const converted = convertCurrency(amount);
        const symbols: Record<string, string> = { USD: '$', EUR: '€', CDF: 'FC ' };
        if (currency === 'CDF') {
            return `${symbols[currency]}${converted.toLocaleString('fr-FR', { maximumFractionDigits: 0 })}`;
        }
        return `${symbols[currency]}${converted.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    // Calculate distribution amounts
    const getDistributionAmount = (percentage: number): number => {
        return (totalIncome * percentage) / 100;
    };

    // Start editing percentage
    const startEdit = (id: string, currentValue: number) => {
        setEditingId(id);
        setEditValue(currentValue);
    };

    // Save percentage change
    const saveEdit = (id: string) => {
        const totalOthers = distribution.filter(d => d.id !== id).reduce((acc, d) => acc + d.percentage, 0);
        if (totalOthers + editValue !== 100) {
            alert(`Le total doit être 100%. Actuellement: ${totalOthers + editValue}%`);
            return;
        }

        const oldDist = distribution.find(d => d.id === id);
        const newAudit: AuditEntry = {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            user: 'Current User',
            action: `Modification ${oldDist?.name}`,
            oldValue: `${oldDist?.percentage}%`,
            newValue: `${editValue}%`,
        };

        setDistribution(distribution.map(d => d.id === id ? { ...d, percentage: editValue } : d));
        setAuditLog([newAudit, ...auditLog]);
        setEditingId(null);
    };

    // Add new transaction
    const addTransaction = () => {
        if (!newTx.description || !newTx.amount) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        const tx: Transaction = {
            id: `tx-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            type: newTx.type,
            category: newTx.category,
            description: newTx.description,
            amount: parseFloat(newTx.amount),
            currency: newTx.currency,
            reference: newTx.reference || undefined,
        };

        setTransactions([tx, ...transactions]);
        setShowAddTransaction(false);
        setNewTx({ type: 'income', category: 'Licence', description: '', amount: '', currency: 'USD', reference: '' });
    };

    // Add new service
    const addService = () => {
        if (!newService.name || !newService.percentage) {
            alert('Veuillez remplir le nom et le pourcentage.');
            return;
        }

        const iconMap: Record<string, React.ElementType> = {
            blue: Code, pink: Megaphone, amber: Building2, purple: Shield, emerald: Users, cyan: FileText
        };

        const newCat: DistributionCategory = {
            id: `service-${Date.now()}`,
            name: newService.name,
            percentage: parseInt(newService.percentage) || 0,
            icon: iconMap[newService.color] || Code,
            color: newService.color,
            description: newService.description || 'Nouveau service',
            type: newService.type,
        };

        const newAudit: AuditEntry = {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            user: 'Current User',
            action: `Ajout service: ${newService.name}`,
            oldValue: '-',
            newValue: `${newService.percentage}%`,
        };

        setDistribution([...distribution, newCat]);
        setAuditLog([newAudit, ...auditLog]);
        setShowAddService(false);
        setNewService({ name: '', percentage: '', description: '', type: 'subcontractor', color: 'blue' });
    };

    // Delete service
    const deleteService = (id: string) => {
        const service = distribution.find(d => d.id === id);
        if (!service) return;

        if (!confirm(`Êtes-vous sûr de vouloir supprimer "${service.name}"?`)) return;

        const newAudit: AuditEntry = {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            user: 'Current User',
            action: `Suppression: ${service.name}`,
            oldValue: `${service.percentage}%`,
            newValue: '-',
        };

        setDistribution(distribution.filter(d => d.id !== id));
        setAuditLog([newAudit, ...auditLog]);
    };

    // Period multiplier for projections
    const getPeriodMultiplier = (): number => {
        switch (period) {
            case 'month': return 1;
            case 'quarter': return 3;
            case 'year': return 12;
        }
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
            {/* HEADER */}
            <header className="mb-8 flex justify-between items-start animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
                        <Wallet className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Trésorerie</h1>
                        <p className="text-sm text-slate-400 font-medium">SafeEquip Finance & Distribution</p>
                    </div>
                </div>

                {/* Currency & Period Selector */}
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <select
                            value={currency}
                            onChange={e => setCurrency(e.target.value as any)}
                            className="appearance-none px-4 py-2 pr-8 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white text-sm font-bold outline-none cursor-pointer"
                        >
                            <option value="USD">🇺🇸 USD</option>
                            <option value="EUR">🇪🇺 EUR</option>
                            <option value="CDF">🇨🇩 CDF</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>
                    <div className="relative">
                        <select
                            value={period}
                            onChange={e => setPeriod(e.target.value as any)}
                            className="appearance-none px-4 py-2 pr-8 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white text-sm font-bold outline-none cursor-pointer"
                        >
                            <option value="month">Ce mois</option>
                            <option value="quarter">Ce trimestre</option>
                            <option value="year">Cette année</option>
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>
                </div>
            </header>

            {/* TABS */}
            <nav className="flex gap-2 mb-6 flex-wrap animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
                {[
                    { id: 'dashboard', label: 'Tableau de Bord', icon: PieChart },
                    { id: 'transactions', label: 'Journal', icon: FileText },
                    { id: 'distribution', label: 'Répartition', icon: Users },
                    { id: 'vision', label: 'Ma Vision', icon: Rocket },
                    { id: 'settings', label: 'Paramètres', icon: Settings },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === tab.id
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                            : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </nav>

            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-emerald-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-emerald-500/20 p-3 rounded-xl">
                                    <TrendingUp className="text-emerald-400" size={24} />
                                </div>
                                <span className="flex items-center gap-1 text-emerald-400 text-sm font-bold">
                                    <ArrowUpRight size={14} />
                                    +12%
                                </span>
                            </div>
                            <p className="text-3xl font-black text-white mb-1">{formatCurrency(totalIncome)}</p>
                            <p className="text-sm text-slate-400">Revenus totaux</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-blue-500/20 p-3 rounded-xl">
                                    <Wallet className="text-blue-400" size={24} />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-blue-400 mb-1">{formatCurrency(availableBalance)}</p>
                            <p className="text-sm text-slate-400">Solde disponible</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-purple-500/20 p-3 rounded-xl">
                                    <RefreshCcw className="text-purple-400" size={24} />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-purple-400 mb-1">{formatCurrency(totalDistributed)}</p>
                            <p className="text-sm text-slate-400">Distribué</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-amber-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-amber-500/20 p-3 rounded-xl">
                                    <Calendar className="text-amber-400" size={24} />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-amber-400 mb-1">{formatCurrency(totalIncome * getPeriodMultiplier())}</p>
                            <p className="text-sm text-slate-400">Projection {period === 'month' ? 'mensuelle' : period === 'quarter' ? 'trimestrielle' : 'annuelle'}</p>
                        </div>
                    </div>

                    {/* Distribution Visualization */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Pie Chart Visualization */}
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                                <PieChart size={20} className="text-emerald-400" />
                                Répartition des Revenus
                            </h3>
                            <div className="flex items-center justify-center">
                                <div className="relative w-64 h-64">
                                    {/* SVG Pie Chart */}
                                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                                        {distribution.reduce((acc: React.ReactNode[], cat, idx) => {
                                            const prevTotal = distribution.slice(0, idx).reduce((a, c) => a + c.percentage, 0);
                                            const dashArray = `${cat.percentage} ${100 - cat.percentage}`;
                                            const dashOffset = -prevTotal;
                                            const colors: Record<string, string> = {
                                                blue: '#3B82F6', pink: '#EC4899', amber: '#F59E0B',
                                                purple: '#8B5CF6', emerald: '#10B981'
                                            };
                                            acc.push(
                                                <circle
                                                    key={cat.id}
                                                    cx="50" cy="50" r="40"
                                                    fill="none"
                                                    stroke={colors[cat.color]}
                                                    strokeWidth="20"
                                                    strokeDasharray={dashArray}
                                                    strokeDashoffset={dashOffset}
                                                    className="transition-all duration-500"
                                                />
                                            );
                                            return acc;
                                        }, [])}
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <p className="text-3xl font-black text-white">{formatCurrency(totalIncome)}</p>
                                        <p className="text-xs text-slate-400">Total</p>
                                    </div>
                                </div>
                            </div>
                            {/* Legend */}
                            <div className="mt-6 grid grid-cols-2 gap-2">
                                {distribution.map(cat => (
                                    <div key={cat.id} className="flex items-center gap-2">
                                        <div className={`w-3 h-3 rounded-full bg-${cat.color}-500`} />
                                        <span className="text-xs text-slate-400">{cat.name}</span>
                                        <span className="text-xs font-bold text-white ml-auto">{cat.percentage}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Distribution Cards */}
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                                <DollarSign size={20} className="text-emerald-400" />
                                Montants par Catégorie
                            </h3>
                            <div className="space-y-3">
                                {distribution.map(cat => {
                                    const amount = getDistributionAmount(cat.percentage);
                                    const IconComponent = cat.icon;
                                    return (
                                        <div key={cat.id} className={`bg-${cat.color}-500/10 rounded-xl p-4 border border-${cat.color}-500/30`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl bg-${cat.color}-500/20 flex items-center justify-center`}>
                                                    <IconComponent className={`text-${cat.color}-400`} size={20} />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <p className="font-bold text-white text-sm">{cat.name}</p>
                                                        <p className={`text-lg font-black text-${cat.color}-400`}>{formatCurrency(amount)}</p>
                                                    </div>
                                                    <div className="flex items-center justify-between mt-1">
                                                        <span className="text-[10px] text-slate-500 uppercase">{cat.type === 'subcontractor' ? 'Sous-traitant' : 'Actionnaires'}</span>
                                                        <span className="text-xs text-slate-400">{cat.percentage}%</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                            <h3 className="font-bold text-white">Dernières Transactions</h3>
                            <button
                                onClick={() => setActiveTab('transactions')}
                                className="text-emerald-400 text-sm font-medium hover:text-emerald-300"
                            >
                                Voir tout →
                            </button>
                        </div>
                        <div className="divide-y divide-slate-700/30">
                            {transactions.slice(0, 5).map(tx => (
                                <div key={tx.id} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-700/20 transition">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-500/20' :
                                        tx.type === 'expense' ? 'bg-red-500/20' : 'bg-purple-500/20'
                                        }`}>
                                        {tx.type === 'income' ? <ArrowUpRight className="text-emerald-400" size={20} /> :
                                            tx.type === 'expense' ? <ArrowDownRight className="text-red-400" size={20} /> :
                                                <RefreshCcw className="text-purple-400" size={20} />}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-white text-sm">{tx.description}</p>
                                        <p className="text-xs text-slate-400">{tx.category} • {tx.date}</p>
                                    </div>
                                    <p className={`font-black text-lg ${tx.type === 'income' ? 'text-emerald-400' :
                                        tx.type === 'expense' ? 'text-red-400' : 'text-purple-400'
                                        }`}>
                                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TRANSACTIONS TAB */}
            {activeTab === 'transactions' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Actions */}
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-white">Journal des Transactions</h2>
                        <button
                            onClick={() => setShowAddTransaction(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition"
                        >
                            <Plus size={18} />
                            Nouvelle entrée
                        </button>
                    </div>

                    {/* Transactions Table */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-slate-700/30">
                                <tr>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Catégorie</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Référence</th>
                                    <th className="text-right px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Montant</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx, idx) => (
                                    <tr key={tx.id} className={`border-b border-slate-700/30 hover:bg-slate-700/20 transition ${idx === transactions.length - 1 ? 'border-none' : ''}`}>
                                        <td className="px-6 py-4 text-sm text-slate-300">{tx.date}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${tx.type === 'income' ? 'bg-emerald-500/20 text-emerald-400' :
                                                tx.type === 'expense' ? 'bg-red-500/20 text-red-400' :
                                                    'bg-purple-500/20 text-purple-400'
                                                }`}>
                                                {tx.type === 'income' ? 'Entrée' : tx.type === 'expense' ? 'Sortie' : 'Distribution'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-white font-medium">{tx.description}</td>
                                        <td className="px-6 py-4 text-sm text-slate-400">{tx.category}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500 font-mono">{tx.reference || '-'}</td>
                                        <td className={`px-6 py-4 text-right font-black ${tx.type === 'income' ? 'text-emerald-400' :
                                            tx.type === 'expense' ? 'text-red-400' : 'text-purple-400'
                                            }`}>
                                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* DISTRIBUTION TAB */}
            {activeTab === 'distribution' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Promotion Fund Total */}
                    <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                                    <Megaphone className="text-white" size={32} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">Fonds Promotion SafeEquip</h3>
                                    <p className="text-sm text-slate-400">30% prélevés sur chaque répartition pour la promotion</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-4xl font-black text-cyan-400">
                                    {formatCurrency(distribution.reduce((acc, cat) => acc + getDistributionAmount(cat.percentage) * 0.3, 0))}
                                </p>
                                <p className="text-sm text-slate-400">Total disponible pour services réels</p>
                            </div>
                        </div>
                    </div>

                    {/* Distribution Cards with 70/30 Split */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {distribution.map(cat => {
                            const IconComponent = cat.icon;
                            const totalAmount = getDistributionAmount(cat.percentage);
                            const serviceAmount = totalAmount * 0.3; // 30% for SafeEquip services
                            const earningsAmount = totalAmount * 0.7; // 70% as earnings
                            return (
                                <div key={cat.id} className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-${cat.color}-500/30 p-6`}>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className={`w-14 h-14 rounded-xl bg-${cat.color}-500/20 flex items-center justify-center`}>
                                            <IconComponent className={`text-${cat.color}-400`} size={28} />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-bold text-white text-sm">{cat.name}</h3>
                                            <p className="text-[10px] text-slate-500 uppercase">{cat.type === 'subcontractor' ? 'Sous-traitant' : 'Actionnaires'}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-slate-400 mb-4">{cat.description}</p>

                                    {/* Total */}
                                    <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl mb-2">
                                        <span className="text-slate-400 text-sm">Part totale ({cat.percentage}%):</span>
                                        <span className="text-lg font-bold text-white">{formatCurrency(totalAmount)}</span>
                                    </div>

                                    {/* 70% Acquis */}
                                    <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                            <span className="text-emerald-400 text-sm font-medium">Acquis (70%)</span>
                                        </div>
                                        <span className={`text-lg font-black text-emerald-400`}>{formatCurrency(earningsAmount)}</span>
                                    </div>

                                    {/* 30% Service */}
                                    <div className="flex items-center justify-between p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-cyan-500" />
                                            <span className="text-cyan-400 text-sm font-medium">Service SafeEquip (30%)</span>
                                        </div>
                                        <span className="text-lg font-black text-cyan-400">{formatCurrency(serviceAmount)}</span>
                                    </div>

                                    {/* Visual Bar */}
                                    <div className="mt-4 h-3 bg-slate-700 rounded-full overflow-hidden flex">
                                        <div className="h-full bg-emerald-500" style={{ width: '70%' }} />
                                        <div className="h-full bg-cyan-500" style={{ width: '30%' }} />
                                    </div>
                                    <div className="flex justify-between mt-1 text-[9px] text-slate-500">
                                        <span>70% Acquis</span>
                                        <span>30% Services</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Summary Table */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700/50">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Scale size={20} className="text-amber-400" />
                                Récapitulatif de la Répartition
                            </h3>
                        </div>
                        <table className="w-full">
                            <thead className="bg-slate-700/30">
                                <tr>
                                    <th className="text-left px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Catégorie</th>
                                    <th className="text-right px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Part (%)</th>
                                    <th className="text-right px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Total</th>
                                    <th className="text-right px-6 py-3 text-[10px] font-black text-emerald-400 uppercase">Acquis (70%)</th>
                                    <th className="text-right px-6 py-3 text-[10px] font-black text-cyan-400 uppercase">Services (30%)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {distribution.map((cat, idx) => {
                                    const total = getDistributionAmount(cat.percentage);
                                    return (
                                        <tr key={cat.id} className={`border-b border-slate-700/30 ${idx === distribution.length - 1 ? 'border-none' : ''}`}>
                                            <td className="px-6 py-4 text-sm text-white font-medium">{cat.name}</td>
                                            <td className="px-6 py-4 text-sm text-slate-300 text-right">{cat.percentage}%</td>
                                            <td className="px-6 py-4 text-sm text-white text-right font-bold">{formatCurrency(total)}</td>
                                            <td className="px-6 py-4 text-sm text-emerald-400 text-right font-bold">{formatCurrency(total * 0.7)}</td>
                                            <td className="px-6 py-4 text-sm text-cyan-400 text-right font-bold">{formatCurrency(total * 0.3)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot className="bg-slate-700/50">
                                <tr>
                                    <td className="px-6 py-4 text-sm text-white font-black">TOTAUX</td>
                                    <td className="px-6 py-4 text-sm text-white text-right font-black">100%</td>
                                    <td className="px-6 py-4 text-sm text-white text-right font-black">{formatCurrency(totalIncome)}</td>
                                    <td className="px-6 py-4 text-sm text-emerald-400 text-right font-black">{formatCurrency(totalIncome * 0.7)}</td>
                                    <td className="px-6 py-4 text-sm text-cyan-400 text-right font-black">{formatCurrency(totalIncome * 0.3)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            )}

            {/* VISION TAB */}
            {activeTab === 'vision' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Vision Header */}
                    <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-8">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                                <Rocket className="text-white" size={40} />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-white mb-2">Ma Vision SafeEquip</h2>
                                <p className="text-lg text-slate-300">Objectif: <span className="font-bold text-purple-400">200 Mining Companies</span> avec licences actives</p>
                            </div>
                        </div>
                    </div>

                    {/* License Targets */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { label: 'SuperAdmin Company', target: 600, current: prospectsStats.companies, price: 15000, color: 'purple', icon: Building2 },
                            { label: 'Managers', target: 1200, current: prospectsStats.admins + prospectsStats.managers, price: 8000, color: 'blue', icon: Users },
                            { label: 'Trainers / HSE Officers', target: 4800, current: prospectsStats.instructors, price: 500, color: 'amber', icon: Shield },
                            { label: 'Data Clerks', target: 1000, current: prospectsStats.dataclerks, price: 300, color: 'cyan', icon: FileText },
                            { label: 'Agents', target: 200000, current: prospectsStats.agents, price: 50, color: 'emerald', icon: Users },
                        ].map((item, idx) => {
                            const progress = (item.current / item.target) * 100;
                            const currentRevenue = item.current * item.price;
                            const targetRevenue = item.target * item.price;
                            const IconComponent = item.icon;
                            return (
                                <div key={idx} className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-${item.color}-500/30 p-6`}>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`w-12 h-12 rounded-xl bg-${item.color}-500/20 flex items-center justify-center`}>
                                            <IconComponent className={`text-${item.color}-400`} size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-sm">{item.label}</h3>
                                            <p className="text-[10px] text-slate-500">${item.price.toLocaleString()}/licence</p>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-end mb-3">
                                        <div>
                                            <p className="text-[10px] text-slate-500 uppercase">Actuel</p>
                                            <p className={`text-2xl font-black text-${item.color}-400`}>{item.current.toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-slate-500 uppercase">Cible</p>
                                            <p className="text-2xl font-black text-white">{item.target.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <div className="h-3 bg-slate-700 rounded-full overflow-hidden mb-2">
                                        <div
                                            className={`h-full bg-gradient-to-r from-${item.color}-600 to-${item.color}-400 rounded-full transition-all duration-1000`}
                                            style={{ width: `${Math.min(progress, 100)}%` }}
                                        />
                                    </div>
                                    <p className="text-[11px] text-slate-400 text-center">{progress.toFixed(2)}% atteint</p>

                                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Revenus actuels:</span>
                                            <span className="text-emerald-400 font-bold">${currentRevenue.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-xs mt-1">
                                            <span className="text-slate-400">Revenus cible:</span>
                                            <span className="text-purple-400 font-bold">${targetRevenue.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Total Revenue Comparison */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                        <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                            <Target size={20} className="text-purple-400" />
                            Comparaison Revenus: Actuel vs Cible
                        </h3>

                        {(() => {
                            const targets = [
                                { label: 'SuperAdmin', target: 600, current: prospectsStats.companies, price: 15000 },
                                { label: 'Managers', target: 1200, current: prospectsStats.admins + prospectsStats.managers, price: 8000 },
                                { label: 'Trainers/HSE', target: 4800, current: prospectsStats.instructors, price: 500 },
                                { label: 'Data Clerks', target: 1000, current: prospectsStats.dataclerks, price: 300 },
                                { label: 'Agents', target: 200000, current: prospectsStats.agents, price: 50 },
                            ];
                            // Revenu RÉEL encaissé (somme des totalFirstYear)
                            const totalCurrent = prospectsStats.totalRevenue;
                            const totalTarget = targets.reduce((acc, t) => acc + t.target * t.price, 0);
                            const progressPercent = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

                            return (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/30 text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Revenus Encaissés</p>
                                            <p className="text-3xl font-black text-emerald-400">${totalCurrent.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/30 text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Objectif Total</p>
                                            <p className="text-3xl font-black text-purple-400">${totalTarget.toLocaleString()}</p>
                                        </div>
                                        <div className="bg-amber-500/10 rounded-xl p-4 border border-amber-500/30 text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Progression</p>
                                            <p className="text-3xl font-black text-amber-400">{progressPercent.toFixed(3)}%</p>
                                        </div>
                                    </div>

                                    {/* Bar Chart Visualization */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4">
                                            <span className="w-24 text-sm text-slate-400">Actuel</span>
                                            <div className="flex-1 h-8 bg-slate-700 rounded-lg overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-lg flex items-center justify-end pr-3"
                                                    style={{ width: `${Math.max(progressPercent, 2)}%` }}
                                                >
                                                    <span className="text-[10px] font-bold text-white">${totalCurrent.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="w-24 text-sm text-slate-400">Objectif</span>
                                            <div className="flex-1 h-8 bg-slate-700 rounded-lg overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-lg flex items-center justify-end pr-3"
                                                    style={{ width: '100%' }}
                                                >
                                                    <span className="text-[10px] font-bold text-white">${totalTarget.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Distribution at Target */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                        <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                            <DollarSign size={20} className="text-emerald-400" />
                            Répartition à l'Objectif ($31,000,000/an)
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {distribution.map(cat => {
                                const targetTotal = 31000000; // Target annual revenue
                                const totalAmount = (targetTotal * cat.percentage) / 100;
                                const serviceAmount = totalAmount * 0.3;
                                const earningsAmount = totalAmount * 0.7;
                                const IconComponent = cat.icon;
                                return (
                                    <div key={cat.id} className={`bg-${cat.color}-500/10 rounded-xl p-4 border border-${cat.color}-500/30`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={`w-10 h-10 rounded-lg bg-${cat.color}-500/20 flex items-center justify-center`}>
                                                <IconComponent className={`text-${cat.color}-400`} size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-white text-sm">{cat.name}</p>
                                                <p className="text-[10px] text-slate-500">{cat.percentage}% → ${(totalAmount / 1000000).toFixed(1)}M</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="bg-emerald-500/10 rounded-lg p-2 text-center">
                                                <p className="text-[9px] text-slate-500">Acquis 70%</p>
                                                <p className="text-sm font-bold text-emerald-400">${(earningsAmount / 1000000).toFixed(2)}M</p>
                                            </div>
                                            <div className="bg-cyan-500/10 rounded-lg p-2 text-center">
                                                <p className="text-[9px] text-slate-500">Services 30%</p>
                                                <p className="text-sm font-bold text-cyan-400">${(serviceAmount / 1000000).toFixed(2)}M</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl border border-cyan-500/30">
                            <div className="flex justify-between items-center">
                                <div>
                                    <p className="text-lg font-bold text-white">Fonds Promotion SafeEquip à l'Objectif</p>
                                    <p className="text-sm text-slate-400">30% de tous les revenus pour services réels</p>
                                </div>
                                <p className="text-4xl font-black text-cyan-400">$9.3M</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Edit Distribution */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Settings size={20} className="text-emerald-400" />
                                Paramètres de Répartition
                            </h3>
                            <button
                                onClick={() => setShowAddService(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition"
                            >
                                <Plus size={18} />
                                Ajouter un service
                            </button>
                        </div>
                        <div className="space-y-4">
                            {distribution.map(cat => {
                                const IconComponent = cat.icon;
                                return (
                                    <div key={cat.id} className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-xl">
                                        <div className={`w-10 h-10 rounded-xl bg-${cat.color}-500/20 flex items-center justify-center`}>
                                            <IconComponent className={`text-${cat.color}-400`} size={20} />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-white text-sm">{cat.name}</p>
                                            <p className="text-[10px] text-slate-500">{cat.description}</p>
                                        </div>
                                        {editingId === cat.id ? (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    value={editValue}
                                                    onChange={e => setEditValue(parseInt(e.target.value) || 0)}
                                                    className="w-20 px-3 py-2 bg-slate-600 rounded-lg text-white text-center font-bold outline-none"
                                                    min={0}
                                                    max={100}
                                                />
                                                <span className="text-white font-bold">%</span>
                                                <button onClick={() => saveEdit(cat.id)} className="p-2 bg-emerald-500 rounded-lg text-white hover:bg-emerald-600">
                                                    <Check size={16} />
                                                </button>
                                                <button onClick={() => setEditingId(null)} className="p-2 bg-slate-600 rounded-lg text-slate-300 hover:bg-slate-500">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <span className={`text-2xl font-black text-${cat.color}-400`}>{cat.percentage}%</span>
                                                <button
                                                    onClick={() => startEdit(cat.id, cat.percentage)}
                                                    className="p-2 bg-slate-600/50 rounded-lg text-slate-400 hover:text-white hover:bg-slate-600 transition"
                                                    title="Modifier le pourcentage"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => deleteService(cat.id)}
                                                    className="p-2 bg-red-500/20 rounded-lg text-red-400 hover:text-white hover:bg-red-500 transition"
                                                    title="Supprimer ce service"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-4 p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/30">
                            <div className="flex items-center justify-between">
                                <span className="text-emerald-400 font-bold">Total</span>
                                <span className={`text-2xl font-black ${distribution.reduce((acc, d) => acc + d.percentage, 0) === 100
                                    ? 'text-emerald-400' : 'text-red-400'
                                    }`}>
                                    {distribution.reduce((acc, d) => acc + d.percentage, 0)}%
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Audit Log */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
                        <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                            <History size={20} className="text-amber-400" />
                            Historique des Modifications
                        </h3>
                        <div className="space-y-3">
                            {auditLog.map(entry => (
                                <div key={entry.id} className="flex items-center gap-4 p-3 bg-slate-700/30 rounded-xl">
                                    <div className="w-8 h-8 bg-amber-500/20 rounded-lg flex items-center justify-center">
                                        <Clock className="text-amber-400" size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm text-white font-medium">{entry.action}</p>
                                        <p className="text-[10px] text-slate-500">
                                            {new Date(entry.timestamp).toLocaleString('fr-FR')} • {entry.user}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500">
                                            <span className="text-red-400">{entry.oldValue}</span>
                                            <span className="text-slate-600 mx-2">→</span>
                                            <span className="text-emerald-400">{entry.newValue}</span>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ADD TRANSACTION MODAL */}
            {showAddTransaction && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-300">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-emerald-500 to-teal-600">
                            <h3 className="text-lg font-bold text-white">Nouvelle Transaction</h3>
                            <button onClick={() => setShowAddTransaction(false)} className="text-white/70 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Type</label>
                                    <select
                                        value={newTx.type}
                                        onChange={e => setNewTx({ ...newTx, type: e.target.value as any })}
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white outline-none"
                                    >
                                        <option value="income">Entrée (Revenu)</option>
                                        <option value="expense">Sortie (Dépense)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Catégorie</label>
                                    <select
                                        value={newTx.category}
                                        onChange={e => setNewTx({ ...newTx, category: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white outline-none"
                                    >
                                        <option>Licence</option>
                                        <option>Support</option>
                                        <option>Formation</option>
                                        <option>Consultation</option>
                                        <option>Autre</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Description *</label>
                                <input
                                    type="text"
                                    value={newTx.description}
                                    onChange={e => setNewTx({ ...newTx, description: e.target.value })}
                                    placeholder="Description de la transaction"
                                    className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Montant *</label>
                                    <input
                                        type="number"
                                        value={newTx.amount}
                                        onChange={e => setNewTx({ ...newTx, amount: e.target.value })}
                                        placeholder="0.00"
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Devise</label>
                                    <select
                                        value={newTx.currency}
                                        onChange={e => setNewTx({ ...newTx, currency: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white outline-none"
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="CDF">CDF</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Référence</label>
                                <input
                                    type="text"
                                    value={newTx.reference}
                                    onChange={e => setNewTx({ ...newTx, reference: e.target.value })}
                                    placeholder="LIC-2026-XXX"
                                    className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                />
                            </div>
                            <button
                                onClick={addTransaction}
                                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Save size={18} />
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ADD SERVICE MODAL */}
            {showAddService && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-300">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-purple-500 to-pink-600">
                            <h3 className="text-lg font-bold text-white">Nouveau Service de Répartition</h3>
                            <button onClick={() => setShowAddService(false)} className="text-white/70 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Nom du service *</label>
                                <input
                                    type="text"
                                    value={newService.name}
                                    onChange={e => setNewService({ ...newService, name: e.target.value })}
                                    placeholder="Ex: Marketing Digital"
                                    className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Pourcentage *</label>
                                    <input
                                        type="number"
                                        value={newService.percentage}
                                        onChange={e => setNewService({ ...newService, percentage: e.target.value })}
                                        placeholder="10"
                                        min={0}
                                        max={100}
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase">Type</label>
                                    <select
                                        value={newService.type}
                                        onChange={e => setNewService({ ...newService, type: e.target.value as any })}
                                        className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white outline-none"
                                    >
                                        <option value="subcontractor">Sous-traitant</option>
                                        <option value="shareholder">Actionnaires</option>
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Description</label>
                                <input
                                    type="text"
                                    value={newService.description}
                                    onChange={e => setNewService({ ...newService, description: e.target.value })}
                                    placeholder="Description du service"
                                    className="w-full px-4 py-3 bg-slate-700/50 rounded-xl text-white placeholder-slate-500 outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase">Couleur</label>
                                <div className="flex gap-2">
                                    {['blue', 'pink', 'amber', 'purple', 'emerald', 'cyan'].map(color => (
                                        <button
                                            key={color}
                                            onClick={() => setNewService({ ...newService, color })}
                                            className={`w-10 h-10 rounded-xl bg-${color}-500 ${newService.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800' : ''} transition`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={addService}
                                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Save size={18} />
                                Ajouter le service
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
