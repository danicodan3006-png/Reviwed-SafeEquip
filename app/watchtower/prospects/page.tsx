'use client';

import { useState, useEffect } from 'react';
import {
    Shield,
    Users,
    Search,
    Filter,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    FileText,
    CreditCard,
    Building2,
    Mail,
    Phone,
    Calendar,
    DollarSign,
    ChevronDown,
    ChevronRight,
    ArrowRight,
    RefreshCw,
    Download,
    Send,
    AlertTriangle
} from 'lucide-react';
import { getProspects, approveQuotation, sendInvoice, confirmPayment, rejectProspect } from '@/lib/actions/onboarding';

// Status configuration
const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; bgColor: string }> = {
    PENDING_APPROVAL: { label: 'En Attente', color: 'text-yellow-600', icon: Clock, bgColor: 'bg-yellow-50 border-yellow-200' },
    QUOTATION_APPROVED: { label: 'Cotation Approuvée', color: 'text-blue-600', icon: CheckCircle, bgColor: 'bg-blue-50 border-blue-200' },
    INVOICE_SENT: { label: 'Facture Envoyée', color: 'text-indigo-600', icon: FileText, bgColor: 'bg-indigo-50 border-indigo-200' },
    PAYMENT_SUBMITTED: { label: 'Paiement Soumis', color: 'text-orange-600', icon: CreditCard, bgColor: 'bg-orange-50 border-orange-200' },
    PAYMENT_CONFIRMED: { label: 'Paiement Confirmé', color: 'text-teal-600', icon: CheckCircle, bgColor: 'bg-teal-50 border-teal-200' },
    ACTIVE: { label: 'Actif', color: 'text-green-600', icon: CheckCircle, bgColor: 'bg-green-50 border-green-200' },
    REJECTED: { label: 'Rejeté', color: 'text-red-600', icon: XCircle, bgColor: 'bg-red-50 border-red-200' },
};

type Prospect = {
    id: string;
    reference: string;
    fullName: string;
    companyName: string;
    email: string;
    phone: string | null;
    position: string | null;
    status: string;
    admins: number;
    managers: number;
    instructors: number;
    dataclercs: number;
    agents: number;
    estimatedMonthly: number | null;
    estimatedAnnual: number | null;
    trainingFees: number | null;
    deploymentFee: number;
    totalFirstYear: number | null;
    paymentProofUrl: string | null;
    createdAt: string;
    approvedAt: string | null;
    invoiceSentAt: string | null;
    paymentSubmittedAt: string | null;
    paymentConfirmedAt: string | null;
};

