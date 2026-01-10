"use client";

import React, { useState, useMemo } from 'react';
import {
    AlertTriangle, Clock, CheckCircle, XCircle, Users, Bell,
    ChevronRight, Filter, Search, RefreshCw, ArrowUp, Phone,
    Mail, MessageSquare, Timer, TrendingUp, BarChart3, Zap,
    Shield, Building2, UserCheck, AlertCircle
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════
// TYPES & MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

type EscaladeLevel = 'L1' | 'L2' | 'L3' | 'EXEC';
type TicketStatus = 'OPEN' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'ESCALATED' | 'RESOLVED';
type TicketSource = 'ZONE_GRISE' | 'HSE_INCIDENT' | 'MASTER_CAUTION' | 'PERMIT_EXPIRED' | 'ENVIRO_GUARD';

interface EscaladeTicket {
    id: string;
    source: TicketSource;
    title: string;
    description: string;
    level: EscaladeLevel;
    status: TicketStatus;
    createdAt: Date;
    acknowledgedAt?: Date;
    escalatedAt?: Date;
    resolvedAt?: Date;
    assignee?: string;
    company: string;
    agent?: string;
    deadline: Date;
    timeRemaining: number; // minutes
    notifications: { channel: string; sentAt: Date }[];
}

const MOCK_TICKETS: EscaladeTicket[] = [
    {
        id: 'ESC-001',
        source: 'ZONE_GRISE',
        title: 'Score Zone Grise non validé',
        description: 'Agent MUKENDI Jean - Score pratique 74% en attente validation superviseur depuis 22h',
        level: 'L2',
        status: 'ESCALATED',
        createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        escalatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        company: 'MMG Kinsevere',
        agent: 'Jean MUKENDI',
        deadline: new Date(Date.now() + 2 * 60 * 60 * 1000),
        timeRemaining: 120,
        notifications: [
            { channel: 'EMAIL', sentAt: new Date(Date.now() - 22 * 60 * 60 * 1000) },
            { channel: 'SMS', sentAt: new Date(Date.now() - 12 * 60 * 60 * 1000) },
        ],
    },
    {
        id: 'ESC-002',
        source: 'HSE_INCIDENT',
        title: 'Incident HSE non clôturé',
        description: 'Near-miss zone concassage - Investigation en cours depuis 18h',
        level: 'L1',
        status: 'IN_PROGRESS',
        createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
        acknowledgedAt: new Date(Date.now() - 16 * 60 * 60 * 1000),
        assignee: 'Marie KABONGO',
        company: 'Tenke Fungurume',
        deadline: new Date(Date.now() + 6 * 60 * 60 * 1000),
        timeRemaining: 360,
        notifications: [
            { channel: 'EMAIL', sentAt: new Date(Date.now() - 18 * 60 * 60 * 1000) },
        ],
    },
    {
        id: 'ESC-003',
        source: 'MASTER_CAUTION',
        title: 'Master Caution Critique',
        description: 'Score global EPS à 58% - Intervention immédiate requise',
        level: 'L3',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 45 * 60 * 1000),
        company: 'NB Mining',
        deadline: new Date(Date.now() + 15 * 60 * 1000),
        timeRemaining: 15,
        notifications: [
            { channel: 'EMAIL', sentAt: new Date(Date.now() - 45 * 60 * 1000) },
            { channel: 'SMS', sentAt: new Date(Date.now() - 30 * 60 * 1000) },
            { channel: 'PHONE', sentAt: new Date(Date.now() - 15 * 60 * 1000) },
        ],
    },
    {
        id: 'ESC-004',
        source: 'PERMIT_EXPIRED',
        title: 'Permis expiré J+3',
        description: '3 agents avec permis Travail en Hauteur expiré depuis 3 jours',
        level: 'L2',
        status: 'ACKNOWLEDGED',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        acknowledgedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        assignee: 'Patrick KASONGO',
        company: 'Kamoa Copper',
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000),
        timeRemaining: 1440,
        notifications: [
            { channel: 'EMAIL', sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        ],
    },
    {
        id: 'ESC-005',
        source: 'ENVIRO_GUARD',
        title: 'Dépassement Limite Poussières',
        description: 'Zone Concassage - 97% de la limite légale atteinte',
        level: 'L1',
        status: 'RESOLVED',
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        acknowledgedAt: new Date(Date.now() - 46 * 60 * 60 * 1000),
        resolvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        assignee: 'Sophie LUNDA',
        company: 'MMG Kinsevere',
        deadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
        timeRemaining: 0,
        notifications: [],
    },
];

