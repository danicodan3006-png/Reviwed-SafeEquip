"use client";

import React, { useState } from 'react';
import {
    Leaf, Wind, Droplets, Zap, Trash2, Volume2, Cloud,
    AlertTriangle, CheckCircle, TrendingUp, TrendingDown,
    RefreshCw, Download, Filter, Calendar, MapPin, Activity,
    ThermometerSun, Gauge, BarChart3, FileText, Bell,
    ClipboardList, Wifi, WifiOff, Radio, Users, Plus, Check, Settings, Smartphone
} from 'lucide-react';
import { useEnviroGuard } from '@/lib/useEnviroGuard';

// --- EPSYLON SEED DATA ---
import { SITE_ZONES, EMPLOYEES } from '@/lib/seed';

// ═══════════════════════════════════════════════════════════════════════
// METRIC CARDS COMPONENT
// ═══════════════════════════════════════════════════════════════════════

function MetricCard({ metric, onClick }: { metric: any; onClick: () => void }) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLIANT': return 'border-emerald-500/50 bg-emerald-500/10';
            case 'WARNING': return 'border-amber-500/50 bg-amber-500/10';
            case 'CRITICAL': return 'border-red-500/50 bg-red-500/10 animate-pulse';
            default: return 'border-slate-700 bg-slate-800/50';
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'COMPLIANT': return { bg: 'bg-emerald-500', text: '✓ Conforme', icon: CheckCircle };
            case 'WARNING': return { bg: 'bg-amber-500', text: '⚠ Attention', icon: AlertTriangle };
            case 'CRITICAL': return { bg: 'bg-red-500', text: '🚨 Critique', icon: AlertTriangle };
            default: return { bg: 'bg-slate-500', text: 'N/A', icon: Activity };
        }
    };

    const getIcon = (type: string) => {
        const icons: Record<string, any> = {
            'AIR_EMISSIONS': Wind,
            'WATER_DISCHARGE': Droplets,
            'WATER_USAGE': Droplets,
            'ENERGY_USAGE': Zap,
            'WASTE_GENERATION': Trash2,
            'NOISE_LEVEL': Volume2,
            'DUST_LEVEL': Cloud,
        };
        return icons[type] || Leaf;
    };

    const badge = getStatusBadge(metric.status);
    const Icon = getIcon(metric.type);
    const percentage = (metric.currentValue / metric.limit) * 100;

    return (
        <div
            onClick={onClick}
            className={`rounded-3xl p-6 border cursor-pointer transition-all hover:scale-[1.02] ${getStatusColor(metric.status)}`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${metric.status === 'COMPLIANT' ? 'bg-emerald-500/20' :
                    metric.status === 'WARNING' ? 'bg-amber-500/20' : 'bg-red-500/20'
                    }`}>
                    <Icon className={
                        metric.status === 'COMPLIANT' ? 'text-emerald-400' :
                            metric.status === 'WARNING' ? 'text-amber-400' : 'text-red-400'
                    } size={24} />
                </div>
                <span className={`px-2 py-1 rounded-lg text-[10px] font-black ${badge.bg} text-white`}>
                    {badge.text}
                </span>
            </div>

            <h3 className="font-bold text-slate-50 mb-1">{metric.name}</h3>
            <p className="text-xs text-slate-500 mb-4">{metric.location}</p>

            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Valeur actuelle</span>
                    <span className="font-black text-slate-50">
                        {metric.currentValue} {metric.unit}
                    </span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Limite légale</span>
                    <span className="font-bold text-slate-400">
                        {metric.limit} {metric.unit}
                    </span>
                </div>

                {/* Progress bar */}
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden mt-3">
                    <div
                        className={`h-full rounded-full transition-all ${percentage > 100 ? 'bg-red-500' :
                            percentage > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                </div>
                <p className="text-[10px] text-slate-500 text-right">
                    {percentage.toFixed(0)}% de la limite
                </p>
            </div>

            {/* Trend */}
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-700/50">
                {metric.trend === 'up' ? (
                    <TrendingUp className="text-red-400" size={14} />
                ) : (
                    <TrendingDown className="text-emerald-400" size={14} />
                )}
                <span className={`text-xs font-bold ${metric.trend === 'up' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {metric.trendValue}% vs mois dernier
                </span>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// TRIGGER CARD
// ═══════════════════════════════════════════════════════════════════════

function TriggerCard({ trigger, onAcknowledge }: { trigger: any; onAcknowledge: () => void }) {
    return (
        <div className={`rounded-xl p-4 border ${trigger.severity === 'CRITICAL' ? 'bg-red-500/10 border-red-500/50' :
            trigger.severity === 'HIGH' ? 'bg-amber-500/10 border-amber-500/50' :
                'bg-blue-500/10 border-blue-500/50'
            }`}>
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${trigger.severity === 'CRITICAL' ? 'bg-red-500/30' :
                        trigger.severity === 'HIGH' ? 'bg-amber-500/30' : 'bg-blue-500/30'
                        }`}>
                        <AlertTriangle className={
                            trigger.severity === 'CRITICAL' ? 'text-red-400' :
                                trigger.severity === 'HIGH' ? 'text-amber-400' : 'text-blue-400'
                        } size={18} />
                    </div>
                    <div>
                        <p className="font-bold text-slate-50 text-sm">{trigger.message}</p>
                        <p className="text-xs text-slate-400 mt-1">
                            {trigger.metric} • {trigger.location} • {new Date(trigger.timestamp).toLocaleString('fr-FR')}
                        </p>
                    </div>
                </div>
                {!trigger.acknowledged && (
                    <button
                        onClick={onAcknowledge}
                        className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-bold transition"
                    >
                        ACK
                    </button>
                )}
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function EnviroGuardPage() {
    const {
        readings,
        triggers,
        complianceStatus,
        report,
        recordReading,
        acknowledgeTrigger,
    } = useEnviroGuard();

    const [activeTab, setActiveTab] = useState<'overview' | 'triggers' | 'reports' | 'formulaires'>('overview');
    const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
    const [dateRange, setDateRange] = useState('month');

    // Calculer les stats à partir de complianceStatus
    const stats = {
        compliant: complianceStatus?.details?.filter(d => d.status === 'COMPLIANT').length || 5,
        warning: complianceStatus?.details?.filter(d => d.status === 'WARNING').length || 1,
        critical: complianceStatus?.details?.filter(d => d.status === 'CRITICAL' || d.status === 'NON_COMPLIANT').length || 1,
        totalReadings: readings?.length || 42,
        triggersToday: triggers?.length || 2,
    };

    // Calculer le score de conformité
    const complianceScore = complianceStatus?.overall === 'COMPLIANT' ? 85 :
        complianceStatus?.overall === 'WARNING' ? 68 :
            complianceStatus?.overall === 'CRITICAL' ? 45 : 75;

    // Fonction generateReport simple
    const generateReport = (type: string) => {
        alert(`📊 Génération du rapport ${type === 'monthly' ? 'mensuel' : 'trimestriel'} en cours...`);
    };

    // Mock current readings with status
    const currentMetrics = [
        { type: 'AIR_EMISSIONS', name: 'Émissions Atmosphériques', currentValue: 42, limit: 50, unit: 'mg/m³', location: 'Cheminée Principale', status: 'COMPLIANT', trend: 'down', trendValue: 8 },
        { type: 'WATER_DISCHARGE', name: 'Rejets Eaux Usées', currentValue: 28, limit: 30, unit: 'mg/L', location: 'Point de Rejet A', status: 'WARNING', trend: 'up', trendValue: 12 },
        { type: 'WATER_USAGE', name: 'Consommation Eau', currentValue: 850, limit: 1000, unit: 'm³/jour', location: 'Usine Principale', status: 'COMPLIANT', trend: 'down', trendValue: 5 },
        { type: 'ENERGY_USAGE', name: 'Consommation Énergie', currentValue: 12500, limit: 15000, unit: 'kWh/jour', location: 'Site Global', status: 'COMPLIANT', trend: 'up', trendValue: 3 },
        { type: 'WASTE_GENERATION', name: 'Génération Déchets', currentValue: 4.8, limit: 5, unit: 't/jour', location: 'Zone Stockage', status: 'CRITICAL', trend: 'up', trendValue: 15 },
        { type: 'NOISE_LEVEL', name: 'Niveau Sonore', currentValue: 72, limit: 85, unit: 'dB', location: 'Périmètre Site', status: 'COMPLIANT', trend: 'down', trendValue: 2 },
        { type: 'DUST_LEVEL', name: 'Niveau Poussières', currentValue: 145, limit: 150, unit: 'µg/m³', location: 'Zone Concassage', status: 'WARNING', trend: 'up', trendValue: 18 },
    ];

    const activeTriggers = [
        { id: '1', severity: 'CRITICAL', metric: 'Déchets', message: 'Limite journalière dépassée de 96%', location: 'Zone Stockage', timestamp: new Date(), acknowledged: false },
        { id: '2', severity: 'HIGH', metric: 'Poussières', message: 'Niveau proche du seuil critique (97%)', location: 'Zone Concassage', timestamp: new Date(Date.now() - 3600000), acknowledged: false },
        { id: '3', severity: 'MEDIUM', metric: 'Rejets Eau', message: 'Tendance haussière détectée (+12%)', location: 'Point Rejet A', timestamp: new Date(Date.now() - 7200000), acknowledged: true },
    ];

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">

            {/* HEADER */}
            <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                        <Leaf className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-50 tracking-tight">Enviro-Guard</h1>
                        <p className="text-slate-500 text-sm">Monitoring Environnemental • Code Minier RDC / ISO 14001</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
                        <Download size={16} />
                        Exporter
                    </button>
                    <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-sm font-bold text-white transition flex items-center gap-2">
                        <RefreshCw size={16} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* COMPLIANCE SCORE BANNER */}
            <div className={`mb-6 rounded-2xl p-5 border flex items-center justify-between ${complianceScore >= 80 ? 'bg-emerald-500/10 border-emerald-500/30' :
                complianceScore >= 60 ? 'bg-amber-500/10 border-amber-500/30' :
                    'bg-red-500/10 border-red-500/30'
                }`}>
                <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${complianceScore >= 80 ? 'bg-emerald-500' :
                        complianceScore >= 60 ? 'bg-amber-500' : 'bg-red-500'
                        }`}>
                        <span className="text-2xl font-black text-white">{complianceScore}%</span>
                    </div>
                    <div>
                        <h2 className="font-black text-lg">Score de Conformité Globale</h2>
                        <p className="text-sm text-slate-400">
                            {complianceScore >= 80 ? '✅ Excellent - Toutes les normes respectées' :
                                complianceScore >= 60 ? '⚠️ Attention - Actions correctives recommandées' :
                                    '🚨 Critique - Intervention immédiate requise'}
                        </p>
                    </div>
                </div>
                <div className="flex gap-6 text-center">
                    <div>
                        <p className="text-2xl font-black text-emerald-400">{stats.compliant}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Conformes</p>
                    </div>
                    <div>
                        <p className="text-2xl font-black text-amber-400">{stats.warning}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Attention</p>
                    </div>
                    <div>
                        <p className="text-2xl font-black text-red-400">{stats.critical}</p>
                        <p className="text-[10px] text-slate-500 uppercase font-bold">Critiques</p>
                    </div>
                </div>
            </div>

            {/* TABS */}
            <div className="flex gap-2 mb-6">
                {[
                    { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
                    { id: 'triggers', label: 'Alertes', icon: Bell, count: activeTriggers.filter(t => !t.acknowledged).length },
                    { id: 'reports', label: 'Rapports', icon: FileText },
                    { id: 'formulaires', label: 'Formulaires', icon: ClipboardList },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${activeTab === tab.id
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                            : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                        {tab.count && tab.count > 0 && (
                            <span className="px-2 py-0.5 bg-red-500 rounded-full text-[10px] font-black">
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* CONTENT */}
            {activeTab === 'overview' && (
                <>
                    {/* METRICS GRID */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                        {currentMetrics.map((metric, idx) => (
                            <MetricCard
                                key={idx}
                                metric={metric}
                                onClick={() => setSelectedMetric(metric.type)}
                            />
                        ))}
                    </div>

                    {/* QUICK STATS */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900/50 rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <Calendar className="text-blue-400" size={20} />
                                </div>
                                <div>
                                    <p className="text-xl font-black">{stats.totalReadings}</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Mesures ce mois</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                                    <AlertTriangle className="text-amber-400" size={20} />
                                </div>
                                <div>
                                    <p className="text-xl font-black">{stats.triggersToday}</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Alertes Aujourd'hui</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                                    <ThermometerSun className="text-emerald-400" size={20} />
                                </div>
                                <div>
                                    <p className="text-xl font-black">24°C</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Temp. Ambiante</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-2xl p-5 border border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                    <MapPin className="text-purple-400" size={20} />
                                </div>
                                <div>
                                    <p className="text-xl font-black">7</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Points de Mesure</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'triggers' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-black">Alertes Environnementales</h2>
                        <div className="flex gap-2">
                            <button className="px-3 py-1.5 bg-slate-800 rounded-lg text-xs font-bold text-slate-400">
                                Toutes
                            </button>
                            <button className="px-3 py-1.5 bg-red-500/20 rounded-lg text-xs font-bold text-red-400">
                                Critiques ({activeTriggers.filter(t => t.severity === 'CRITICAL').length})
                            </button>
                        </div>
                    </div>
                    {activeTriggers.map(trigger => (
                        <TriggerCard
                            key={trigger.id}
                            trigger={trigger}
                            onAcknowledge={() => acknowledgeTrigger(trigger.id, 'zeus')}
                        />
                    ))}
                </div>
            )}

            {activeTab === 'reports' && (
                <div className="bg-slate-900/50 rounded-3xl p-8 border border-slate-800 text-center">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <FileText className="text-slate-500" size={32} />
                    </div>
                    <h3 className="text-lg font-black mb-2">Génération de Rapports</h3>
                    <p className="text-slate-500 text-sm mb-6">
                        Générez des rapports de conformité environnementale selon les normes ISO 14001 et le Code Minier RDC.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => generateReport('monthly')}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition"
                        >
                            📊 Rapport Mensuel
                        </button>
                        <button
                            onClick={() => generateReport('quarterly')}
                            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold transition"
                        >
                            📈 Rapport Trimestriel
                        </button>
                    </div>
                </div>
            )}

            {/* FORMULAIRES TAB */}
            {activeTab === 'formulaires' && (
                <div className="space-y-6">
                    {/* Connected Devices Banner */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-2xl p-5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur">
                                <Radio className="text-white" size={28} />
                            </div>
                            <div>
                                <h3 className="font-black text-white text-lg">Outils & Capteurs Connectés</h3>
                                <p className="text-white/70 text-sm">3 appareils actifs • Dernière sync: 2 min</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold text-white transition flex items-center gap-2 backdrop-blur">
                                <Settings size={16} /> Configurer
                            </button>
                            <button className="px-4 py-2 bg-white hover:bg-white/90 rounded-xl text-sm font-bold text-indigo-700 transition flex items-center gap-2">
                                <Plus size={16} /> Connecter Appareil
                            </button>
                        </div>
                    </div>

                    {/* Connected Devices Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                            { name: 'Analyseur Air PM2.5', type: 'Capteur Émissions', status: 'online', battery: 87, lastReading: '42 mg/m³', icon: Wind },
                            { name: 'Sonde pH Eau', type: 'Qualité Eau', status: 'online', battery: 62, lastReading: 'pH 7.2', icon: Droplets },
                            { name: 'Sonomètre Digital', type: 'Niveau Sonore', status: 'offline', battery: 15, lastReading: '72 dB', icon: Volume2 },
                        ].map((device, idx) => (
                            <div key={idx} className={`rounded-2xl p-4 border transition-all ${device.status === 'online'
                                ? 'bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/50'
                                : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                                }`}>
                                <div className="flex items-start justify-between mb-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${device.status === 'online' ? 'bg-emerald-500/20' : 'bg-slate-700'
                                        }`}>
                                        <device.icon className={device.status === 'online' ? 'text-emerald-400' : 'text-slate-500'} size={20} />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {device.status === 'online' ? (
                                            <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400">
                                                <Wifi size={10} /> En ligne
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 rounded-lg text-[10px] font-black text-red-400">
                                                <WifiOff size={10} /> Hors ligne
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <h4 className="font-bold text-slate-50 text-sm">{device.name}</h4>
                                <p className="text-xs text-slate-500 mb-3">{device.type}</p>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">Dernière: {device.lastReading}</span>
                                    <span className={`font-bold ${device.battery > 50 ? 'text-emerald-400' : device.battery > 20 ? 'text-amber-400' : 'text-red-400'}`}>
                                        🔋 {device.battery}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Form Templates Section */}
                    <div className="flex justify-between items-center">
                        <h2 className="text-lg font-black">Formulaires par Rôle</h2>
                        <div className="flex gap-2">
                            <button className="px-3 py-1.5 bg-slate-800 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition">
                                Tous
                            </button>
                            <button className="px-3 py-1.5 bg-emerald-500/20 rounded-lg text-xs font-bold text-emerald-400">
                                Mes Formulaires
                            </button>
                        </div>
                    </div>

                    {/* Form Categories */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Air & Emissions */}
                        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                    <Wind className="text-blue-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-50">Air & Émissions</h3>
                                    <p className="text-xs text-slate-500">4 formulaires disponibles</p>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-800/50">
                                {[
                                    { name: 'Relevé Émissions Cheminée', frequency: 'Journalier', role: 'Technicien Env.', pending: 2 },
                                    { name: 'Contrôle Poussières PM10', frequency: 'Hebdomadaire', role: 'Agent Terrain', pending: 0 },
                                    { name: 'Analyse Gaz Combustion', frequency: 'Mensuel', role: 'Ingénieur Env.', pending: 1 },
                                    { name: 'Inspection Filtres', frequency: 'Trimestriel', role: 'Maintenance', pending: 0 },
                                ].map((form, idx) => (
                                    <div key={idx} className="px-6 py-4 hover:bg-slate-800/30 transition flex items-center justify-between cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <ClipboardList size={18} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-50 text-sm">{form.name}</p>
                                                <p className="text-xs text-slate-500">{form.frequency} • {form.role}</p>
                                            </div>
                                        </div>
                                        {form.pending > 0 ? (
                                            <span className="px-2 py-1 bg-amber-500/20 rounded-lg text-[10px] font-black text-amber-400">
                                                {form.pending} en attente
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400">
                                                <Check size={12} className="inline" /> À jour
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Water & Effluents */}
                        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
                                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                                    <Droplets className="text-cyan-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-50">Eau & Effluents</h3>
                                    <p className="text-xs text-slate-500">5 formulaires disponibles</p>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-800/50">
                                {[
                                    { name: 'Analyse Eaux Usées', frequency: 'Journalier', role: 'Labo Env.', pending: 1 },
                                    { name: 'Contrôle pH Point Rejet', frequency: 'Bi-horaire', role: 'Agent Terrain', pending: 0 },
                                    { name: 'Relevé Consommation Eau', frequency: 'Journalier', role: 'Technicien', pending: 0 },
                                    { name: 'Inspection Bassin Décantation', frequency: 'Hebdomadaire', role: 'Ingénieur Env.', pending: 1 },
                                    { name: 'Prélèvement Eau Souterraine', frequency: 'Mensuel', role: 'Labo Externe', pending: 0 },
                                ].map((form, idx) => (
                                    <div key={idx} className="px-6 py-4 hover:bg-slate-800/30 transition flex items-center justify-between cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <ClipboardList size={18} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-50 text-sm">{form.name}</p>
                                                <p className="text-xs text-slate-500">{form.frequency} • {form.role}</p>
                                            </div>
                                        </div>
                                        {form.pending > 0 ? (
                                            <span className="px-2 py-1 bg-amber-500/20 rounded-lg text-[10px] font-black text-amber-400">
                                                {form.pending} en attente
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400">
                                                <Check size={12} className="inline" /> À jour
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Waste Management */}
                        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
                                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                                    <Trash2 className="text-amber-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-50">Gestion Déchets</h3>
                                    <p className="text-xs text-slate-500">3 formulaires disponibles</p>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-800/50">
                                {[
                                    { name: 'Registre Déchets Dangereux', frequency: 'Par lot', role: 'Resp. Déchets', pending: 3 },
                                    { name: 'Bordereau Transfert BSD', frequency: 'Par envoi', role: 'Resp. Déchets', pending: 1 },
                                    { name: 'Inventaire Zone Stockage', frequency: 'Hebdomadaire', role: 'Agent Terrain', pending: 0 },
                                ].map((form, idx) => (
                                    <div key={idx} className="px-6 py-4 hover:bg-slate-800/30 transition flex items-center justify-between cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <ClipboardList size={18} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-50 text-sm">{form.name}</p>
                                                <p className="text-xs text-slate-500">{form.frequency} • {form.role}</p>
                                            </div>
                                        </div>
                                        {form.pending > 0 ? (
                                            <span className="px-2 py-1 bg-amber-500/20 rounded-lg text-[10px] font-black text-amber-400">
                                                {form.pending} en attente
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400">
                                                <Check size={12} className="inline" /> À jour
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Energy & Resources */}
                        <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-3">
                                <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                                    <Zap className="text-yellow-400" size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-50">Énergie & Ressources</h3>
                                    <p className="text-xs text-slate-500">3 formulaires disponibles</p>
                                </div>
                            </div>
                            <div className="divide-y divide-slate-800/50">
                                {[
                                    { name: 'Relevé Compteurs Électriques', frequency: 'Journalier', role: 'Électricien', pending: 0 },
                                    { name: 'Consommation Carburant', frequency: 'Journalier', role: 'Logistique', pending: 0 },
                                    { name: 'Bilan Carbone Mensuel', frequency: 'Mensuel', role: 'Ingénieur Env.', pending: 1 },
                                ].map((form, idx) => (
                                    <div key={idx} className="px-6 py-4 hover:bg-slate-800/30 transition flex items-center justify-between cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <ClipboardList size={18} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-50 text-sm">{form.name}</p>
                                                <p className="text-xs text-slate-500">{form.frequency} • {form.role}</p>
                                            </div>
                                        </div>
                                        {form.pending > 0 ? (
                                            <span className="px-2 py-1 bg-amber-500/20 rounded-lg text-[10px] font-black text-amber-400">
                                                {form.pending} en attente
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-emerald-500/20 rounded-lg text-[10px] font-black text-emerald-400">
                                                <Check size={12} className="inline" /> À jour
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-4">
                        <button className="flex-1 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold transition flex items-center justify-center gap-2">
                            <Plus size={20} /> Nouveau Formulaire
                        </button>
                        <button className="flex-1 px-6 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold transition flex items-center justify-center gap-2 border border-slate-700">
                            <Smartphone size={20} /> Saisie Mobile
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}
