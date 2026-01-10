"use client";

// components/AlertsPanel.tsx
// Panneau d'alertes pour le Dashboard
// Affiche les alertes triées par priorité avec actions

import React, { useState } from 'react';
import { Bell, Check, Clock, XCircle, ChevronRight, AlertTriangle, Filter } from 'lucide-react';
import { useAlerts } from '@/lib/useAlerts';
import { AlertPriority, AlertSource, PRIORITY_CONFIG } from '@/lib/alertsSystem';

// ═══════════════════════════════════════════════════════════════════════
// ALERT BADGE (pour sidebar)
// ═══════════════════════════════════════════════════════════════════════

export function AlertBadge({ count }: { count: number }) {
    if (count === 0) return null;

    return (
        <span className={`
            absolute -top-1 -right-1 min-w-5 h-5 
            flex items-center justify-center 
            text-xs font-black text-white 
            bg-red-500 rounded-full 
            animate-pulse
        `}>
            {count > 99 ? '99+' : count}
        </span>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// ALERT CARD
// ═══════════════════════════════════════════════════════════════════════

interface AlertCardProps {
    alert: {
        id: string;
        priority: AlertPriority;
        status: string;
        title: string;
        message: string;
        icon: string;
        createdAt: Date;
        metadata: {
            agentName?: string;
            daysRemaining?: number;
            actionRequired?: string;
            link?: string;
        };
    };
    onAcknowledge: () => void;
    onResolve: () => void;
    onDismiss: () => void;
}

function AlertCard({ alert, onAcknowledge, onResolve, onDismiss }: AlertCardProps) {
    const config = PRIORITY_CONFIG[alert.priority];
    const isNew = alert.status === 'NEW';

    const timeAgo = getTimeAgo(alert.createdAt);

    return (
        <div className={`
            relative p-4 rounded-xl border-l-4 
            ${config.bgColor} ${config.borderColor}
            ${isNew ? 'ring-2 ring-offset-2 ring-offset-slate-900' : ''}
            transition-all hover:scale-[1.02]
        `}>
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{alert.icon}</span>
                    <span className={`text-sm font-black ${config.color}`}>
                        {alert.title}
                    </span>
                </div>
                <span className="text-xs text-slate-500">{timeAgo}</span>
            </div>

            {/* Message */}
            <p className="text-sm text-slate-300 mb-3">
                {alert.message}
            </p>

            {/* Action Required */}
            {alert.metadata.actionRequired && (
                <div className="text-xs bg-slate-800/50 rounded-lg px-3 py-2 mb-3">
                    <span className="text-slate-500">Action: </span>
                    <span className="font-bold text-slate-300">
                        {alert.metadata.actionRequired}
                    </span>
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
                {isNew && (
                    <button
                        onClick={onAcknowledge}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition"
                    >
                        <Check size={14} /> Vu
                    </button>
                )}

                {alert.status !== 'RESOLVED' && (
                    <button
                        onClick={onResolve}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition"
                    >
                        <Check size={14} /> Résolu
                    </button>
                )}

                {alert.metadata.link && (
                    <a
                        href={alert.metadata.link}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition ml-auto"
                    >
                        Voir <ChevronRight size={14} />
                    </a>
                )}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// ALERTS PANEL
// ═══════════════════════════════════════════════════════════════════════

interface AlertsPanelProps {
    companyId?: string;
    maxHeight?: string;
    showFilters?: boolean;
}

export function AlertsPanel({
    companyId = 'c1',
    maxHeight = '500px',
    showFilters = true,
}: AlertsPanelProps) {
    const {
        alerts,
        summary,
        criticalCount,
        selectedPriority,
        setSelectedPriority,
        selectedSource,
        setSelectedSource,
        acknowledgeAlert,
        resolveAlert,
        dismissAlert,
    } = useAlerts({ companyId });

    const userId = 'current-user'; // TODO: from auth context

    return (
        <div className="bg-slate-900/50 rounded-2xl border border-slate-700/50 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Bell className="text-slate-400" size={24} />
                            <AlertBadge count={criticalCount} />
                        </div>
                        <div>
                            <h3 className="font-black text-white">Centre d'Alertes</h3>
                            <p className="text-xs text-slate-500">
                                {summary.unacknowledged} non lue(s) • {summary.total} total
                            </p>
                        </div>
                    </div>

                    {/* Summary badges */}
                    <div className="flex gap-2">
                        {summary.critical > 0 && (
                            <span className="px-2 py-1 text-xs font-bold bg-red-500/20 text-red-400 rounded-full">
                                {summary.critical} 🚨
                            </span>
                        )}
                        {summary.high > 0 && (
                            <span className="px-2 py-1 text-xs font-bold bg-orange-500/20 text-orange-400 rounded-full">
                                {summary.high} ⚠️
                            </span>
                        )}
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <div className="flex gap-2 flex-wrap">
                        <select
                            value={selectedPriority}
                            onChange={(e) => setSelectedPriority(e.target.value as AlertPriority | 'ALL')}
                            className="px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-lg text-slate-300"
                        >
                            <option value="ALL">Toutes priorités</option>
                            <option value="CRITICAL">🚨 Critique</option>
                            <option value="HIGH">⚠️ Haute</option>
                            <option value="MEDIUM">📋 Moyenne</option>
                            <option value="LOW">ℹ️ Basse</option>
                        </select>

                        <select
                            value={selectedSource}
                            onChange={(e) => setSelectedSource(e.target.value as AlertSource | 'ALL')}
                            className="px-3 py-1.5 text-xs bg-slate-800 border border-slate-700 rounded-lg text-slate-300"
                        >
                            <option value="ALL">Toutes sources</option>
                            <option value="TRAINING">🎓 Training</option>
                            <option value="HSE">🦺 HSE</option>
                            <option value="ASSETFORCE">⚡ AssetForce</option>
                        </select>
                    </div>
                )}
            </div>

            {/* Alerts List */}
            <div
                className="p-4 space-y-3 overflow-y-auto"
                style={{ maxHeight }}
            >
                {alerts.length === 0 ? (
                    <div className="text-center py-8">
                        <Bell className="mx-auto text-slate-600 mb-3" size={40} />
                        <p className="text-slate-500">Aucune alerte</p>
                    </div>
                ) : (
                    alerts.map(alert => (
                        <AlertCard
                            key={alert.id}
                            alert={alert}
                            onAcknowledge={() => acknowledgeAlert(alert.id, userId)}
                            onResolve={() => resolveAlert(alert.id, userId)}
                            onDismiss={() => dismissAlert(alert.id)}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// COMPACT ALERTS WIDGET (pour sidebar ou header)
// ═══════════════════════════════════════════════════════════════════════

export function AlertsWidget({ companyId = 'c1' }: { companyId?: string }) {
    const { summary, criticalCount, unacknowledgedAlerts } = useAlerts({ companyId });
    const [isOpen, setIsOpen] = useState(false);

    if (summary.total === 0) return null;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    relative p-2 rounded-xl transition-all
                    ${criticalCount > 0 ? 'bg-red-500/20 hover:bg-red-500/30' : 'bg-slate-800 hover:bg-slate-700'}
                `}
            >
                <Bell size={20} className={criticalCount > 0 ? 'text-red-400' : 'text-slate-400'} />
                <AlertBadge count={summary.unacknowledged} />
            </button>

            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 z-50">
                    <AlertsPanel companyId={companyId} maxHeight="300px" showFilters={false} />
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

function getTimeAgo(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `Il y a ${Math.floor(diff / 60)}min`;
    if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
    return `Il y a ${Math.floor(diff / 86400)}j`;
}

export default AlertsPanel;