// ═══════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════

function getSourceConfig(source: TicketSource) {
    const configs: Record<TicketSource, { icon: any; color: string; label: string }> = {
        'ZONE_GRISE': { icon: AlertCircle, color: 'bg-purple-500', label: 'Zone Grise' },
        'HSE_INCIDENT': { icon: Shield, color: 'bg-red-500', label: 'HSE Incident' },
        'MASTER_CAUTION': { icon: AlertTriangle, color: 'bg-amber-500', label: 'Master Caution' },
        'PERMIT_EXPIRED': { icon: Clock, color: 'bg-orange-500', label: 'Permis Expiré' },
        'ENVIRO_GUARD': { icon: Building2, color: 'bg-emerald-500', label: 'Enviro-Guard' },
    };
    return configs[source];
}

function getLevelConfig(level: EscaladeLevel) {
    const configs: Record<EscaladeLevel, { color: string; label: string; bg: string }> = {
        'L1': { color: 'text-blue-400', label: 'Niveau 1', bg: 'bg-blue-500/20 border-blue-500/50' },
        'L2': { color: 'text-amber-400', label: 'Niveau 2', bg: 'bg-amber-500/20 border-amber-500/50' },
        'L3': { color: 'text-orange-400', label: 'Niveau 3', bg: 'bg-orange-500/20 border-orange-500/50' },
        'EXEC': { color: 'text-red-400', label: 'Direction', bg: 'bg-red-500/20 border-red-500/50' },
    };
    return configs[level];
}

function getStatusConfig(status: TicketStatus) {
    const configs: Record<TicketStatus, { color: string; label: string; icon: any }> = {
        'OPEN': { color: 'text-red-400 bg-red-500/20', label: 'Ouvert', icon: AlertCircle },
        'ACKNOWLEDGED': { color: 'text-blue-400 bg-blue-500/20', label: 'Acquitté', icon: CheckCircle },
        'IN_PROGRESS': { color: 'text-amber-400 bg-amber-500/20', label: 'En cours', icon: Clock },
        'ESCALATED': { color: 'text-orange-400 bg-orange-500/20', label: 'Escaladé', icon: ArrowUp },
        'RESOLVED': { color: 'text-emerald-400 bg-emerald-500/20', label: 'Résolu', icon: CheckCircle },
    };
    return configs[status];
}

function formatTimeRemaining(minutes: number): string {
    if (minutes <= 0) return 'Expiré';
    if (minutes < 60) return `${minutes}min`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
    return `${Math.floor(minutes / 1440)}j ${Math.floor((minutes % 1440) / 60)}h`;
}

