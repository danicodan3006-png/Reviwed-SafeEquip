'use client';

import { useState, useEffect, useRef } from 'react';
import {
    Shield, Users, Search, Filter, Eye, CheckCircle, XCircle, Clock, FileText,
    CreditCard, Building2, Mail, Phone, Calendar, DollarSign, ChevronRight,
    RefreshCw, Send, AlertTriangle, Zap, ArrowRight, ExternalLink, Lock, Unlock,
    Loader2, Bell, Activity, Crown
} from 'lucide-react';
import { getProspects, approveQuotation, sendInvoice, confirmPayment, rejectProspect } from '@/lib/actions/onboarding';

// ─── Status configuration ──────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, {
    label: string; color: string; bg: string; border: string; icon: any; step: number;
}> = {
    PENDING_APPROVAL:  { label: 'Demande Reçue',     color: 'text-yellow-400',  bg: 'bg-yellow-500/10',  border: 'border-yellow-500/30',  icon: Clock,         step: 1 },
    QUOTATION_APPROVED:{ label: 'Cotation Approuvée', color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/30',    icon: CheckCircle,   step: 2 },
    INVOICE_SENT:      { label: 'Facture Envoyée',    color: 'text-indigo-400',  bg: 'bg-indigo-500/10',  border: 'border-indigo-500/30',  icon: FileText,      step: 3 },
    PAYMENT_SUBMITTED: { label: 'Paiement Soumis',   color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/30',  icon: CreditCard,    step: 4 },
    PAYMENT_CONFIRMED: { label: 'Paiement Confirmé', color: 'text-teal-400',    bg: 'bg-teal-500/10',    border: 'border-teal-500/30',    icon: CheckCircle,   step: 5 },
    ACTIVE:            { label: 'Compte Actif',       color: 'text-green-400',   bg: 'bg-green-500/10',   border: 'border-green-500/30',   icon: Zap,           step: 6 },
    REJECTED:          { label: 'Rejeté',             color: 'text-red-400',     bg: 'bg-red-500/10',     border: 'border-red-500/30',     icon: XCircle,       step: 0 },
};

// ─── Pipeline steps ────────────────────────────────────────────────────────────
const PIPELINE = [
    { status: 'PENDING_APPROVAL',   label: 'Demande',   icon: Bell },
    { status: 'QUOTATION_APPROVED', label: 'Cotation',  icon: CheckCircle },
    { status: 'INVOICE_SENT',       label: 'Facture',   icon: FileText },
    { status: 'PAYMENT_SUBMITTED',  label: 'Paiement',  icon: CreditCard },
    { status: 'ACTIVE',             label: 'Actif',     icon: Zap },
];

type Prospect = {
    id: string; reference: string; fullName: string; companyName: string;
    email: string; phone: string | null; position: string | null;
    status: string;
    admins: number; managers: number; instructors: number; dataclercs: number; agents: number;
    estimatedMonthly: number | null; estimatedAnnual: number | null;
    trainingFees: number | null; deploymentFee: number; totalFirstYear: number | null;
    paymentProofUrl: string | null; message: string | null;
    createdAt: string; approvedAt: string | null; invoiceSentAt: string | null;
    paymentSubmittedAt: string | null; paymentConfirmedAt: string | null;
};

const fmt = {
    date: (d: string | null) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
    time: (d: string | null) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—',
    money: (n: number | null) => n !== null ? `$${n.toLocaleString()}` : '—',
};

export default function WatchtowerProspectsPage() {
    const [prospects, setProspects] = useState<Prospect[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastRefresh, setLastRefresh] = useState(new Date());
    const [selected, setSelected] = useState<Prospect | null>(null);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
    const [confirmDialog, setConfirmDialog] = useState<{ action: string; ref: string; label: string } | null>(null);
    const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ── Load ──────────────────────────────────────────────────────────────────
    const load = async (manual = false) => {
        manual ? setRefreshing(true) : (!prospects.length && setLoading(true));
        const result = await getProspects(statusFilter !== 'ALL' ? { status: statusFilter } : undefined);
        if (result.success) {
            setProspects(result.prospects as Prospect[]);
            setLastRefresh(new Date());
            // Keep selected in sync
            if (selected) {
                const updated = (result.prospects as Prospect[]).find(p => p.id === selected.id);
                if (updated) setSelected(updated);
            }
        }
        setLoading(false);
        setRefreshing(false);
    };

    useEffect(() => { load(); }, [statusFilter]);
    useEffect(() => {
        const t = setInterval(load, 30000);
        return () => clearInterval(t);
    }, [statusFilter]);

    // ── Feedback ──────────────────────────────────────────────────────────────
    const showFeedback = (type: 'success' | 'error', msg: string) => {
        if (feedbackTimeout.current) clearTimeout(feedbackTimeout.current);
        setActionFeedback({ type, msg });
        feedbackTimeout.current = setTimeout(() => setActionFeedback(null), 4000);
    };

    // ── Action dispatcher ─────────────────────────────────────────────────────
    const runAction = async (action: string, reference: string) => {
        setActionLoading(true);
        setConfirmDialog(null);
        try {
            let result: any;
            if (action === 'approve')         result = await approveQuotation(reference, 'zeus-admin');
            else if (action === 'invoice')    result = await sendInvoice(reference, '');
            else if (action === 'confirm')    result = await confirmPayment(reference, 'zeus-admin');
            else if (action === 'reject')     result = await rejectProspect(reference);

            if (result?.success) {
                showFeedback('success', 'Action effectuée avec succès ✓');
                await load();
            } else {
                showFeedback('error', result?.error || 'Erreur inattendue');
            }
        } catch (e) {
            showFeedback('error', 'Erreur réseau ou serveur');
        }
        setActionLoading(false);
    };

    const ask = (action: string, ref: string, label: string) => setConfirmDialog({ action, ref, label });

    // ── Stats ─────────────────────────────────────────────────────────────────
    const stats = {
        total:        prospects.length,
        pending:      prospects.filter(p => p.status === 'PENDING_APPROVAL').length,
        paymentReady: prospects.filter(p => p.status === 'PAYMENT_SUBMITTED').length,
        active:       prospects.filter(p => p.status === 'ACTIVE').length,
        revenue:      prospects.filter(p => p.status === 'ACTIVE').reduce((s, p) => s + (p.totalFirstYear || 0), 0),
    };

    const filtered = prospects.filter(p =>
        [p.companyName, p.fullName, p.reference, p.email].some(v =>
            v?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-[#020617] text-slate-300 font-sans">

            {/* ── TOAST FEEDBACK ── */}
            {actionFeedback && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border text-sm font-bold transition-all
                    ${actionFeedback.type === 'success'
                        ? 'bg-green-500/10 border-green-500/40 text-green-400'
                        : 'bg-red-500/10 border-red-500/40 text-red-400'}`}>
                    {actionFeedback.type === 'success' ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                    {actionFeedback.msg}
                </div>
            )}

            {/* ── CONFIRM DIALOG ── */}
            {confirmDialog && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-sm w-full shadow-2xl">
                        <AlertTriangle size={36} className="text-amber-400 mb-4" />
                        <h3 className="text-xl font-black text-white mb-2">Confirmer l&apos;action</h3>
                        <p className="text-slate-400 mb-6 text-sm">{confirmDialog.label}</p>
                        <div className="flex gap-3">
                            <button onClick={() => setConfirmDialog(null)}
                                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition">
                                Annuler
                            </button>
                            <button onClick={() => runAction(confirmDialog.action, confirmDialog.ref)}
                                disabled={actionLoading}
                                className="flex-1 px-4 py-3 bg-amber-500 text-slate-950 rounded-xl text-sm font-black hover:bg-amber-400 transition disabled:opacity-50">
                                {actionLoading ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Confirmer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── HEADER ── */}
            <header className="sticky top-0 z-30 bg-[#020617]/90 backdrop-blur-xl border-b border-white/5 px-8 py-4">
                <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center">
                            <Shield size={20} className="text-amber-400" />
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-white tracking-tight">Watchtower</h1>
                            <p className="text-[10px] font-black uppercase tracking-widest text-amber-500/60">Pipeline Prospects</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                            Auto-refresh 30s · {lastRefresh.toLocaleTimeString()}
                        </span>
                        <button onClick={() => load(true)} disabled={refreshing}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:border-amber-500/30 transition disabled:opacity-50">
                            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'Actualisation...' : 'Actualiser'}
                        </button>
                    </div>
                </div>
            </header>

            <main className="p-8 max-w-screen-2xl mx-auto space-y-8">

                {/* ── KPI CARDS ── */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                        { label: 'Total',            val: stats.total,                   color: 'text-slate-300', bg: 'bg-white/5',           border: 'border-white/10' },
                        { label: 'En Attente',        val: stats.pending,                 color: 'text-yellow-400', bg: 'bg-yellow-500/10',    border: 'border-yellow-500/20' },
                        { label: 'Paiement à Valider',val: stats.paymentReady,            color: 'text-orange-400', bg: 'bg-orange-500/10',    border: 'border-orange-500/20' },
                        { label: 'Actifs',            val: stats.active,                  color: 'text-green-400',  bg: 'bg-green-500/10',     border: 'border-green-500/20' },
                        { label: 'Revenue Généré',    val: fmt.money(stats.revenue),      color: 'text-emerald-400',bg: 'bg-emerald-500/10',   border: 'border-emerald-500/20' },
                    ].map((s, i) => (
                        <div key={i} className={`${s.bg} ${s.border} border rounded-2xl p-4`}>
                            <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">{s.label}</p>
                            <p className={`text-2xl font-black ${s.color}`}>{s.val}</p>
                        </div>
                    ))}
                </div>

                {/* ── FILTERS ── */}
                <div className="flex items-center gap-4 flex-wrap">
                    <div className="relative flex-1 min-w-[260px] max-w-md">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input type="text" placeholder="Société, contact, référence..."
                            value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-slate-500 focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30 outline-none transition" />
                    </div>
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                        title="Filtrer par statut"
                        className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:border-amber-500/50 outline-none">
                        <option value="ALL">Tous</option>
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                            <option key={k} value={k}>{v.label}</option>
                        ))}
                    </select>
                </div>

                {/* ── MAIN GRID ── */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                    {/* LIST */}
                    <div className="xl:col-span-2 bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                            <h2 className="font-black text-white flex items-center gap-2">
                                <Users size={16} className="text-amber-400" /> Prospects
                                <span className="text-slate-500 font-normal text-sm">({filtered.length})</span>
                            </h2>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center p-16 text-slate-500 gap-3">
                                <Loader2 size={24} className="animate-spin" /> Chargement...
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="p-16 text-center text-slate-600">
                                <Users size={48} className="mx-auto mb-4 opacity-30" />
                                <p>Aucun prospect trouvé</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/5">
                                {filtered.map(p => {
                                    const s = STATUS_CONFIG[p.status] || STATUS_CONFIG.PENDING_APPROVAL;
                                    const SIcon = s.icon;
                                    const isActive = selected?.id === p.id;
                                    return (
                                        <div key={p.id} onClick={() => setSelected(p)}
                                            className={`px-6 py-4 cursor-pointer transition-all ${isActive
                                                ? 'bg-amber-500/5 border-l-2 border-amber-500'
                                                : 'hover:bg-white/[0.03] border-l-2 border-transparent'}`}>
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-black text-white truncate">{p.companyName}</span>
                                                        <span className={`text-[10px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full border ${s.color} ${s.bg} ${s.border} shrink-0`}>
                                                            {s.label}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-slate-400 truncate">{p.fullName}</p>
                                                    <p className="text-[11px] text-slate-600 mt-0.5">{p.reference} · {fmt.date(p.createdAt)}</p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className="font-black text-emerald-400 text-sm">{fmt.money(p.totalFirstYear)}</p>
                                                    <p className="text-[10px] text-slate-600">1ère année</p>
                                                </div>
                                                <ChevronRight size={16} className={isActive ? 'text-amber-400' : 'text-slate-600'} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* DETAIL PANEL */}
                    <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden flex flex-col">
                        {selected ? (
                            <>
                                {/* Header */}
                                <div className="p-6 border-b border-white/5 bg-white/[0.02]">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Dossier Prospect</p>
                                    <h3 className="text-lg font-black text-white">{selected.companyName}</h3>
                                    <p className="text-sm text-slate-400">{selected.reference}</p>
                                </div>

                                {/* Pipeline stepper */}
                                <div className="px-6 py-4 border-b border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3">Progression</p>
                                    <div className="flex items-center gap-1">
                                        {PIPELINE.map((step, i) => {
                                            const current = STATUS_CONFIG[selected.status]?.step ?? 0;
                                            const stepNum = STATUS_CONFIG[step.status]?.step ?? 0;
                                            const done = current > stepNum;
                                            const active = current === stepNum;
                                            const StepIcon = step.icon;
                                            return (
                                                <div key={step.status} className="flex items-center gap-1 flex-1">
                                                    <div className={`flex flex-col items-center gap-1 flex-1`}>
                                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all
                                                            ${done ? 'bg-green-500/20 border-green-500/50 text-green-400'
                                                                : active ? 'bg-amber-500/20 border-amber-500/60 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                                                                    : 'bg-white/5 border-white/10 text-slate-600'}`}>
                                                            {done ? <CheckCircle size={14} /> : <StepIcon size={13} />}
                                                        </div>
                                                        <p className={`text-[8px] font-black uppercase tracking-wide text-center leading-tight
                                                            ${done ? 'text-green-400' : active ? 'text-amber-400' : 'text-slate-600'}`}>
                                                            {step.label}
                                                        </p>
                                                    </div>
                                                    {i < PIPELINE.length - 1 && (
                                                        <div className={`h-[1px] w-4 shrink-0 mb-4 ${done ? 'bg-green-500/40' : 'bg-white/10'}`} />
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Info */}
                                <div className="p-6 space-y-5 overflow-y-auto flex-1">

                                    {/* Contact */}
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Contact</p>
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Users size={13} className="text-slate-500 shrink-0" />
                                                <span className="text-white">{selected.fullName}</span>
                                                {selected.position && <span className="text-slate-500">({selected.position})</span>}
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <Mail size={13} className="text-slate-500 shrink-0" />
                                                <span className="text-slate-300">{selected.email}</span>
                                            </div>
                                            {selected.phone && (
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Phone size={13} className="text-slate-500 shrink-0" />
                                                    <span>{selected.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Licences */}
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Licences demandées</p>
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            {[
                                                { label: '👑 Super Admin',    val: selected.admins },
                                                { label: '📊 Managers',       val: selected.managers },
                                                { label: '🛡️ Superviseurs',   val: selected.instructors },
                                                { label: '📝 Data Clerks',    val: selected.dataclercs },
                                                { label: '👷 Agents (Terrain)',val: selected.agents.toLocaleString() },
                                            ].map((r, i) => (
                                                <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-2">
                                                    <p className="text-slate-500 text-[10px]">{r.label}</p>
                                                    <p className="font-black text-white">{r.val}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Financial */}
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Financier</p>
                                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 space-y-1.5 text-sm">
                                            {[
                                                { label: 'Mensuel estimé',   val: selected.estimatedMonthly },
                                                { label: 'Annuel licences',  val: selected.estimatedAnnual },
                                                { label: 'Formation',        val: selected.trainingFees },
                                                { label: 'Déploiement',      val: selected.deploymentFee },
                                            ].map((r, i) => (
                                                <div key={i} className="flex justify-between">
                                                    <span className="text-slate-500">{r.label}</span>
                                                    <span className="font-bold">{fmt.money(r.val)}</span>
                                                </div>
                                            ))}
                                            <div className="flex justify-between pt-2 border-t border-emerald-500/20 font-black text-emerald-400">
                                                <span>Total 1ère Année</span>
                                                <span>{fmt.money(selected.totalFirstYear)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Timeline */}
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Timeline</p>
                                        <div className="space-y-2 text-xs">
                                            {[
                                                { dot: 'bg-slate-400',  label: 'Créé',             val: selected.createdAt },
                                                { dot: 'bg-blue-400',   label: 'Cotation approuvée', val: selected.approvedAt },
                                                { dot: 'bg-indigo-400', label: 'Facture envoyée',  val: selected.invoiceSentAt },
                                                { dot: 'bg-orange-400', label: 'Paiement soumis',  val: selected.paymentSubmittedAt },
                                                { dot: 'bg-green-400',  label: 'Paiement confirmé',val: selected.paymentConfirmedAt },
                                            ].filter(r => r.val).map((r, i) => (
                                                <div key={i} className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${r.dot}`} />
                                                    <span className="text-slate-500 shrink-0">{r.label}:</span>
                                                    <span className="text-slate-300">{fmt.time(r.val)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Payment Proof */}
                                    {selected.paymentProofUrl && (
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Preuve de Paiement</p>
                                            <a href={selected.paymentProofUrl} target="_blank" rel="noopener noreferrer"
                                                className="flex items-center gap-2 bg-white/5 border border-white/10 hover:border-white/20 px-4 py-2.5 rounded-xl text-sm font-bold transition text-white">
                                                <Eye size={14} /> Voir le document <ExternalLink size={12} className="ml-auto text-slate-500" />
                                            </a>
                                        </div>
                                    )}

                                    {/* Message */}
                                    {selected.message && (
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Message du prospect</p>
                                            <p className="text-sm text-slate-400 bg-white/5 border border-white/5 rounded-xl p-3 italic">&ldquo;{selected.message}&rdquo;</p>
                                        </div>
                                    )}

                                    {/* ── ACTION BUTTONS ── */}
                                    <div className="pt-4 border-t border-white/5 space-y-2">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
                                            <Activity size={10} /> Action requise
                                        </p>

                                        {/* Step 1 → Approve */}
                                        {selected.status === 'PENDING_APPROVAL' && (
                                            <>
                                                <button disabled={actionLoading}
                                                    onClick={() => ask('approve', selected.reference, `Approuver la cotation de ${selected.companyName} et envoyer la facture proforma ?`)}
                                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 rounded-xl font-black text-sm transition disabled:opacity-50">
                                                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                                                    Approuver Cotation
                                                </button>
                                                <button disabled={actionLoading}
                                                    onClick={() => ask('reject', selected.reference, `Rejeter définitivement la demande de ${selected.companyName} ?`)}
                                                    className="w-full flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 px-4 py-3 rounded-xl font-black text-sm transition disabled:opacity-50">
                                                    <XCircle size={16} /> Rejeter la Demande
                                                </button>
                                            </>
                                        )}

                                        {/* Step 2 → Send Invoice */}
                                        {selected.status === 'QUOTATION_APPROVED' && (
                                            <button disabled={actionLoading}
                                                onClick={() => ask('invoice', selected.reference, `Marquer la facture comme envoyée à ${selected.email} ?`)}
                                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-3 rounded-xl font-black text-sm transition disabled:opacity-50">
                                                {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                                                Marquer Facture Envoyée
                                            </button>
                                        )}

                                        {/* Step 3 → Waiting for payment (informational) */}
                                        {selected.status === 'INVOICE_SENT' && (
                                            <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-2xl p-4 text-center">
                                                <Clock size={20} className="text-indigo-400 mx-auto mb-2" />
                                                <p className="text-indigo-400 font-black text-sm">Facture envoyée</p>
                                                <p className="text-xs text-indigo-400/60 mt-1">En attente du paiement du client</p>
                                            </div>
                                        )}

                                        {/* Step 4 → Confirm Payment & Activate */}
                                        {selected.status === 'PAYMENT_SUBMITTED' && (
                                            <>
                                                <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 mb-2">
                                                    <p className="text-orange-400 font-black text-xs flex items-center gap-2">
                                                        <CreditCard size={12} /> Preuve de paiement reçue
                                                    </p>
                                                    <p className="text-orange-400/60 text-[10px] mt-1">Vérifiez le document avant de confirmer</p>
                                                </div>
                                                <button disabled={actionLoading}
                                                    onClick={() => ask('confirm', selected.reference, `Confirmer le paiement et ACTIVER le compte de ${selected.companyName} ? Cette action créera l'entreprise dans la base de données et enverra les identifiants d'accès.`)}
                                                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-3 rounded-xl font-black text-sm transition disabled:opacity-50 shadow-[0_0_20px_rgba(34,197,94,0.2)]">
                                                    {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Unlock size={16} />}
                                                    Confirmer Paiement &amp; Activer Compte
                                                </button>
                                                <button disabled={actionLoading}
                                                    onClick={() => ask('reject', selected.reference, `Rejeter le paiement de ${selected.companyName} ?`)}
                                                    className="w-full flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 px-4 py-3 rounded-xl font-black text-sm transition disabled:opacity-50">
                                                    <XCircle size={16} /> Rejeter le Paiement
                                                </button>
                                            </>
                                        )}

                                        {/* Step 5 → Active */}
                                        {selected.status === 'ACTIVE' && (
                                            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 text-center">
                                                <Zap size={24} className="text-green-400 mx-auto mb-2" />
                                                <p className="text-green-400 font-black">Compte Opérationnel</p>
                                                <p className="text-xs text-green-400/60 mt-1">Client actif · Accès accordé</p>
                                            </div>
                                        )}

                                        {/* Rejected */}
                                        {selected.status === 'REJECTED' && (
                                            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-center">
                                                <XCircle size={24} className="text-red-400 mx-auto mb-2" />
                                                <p className="text-red-400 font-black">Dossier Rejeté</p>
                                                <p className="text-xs text-red-400/60 mt-1">Demande refusée</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-600">
                                <Eye size={48} className="mb-4 opacity-20" />
                                <p className="font-bold">Sélectionnez un prospect</p>
                                <p className="text-sm mt-1 opacity-70">pour voir les détails et effectuer des actions</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