export default function WatchtowerProspectsPage() {
    const [prospects, setProspects] = useState<Prospect[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
    const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    // Load prospects
    const loadProspects = async (isManualRefresh = false) => {
        if (isManualRefresh) {
            setRefreshing(true);
        } else if (prospects.length > 0) {
            // Silent refresh for auto-refresh
        } else {
            setLoading(true);
        }

        const result = await getProspects(statusFilter !== 'ALL' ? { status: statusFilter } : undefined);
        if (result.success) {
            setProspects(result.prospects as Prospect[]);
            setLastRefresh(new Date());
        }
        setLoading(false);
        setRefreshing(false);
    };

    // Initial load
    useEffect(() => {
        loadProspects();
    }, [statusFilter]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            loadProspects();
        }, 30000); // 30 seconds
        return () => clearInterval(interval);
    }, [statusFilter]);

    // Manual refresh handler
    const handleRefresh = () => {
        loadProspects(true);
    };

    // Filter prospects by search
    const filteredProspects = prospects.filter(p =>
        p.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Actions
    const handleApprove = async (reference: string) => {
        setActionLoading(true);
        await approveQuotation(reference, 'zeus-admin'); // TODO: use actual admin ID
        await loadProspects();
        setSelectedProspect(null);
        setActionLoading(false);
    };

    const handleSendInvoice = async (reference: string) => {
        setActionLoading(true);
        await sendInvoice(reference, ''); // TODO: generate real invoice URL
        await loadProspects();
        setSelectedProspect(null);
        setActionLoading(false);
    };

    const handleConfirmPayment = async (reference: string) => {
        setActionLoading(true);
        await confirmPayment(reference, 'zeus-admin');
        await loadProspects();
        setSelectedProspect(null);
        setActionLoading(false);
    };

    const handleReject = async (reference: string) => {
        if (confirm('Êtes-vous sûr de vouloir rejeter cette demande?')) {
            setActionLoading(true);
            await rejectProspect(reference);
            await loadProspects();
            setSelectedProspect(null);
            setActionLoading(false);
        }
    };

    // Stats
    const stats = {
        total: prospects.length,
        pending: prospects.filter(p => p.status === 'PENDING_APPROVAL').length,
        awaitingPayment: prospects.filter(p => ['QUOTATION_APPROVED', 'INVOICE_SENT'].includes(p.status)).length,
        active: prospects.filter(p => p.status === 'ACTIVE').length,
        totalRevenue: prospects.filter(p => p.status === 'ACTIVE').reduce((sum, p) => sum + (p.totalFirstYear || 0), 0),
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('fr-FR', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
    };

    const formatCurrency = (amount: number | null) => {
        if (amount === null) return '-';
        return `$${amount.toLocaleString()}`;
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white">
            {/* Header */}
            <header className="bg-slate-800 border-b border-slate-700 px-8 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-amber-500 p-2 rounded-xl">
                            <Shield className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black">Watchtower</h1>
                            <p className="text-sm text-slate-400">Gestion des Prospects</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Auto-refresh indicator */}
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                            <span>Auto-refresh 30s • {lastRefresh.toLocaleTimeString()}</span>
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition disabled:opacity-50"
                            title="Rafraîchir les prospects"
                        >
                            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'Actualisation...' : 'Actualiser'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="p-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-5 gap-4 mb-8">
                    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
                        <p className="text-slate-400 text-xs uppercase tracking-wide">Total Prospects</p>
                        <p className="text-3xl font-black mt-1">{stats.total}</p>
                    </div>
                    <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/30">
                        <p className="text-yellow-400 text-xs uppercase tracking-wide">En Attente</p>
                        <p className="text-3xl font-black mt-1 text-yellow-400">{stats.pending}</p>
                    </div>
                    <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/30">
                        <p className="text-blue-400 text-xs uppercase tracking-wide">Attente Paiement</p>
                        <p className="text-3xl font-black mt-1 text-blue-400">{stats.awaitingPayment}</p>
                    </div>
                    <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/30">
                        <p className="text-green-400 text-xs uppercase tracking-wide">Actifs</p>
                        <p className="text-3xl font-black mt-1 text-green-400">{stats.active}</p>
                    </div>
                    <div className="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/30">
                        <p className="text-emerald-400 text-xs uppercase tracking-wide">Revenue Généré</p>
                        <p className="text-2xl font-black mt-1 text-emerald-400">{formatCurrency(stats.totalRevenue)}</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Rechercher entreprise, contact, référence..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Filter size={18} className="text-slate-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            title="Filtrer par statut"
                            className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-amber-500 outline-none"
                        >
                            <option value="ALL">Tous les statuts</option>
                            <option value="PENDING_APPROVAL">En Attente</option>
                            <option value="QUOTATION_APPROVED">Cotation Approuvée</option>
                            <option value="INVOICE_SENT">Facture Envoyée</option>
                            <option value="PAYMENT_SUBMITTED">Paiement Soumis</option>
                            <option value="ACTIVE">Actifs</option>
                            <option value="REJECTED">Rejetés</option>
                        </select>
                    </div>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-3 gap-6">
                    {/* Prospects List */}
                    <div className="col-span-2 bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-700">
                            <h2 className="font-bold flex items-center gap-2">
                                <Users size={18} /> Liste des Prospects
                                <span className="text-slate-400 text-sm font-normal">({filteredProspects.length})</span>
                            </h2>
                        </div>

                        {loading ? (
                            <div className="p-8 text-center text-slate-400">
                                <RefreshCw size={32} className="animate-spin mx-auto mb-4" />
                                Chargement...
                            </div>
                        ) : filteredProspects.length === 0 ? (
                            <div className="p-8 text-center text-slate-400">
                                Aucun prospect trouvé
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-700">
                                {filteredProspects.map(prospect => {
                                    const statusInfo = STATUS_CONFIG[prospect.status] || STATUS_CONFIG.PENDING_APPROVAL;
                                    const StatusIcon = statusInfo.icon;
                                    const isSelected = selectedProspect?.id === prospect.id;

                                    return (
                                        <div
                                            key={prospect.id}
                                            onClick={() => setSelectedProspect(prospect)}
                                            className={`p-4 cursor-pointer transition ${isSelected ? 'bg-amber-500/10' : 'hover:bg-slate-700/50'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-white">{prospect.companyName}</span>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusInfo.color} ${statusInfo.bgColor} border`}>
                                                            {statusInfo.label}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-slate-400 mt-1">{prospect.fullName}</p>
                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {prospect.reference} • {formatDate(prospect.createdAt)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-emerald-400">{formatCurrency(prospect.totalFirstYear)}</p>
                                                    <p className="text-xs text-slate-500">1ère année</p>
                                                </div>
                                                <ChevronRight size={20} className={`ml-4 transition ${isSelected ? 'text-amber-400' : 'text-slate-600'}`} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Detail Panel */}
                    <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                        {selectedProspect ? (
                            <>
                                <div className="p-4 border-b border-slate-700 bg-slate-700/50">
                                    <p className="text-xs text-slate-400 uppercase tracking-wide">Détails Prospect</p>
                                    <h3 className="font-black text-lg">{selectedProspect.companyName}</h3>
                                    <p className="text-sm text-slate-400">{selectedProspect.reference}</p>
                                </div>

                                <div className="p-4 space-y-4">
                                    {/* Contact Info */}
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Contact</p>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Users size={14} className="text-slate-400" />
                                                <span>{selectedProspect.fullName}</span>
                                                {selectedProspect.position && <span className="text-slate-500">({selectedProspect.position})</span>}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <Mail size={14} className="text-slate-400" />
                                                <span>{selectedProspect.email}</span>
                                            </div>
                                            {selectedProspect.phone && (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Phone size={14} className="text-slate-400" />
                                                    <span>{selectedProspect.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Configuration */}
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Configuration Licences</p>
                                        <div className="grid grid-cols-2 gap-2 text-sm">
                                            <div className="bg-slate-700/50 p-2 rounded-lg">
                                                <span className="text-slate-400">Admins:</span> <span className="font-bold">{selectedProspect.admins}</span>
                                            </div>
                                            <div className="bg-slate-700/50 p-2 rounded-lg">
                                                <span className="text-slate-400">Managers:</span> <span className="font-bold">{selectedProspect.managers}</span>
                                            </div>
                                            <div className="bg-slate-700/50 p-2 rounded-lg">
                                                <span className="text-slate-400">Instructeurs:</span> <span className="font-bold">{selectedProspect.instructors}</span>
                                            </div>
                                            <div className="bg-slate-700/50 p-2 rounded-lg">
                                                <span className="text-slate-400">Agents:</span> <span className="font-bold">{selectedProspect.agents.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Financials */}
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Financier</p>
                                        <div className="bg-emerald-500/10 rounded-xl p-3 border border-emerald-500/30">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Mensuel</span>
                                                <span>{formatCurrency(selectedProspect.estimatedMonthly)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Annuel</span>
                                                <span>{formatCurrency(selectedProspect.estimatedAnnual)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Formation</span>
                                                <span>{formatCurrency(selectedProspect.trainingFees)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-400">Déploiement</span>
                                                <span>{formatCurrency(selectedProspect.deploymentFee)}</span>
                                            </div>
                                            <hr className="border-emerald-500/30 my-2" />
                                            <div className="flex justify-between font-bold text-emerald-400">
                                                <span>Total 1ère Année</span>
                                                <span>{formatCurrency(selectedProspect.totalFirstYear)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Timeline */}
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Timeline</p>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-green-400" />
                                                <span className="text-slate-400">Créé:</span>
                                                <span>{formatDate(selectedProspect.createdAt)}</span>
                                            </div>
                                            {selectedProspect.approvedAt && (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                                                    <span className="text-slate-400">Approuvé:</span>
                                                    <span>{formatDate(selectedProspect.approvedAt)}</span>
                                                </div>
                                            )}
                                            {selectedProspect.invoiceSentAt && (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-indigo-400" />
                                                    <span className="text-slate-400">Facturé:</span>
                                                    <span>{formatDate(selectedProspect.invoiceSentAt)}</span>
                                                </div>
                                            )}
                                            {selectedProspect.paymentSubmittedAt && (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-orange-400" />
                                                    <span className="text-slate-400">Paiement soumis:</span>
                                                    <span>{formatDate(selectedProspect.paymentSubmittedAt)}</span>
                                                </div>
                                            )}
                                            {selectedProspect.paymentConfirmedAt && (
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                                    <span className="text-slate-400">Paiement confirmé:</span>
                                                    <span>{formatDate(selectedProspect.paymentConfirmedAt)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Payment Proof */}
                                    {selectedProspect.paymentProofUrl && (
                                        <div>
                                            <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">Preuve de Paiement</p>
                                            <a
                                                href={selectedProspect.paymentProofUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2 bg-slate-700 px-4 py-2 rounded-lg hover:bg-slate-600 transition"
                                            >
                                                <Eye size={16} /> Voir le document
                                            </a>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="pt-4 border-t border-slate-700 space-y-2">
                                        {selectedProspect.status === 'PENDING_APPROVAL' && (
                                            <>
                                                <button
                                                    onClick={() => handleApprove(selectedProspect.reference)}
                                                    disabled={actionLoading}
                                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 px-4 py-3 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50"
                                                >
                                                    <CheckCircle size={18} /> Approuver Cotation
                                                </button>
                                                <button
                                                    onClick={() => handleReject(selectedProspect.reference)}
                                                    disabled={actionLoading}
                                                    className="w-full flex items-center justify-center gap-2 bg-red-600/20 text-red-400 px-4 py-3 rounded-xl font-bold hover:bg-red-600/30 transition disabled:opacity-50"
                                                >
                                                    <XCircle size={18} /> Rejeter
                                                </button>
                                            </>
                                        )}

                                        {selectedProspect.status === 'QUOTATION_APPROVED' && (
                                            <button
                                                onClick={() => handleSendInvoice(selectedProspect.reference)}
                                                disabled={actionLoading}
                                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 px-4 py-3 rounded-xl font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                                            >
                                                <Send size={18} /> Envoyer Facture
                                            </button>
                                        )}

                                        {selectedProspect.status === 'PAYMENT_SUBMITTED' && (
                                            <button
                                                onClick={() => handleConfirmPayment(selectedProspect.reference)}
                                                disabled={actionLoading}
                                                className="w-full flex items-center justify-center gap-2 bg-green-600 px-4 py-3 rounded-xl font-bold hover:bg-green-700 transition disabled:opacity-50"
                                            >
                                                <CheckCircle size={18} /> Confirmer Paiement &amp; Activer
                                            </button>
                                        )}

                                        {selectedProspect.status === 'ACTIVE' && (
                                            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-center">
                                                <CheckCircle size={24} className="text-green-400 mx-auto mb-2" />
                                                <p className="text-green-400 font-bold">Compte Actif</p>
                                                <p className="text-xs text-green-400/70">Client opérationnel</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="p-8 text-center text-slate-500">
                                <Eye size={48} className="mx-auto mb-4 opacity-30" />
                                <p>Sélectionnez un prospect pour voir les détails</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