function TicketCard({ ticket, onAcknowledge, onResolve }: { ticket: EscaladeTicket; onAcknowledge: () => void; onResolve: () => void }) {
    const source = getSourceConfig(ticket.source);
    const level = getLevelConfig(ticket.level);
    const status = getStatusConfig(ticket.status);
    const StatusIcon = status.icon;
    const SourceIcon = source.icon;

    const isUrgent = ticket.timeRemaining < 60 && ticket.status !== 'RESOLVED';
    const isExpired = ticket.timeRemaining <= 0 && ticket.status !== 'RESOLVED';

    return (
        <div className={`rounded-2xl p-5 border transition-all ${level.bg} ${isUrgent ? 'animate-pulse' : ''}`}>
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 ${source.color} rounded-xl flex items-center justify-center`}>
                        <SourceIcon className="text-white" size={20} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs text-slate-500">{ticket.id}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${status.color}`}>
                                {status.label}
                            </span>
                        </div>
                        <h3 className="font-bold text-slate-50">{ticket.title}</h3>
                        <p className="text-sm text-slate-400 mt-1">{ticket.description}</p>
                    </div>
                </div>
                <div className="text-right">
                    <span className={`px-2 py-1 rounded-lg text-xs font-black ${level.color} border ${level.bg}`}>
                        {level.label}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                <span className="flex items-center gap-1">
                    <Building2 size={12} />
                    {ticket.company}
                </span>
                {ticket.agent && (
                    <span className="flex items-center gap-1">
                        <UserCheck size={12} />
                        {ticket.agent}
                    </span>
                )}
                {ticket.assignee && (
                    <span className="flex items-center gap-1">
                        <Users size={12} />
                        Assigné: {ticket.assignee}
                    </span>
                )}
            </div>

            {/* Timeline */}
            <div className="flex items-center gap-2 mb-4">
                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${isExpired ? 'bg-red-500/30 text-red-400' : isUrgent ? 'bg-amber-500/30 text-amber-400' : 'bg-slate-700/50 text-slate-400'}`}>
                    <Timer size={12} />
                    <span className="text-xs font-bold">
                        {isExpired ? '⚠️ EXPIRÉ' : formatTimeRemaining(ticket.timeRemaining)}
                    </span>
                </div>
                {ticket.notifications.map((notif, idx) => (
                    <div key={idx} className="w-6 h-6 bg-slate-700 rounded-lg flex items-center justify-center" title={`${notif.channel} - ${notif.sentAt.toLocaleTimeString()}`}>
                        {notif.channel === 'EMAIL' && <Mail size={12} className="text-blue-400" />}
                        {notif.channel === 'SMS' && <MessageSquare size={12} className="text-green-400" />}
                        {notif.channel === 'PHONE' && <Phone size={12} className="text-red-400" />}
                    </div>
                ))}
            </div>

            {/* Actions */}
            {ticket.status !== 'RESOLVED' && (
                <div className="flex gap-2">
                    {ticket.status === 'OPEN' && (
                        <button
                            onClick={onAcknowledge}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition"
                        >
                            <CheckCircle size={14} />
                            Acquitter
                        </button>
                    )}
                    {(ticket.status === 'ACKNOWLEDGED' || ticket.status === 'IN_PROGRESS') && (
                        <button
                            onClick={onResolve}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition"
                        >
                            <CheckCircle size={14} />
                            Résoudre
                        </button>
                    )}
                    {ticket.status === 'ESCALATED' && (
                        <>
                            <button
                                onClick={onAcknowledge}
                                className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition"
                            >
                                <Bell size={14} />
                                Prendre en charge
                            </button>
                            <button
                                onClick={onResolve}
                                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition"
                            >
                                <CheckCircle size={14} />
                                Résoudre
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function EscaladePage() {
    const [tickets, setTickets] = useState<EscaladeTicket[]>(MOCK_TICKETS);
    const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'escalated' | 'resolved'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTickets = useMemo(() => {
        let filtered = tickets;

        if (activeFilter === 'open') {
            filtered = filtered.filter(t => t.status === 'OPEN' || t.status === 'ACKNOWLEDGED');
        } else if (activeFilter === 'escalated') {
            filtered = filtered.filter(t => t.status === 'ESCALATED' || t.status === 'IN_PROGRESS');
        } else if (activeFilter === 'resolved') {
            filtered = filtered.filter(t => t.status === 'RESOLVED');
        }

        if (searchQuery) {
            filtered = filtered.filter(t =>
                t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.id.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return filtered.sort((a, b) => a.timeRemaining - b.timeRemaining);
    }, [tickets, activeFilter, searchQuery]);

    const stats = useMemo(() => ({
        open: tickets.filter(t => t.status === 'OPEN').length,
        inProgress: tickets.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ACKNOWLEDGED').length,
        escalated: tickets.filter(t => t.status === 'ESCALATED').length,
        resolved: tickets.filter(t => t.status === 'RESOLVED').length,
        critical: tickets.filter(t => t.timeRemaining < 60 && t.status !== 'RESOLVED').length,
    }), [tickets]);

    const handleAcknowledge = (ticketId: string) => {
        setTickets(prev => prev.map(t =>
            t.id === ticketId ? { ...t, status: 'IN_PROGRESS' as TicketStatus, acknowledgedAt: new Date() } : t
        ));
    };

    const handleResolve = (ticketId: string) => {
        setTickets(prev => prev.map(t =>
            t.id === ticketId ? { ...t, status: 'RESOLVED' as TicketStatus, resolvedAt: new Date(), timeRemaining: 0 } : t
        ));
    };

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">

            {/* HEADER */}
            <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/30 relative">
                        <Zap className="text-white" size={28} />
                        {stats.critical > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] font-black flex items-center justify-center animate-pulse">
                                {stats.critical}
                            </span>
                        )}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-50 tracking-tight">Centre d'Escalade</h1>
                        <p className="text-slate-500 text-sm">Tickets critiques • Délai 24h • Auto-escalade</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
                        <RefreshCw size={16} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* STATS ROW */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
                    <p className="text-2xl font-black text-red-400">{stats.open}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Ouverts</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
                    <p className="text-2xl font-black text-amber-400">{stats.escalated}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Escaladés</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4">
                    <p className="text-2xl font-black text-blue-400">{stats.inProgress}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">En cours</p>
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4">
                    <p className="text-2xl font-black text-emerald-400">{stats.resolved}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Résolus</p>
                </div>
                <div className={`${stats.critical > 0 ? 'bg-red-500/20 border-red-500/50 animate-pulse' : 'bg-slate-800/50 border-slate-700'} border rounded-2xl p-4`}>
                    <p className={`text-2xl font-black ${stats.critical > 0 ? 'text-red-400' : 'text-slate-400'}`}>{stats.critical}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">Critiques (&lt;1h)</p>
                </div>
            </div>

            {/* FILTERS */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex gap-2">
                    {[
                        { id: 'all', label: 'Tous' },
                        { id: 'open', label: 'Ouverts', count: stats.open },
                        { id: 'escalated', label: 'Escaladés', count: stats.escalated },
                        { id: 'resolved', label: 'Résolus' },
                    ].map(filter => (
                        <button
                            key={filter.id}
                            onClick={() => setActiveFilter(filter.id as any)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 ${activeFilter === filter.id
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                                }`}
                        >
                            {filter.label}
                            {filter.count !== undefined && filter.count > 0 && (
                                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${filter.id === 'escalated' ? 'bg-amber-500 text-black' : 'bg-red-500 text-white'
                                    }`}>
                                    {filter.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            {/* TICKETS LIST */}
            <div className="space-y-4">
                {filteredTickets.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
                        <p className="font-bold">Aucun ticket à afficher</p>
                        <p className="text-sm">Tous les tickets ont été traités 🎉</p>
                    </div>
                ) : (
                    filteredTickets.map(ticket => (
                        <TicketCard
                            key={ticket.id}
                            ticket={ticket}
                            onAcknowledge={() => handleAcknowledge(ticket.id)}
                            onResolve={() => handleResolve(ticket.id)}
                        />
                    ))
                )}
            </div>

            {/* ESCALATION TIMELINE LEGEND */}
            <div className="mt-8 p-6 bg-slate-900/50 rounded-2xl border border-slate-800">
                <h3 className="font-black mb-4">📋 Règles d'Escalade Automatique</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5"></div>
                        <div>
                            <p className="font-bold text-blue-400">L1 - Superviseur</p>
                            <p className="text-slate-500">Délai: 4h • Email</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5"></div>
                        <div>
                            <p className="font-bold text-amber-400">L2 - Manager</p>
                            <p className="text-slate-500">Délai: 8h • Email + SMS</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5"></div>
                        <div>
                            <p className="font-bold text-orange-400">L3 - Directeur</p>
                            <p className="text-slate-500">Délai: 12h • Email + SMS + Appel</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5"></div>
                        <div>
                            <p className="font-bold text-red-400">EXEC - DG</p>
                            <p className="text-slate-500">Délai: 24h • Tous canaux</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
