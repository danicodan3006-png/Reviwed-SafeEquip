"use client";

import React, { useState, useEffect } from 'react';
import {
    MapPin, AlertTriangle, Shield, Eye, Plus, Edit, Trash2,
    RefreshCw, Search, Filter, Loader2, ChevronRight, X,
    Activity, Target, Zap, CheckCircle
} from 'lucide-react';
import { getSiteMaps, getZones, getZoneStats, createZone, seedPatrimoineData } from '@/lib/actions/zones';
import { useCurrentUser } from '@/lib/useCurrentUser';

// ═══════════════════════════════════════════════════════════════════════
// ZONE MARKER COMPONENT
// ═══════════════════════════════════════════════════════════════════════

function ZoneMarker({ zone, isSelected, onClick }: { zone: any; isSelected: boolean; onClick: () => void }) {
    // Taille du cercle basée sur le niveau de risque
    const getSize = () => {
        switch (zone.riskLevel) {
            case 'CRITICAL': return 'w-12 h-12';
            case 'HIGH': return 'w-10 h-10';
            case 'MEDIUM': return 'w-8 h-8';
            default: return 'w-6 h-6';
        }
    };

    const getColor = () => {
        switch (zone.riskLevel) {
            case 'CRITICAL': return 'bg-red-500 shadow-red-500/50 animate-pulse';
            case 'HIGH': return 'bg-orange-500 shadow-orange-500/40';
            case 'MEDIUM': return 'bg-amber-500 shadow-amber-500/30';
            default: return 'bg-emerald-500 shadow-emerald-500/30';
        }
    };

    return (
        <div
            className={`absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${isSelected ? 'scale-125 z-20' : 'z-10 hover:scale-110'}`}
            style={{ left: `${zone.posX}%`, top: `${zone.posY}%` }}
            onClick={onClick}
        >
            <div className={`${getSize()} ${getColor()} rounded-full shadow-lg flex items-center justify-center text-white font-bold text-xs border-2 border-white/50`}>
                {zone.incidentCount > 0 && zone.incidentCount}
            </div>
            {isSelected && (
                <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 bg-slate-900 rounded-xl px-3 py-2 text-xs whitespace-nowrap shadow-xl border border-slate-700">
                    <p className="font-bold text-white">{zone.name}</p>
                    <p className="text-slate-400">{zone.code}</p>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// ZONE SIDEBAR ITEM
// ═══════════════════════════════════════════════════════════════════════

function ZoneListItem({ zone, isSelected, onClick }: { zone: any; isSelected: boolean; onClick: () => void }) {
    const getRiskBadge = () => {
        const badges: Record<string, { bg: string; text: string }> = {
            'CRITICAL': { bg: 'bg-red-500', text: 'CRITIQUE' },
            'HIGH': { bg: 'bg-orange-500', text: 'ÉLEVÉ' },
            'MEDIUM': { bg: 'bg-amber-500', text: 'MOYEN' },
            'LOW': { bg: 'bg-emerald-500', text: 'FAIBLE' },
        };
        return badges[zone.riskLevel] || badges['LOW'];
    };

    const badge = getRiskBadge();

    return (
        <div
            onClick={onClick}
            className={`p-4 rounded-xl cursor-pointer transition-all ${isSelected
                ? 'bg-blue-600/20 border border-blue-500/50'
                : 'bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800'
                }`}
        >
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 ${badge.bg} rounded-lg flex items-center justify-center text-white font-bold text-xs`}>
                        {zone.code.replace('Z', '')}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-50 text-sm">{zone.name}</h3>
                        <p className="text-xs text-slate-500">{zone.code}</p>
                    </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black ${badge.bg} text-white`}>
                    {badge.text}
                </span>
            </div>
            <div className="flex gap-4 mt-3 text-xs">
                <div className="flex items-center gap-1 text-slate-400">
                    <AlertTriangle size={12} />
                    <span>{zone.incidentCount} incidents</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400">
                    <Activity size={12} />
                    <span>{zone.activeAlerts} alertes</span>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function PatrimoinePage() {
    const { companyId, companyName } = useCurrentUser();

    const [loading, setLoading] = useState(true);
    const [siteMap, setSiteMap] = useState<any>(null);
    const [zones, setZones] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [selectedZone, setSelectedZone] = useState<string | null>(null);
    const [filter, setFilter] = useState<string>('all');

    // Load data
    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);

                // Seed data if needed (first run)
                if (companyId) {
                    await seedPatrimoineData(companyId);
                }

                // Get site maps
                const maps = await getSiteMaps(companyId || undefined);
                if (maps.length > 0) {
                    setSiteMap(maps[0]);
                    setZones(maps[0].zones || []);

                    // Get stats
                    const zoneStats = await getZoneStats(maps[0].id);
                    setStats(zoneStats);
                }

                console.log('🗺️ Patrimoine chargé:', maps.length, 'maps');

            } catch (error) {
                console.error('Error loading patrimoine:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [companyId]);

    // Filter zones
    const filteredZones = zones.filter(z => {
        if (filter === 'all') return true;
        return z.riskLevel === filter;
    });

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">
            {/* Loading Overlay */}
            {loading && (
                <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                        <p className="text-slate-400 font-bold">Chargement du patrimoine...</p>
                    </div>
                </div>
            )}

            {/* HEADER */}
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <MapPin className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-50 tracking-tight">Patrimoine</h1>
                        <p className="text-slate-500 text-sm">Cartographie des zones • {companyName || 'Site Principal'}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold text-slate-400 hover:text-white transition flex items-center gap-2">
                        <Plus size={16} />
                        Ajouter Zone
                    </button>
                    <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold text-white transition flex items-center gap-2">
                        <RefreshCw size={16} />
                        Actualiser
                    </button>
                </div>
            </div>

            {/* STATS BAR */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                <Target className="text-blue-400" size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-black">{stats.total}</p>
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Zones</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl p-4 border border-red-500/30">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                                <Zap className="text-red-400" size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-black text-red-400">{stats.byRisk.CRITICAL}</p>
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Critiques</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl p-4 border border-orange-500/30">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <AlertTriangle className="text-orange-400" size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-black text-orange-400">{stats.byRisk.HIGH}</p>
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Élevés</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl p-4 border border-emerald-500/30">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                                <CheckCircle className="text-emerald-400" size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-black text-emerald-400">{stats.byRisk.LOW + stats.byRisk.MEDIUM}</p>
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Sûres</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                                <Activity className="text-amber-400" size={20} />
                            </div>
                            <div>
                                <p className="text-xl font-black">{stats.totalIncidents}</p>
                                <p className="text-[10px] text-slate-500 uppercase font-bold">Incidents</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MAIN CONTENT */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* MAP AREA */}
                <div className="lg:col-span-3">
                    <div className="bg-slate-900/50 rounded-3xl border border-slate-800 overflow-hidden">
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                            <h2 className="font-bold text-slate-50">Plan du Site</h2>
                            <div className="flex gap-2">
                                {['all', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${filter === f
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-800 text-slate-400 hover:text-white'
                                            }`}
                                    >
                                        {f === 'all' ? 'Toutes' : f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* MAP IMAGE WITH OVERLAY */}
                        <div className="relative aspect-video bg-slate-800">
                            {siteMap?.imageUrl ? (
                                <img
                                    src={siteMap.imageUrl}
                                    alt="Plan du site"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                                    <div className="text-center">
                                        <MapPin className="mx-auto text-slate-600 mb-4" size={64} />
                                        <p className="text-slate-500 font-bold">Plan du site non configuré</p>
                                        <p className="text-slate-600 text-sm">Uploadez une image du plan</p>
                                    </div>
                                </div>
                            )}

                            {/* ZONE MARKERS OVERLAY */}
                            {filteredZones.map(zone => (
                                <ZoneMarker
                                    key={zone.id}
                                    zone={zone}
                                    isSelected={selectedZone === zone.id}
                                    onClick={() => setSelectedZone(selectedZone === zone.id ? null : zone.id)}
                                />
                            ))}

                            {/* LEGEND */}
                            <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur rounded-xl p-3 border border-slate-700">
                                <p className="text-[10px] text-slate-500 uppercase font-bold mb-2">Légende</p>
                                <div className="flex gap-3 text-xs">
                                    <div className="flex items-center gap-1">
                                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                        <span className="text-slate-400">Critique</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                        <span className="text-slate-400">Élevé</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                        <span className="text-slate-400">Moyen</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                        <span className="text-slate-400">Faible</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ZONE LIST SIDEBAR */}
                <div className="lg:col-span-1">
                    <div className="bg-slate-900/50 rounded-3xl border border-slate-800 p-4">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-slate-50">Zones ({filteredZones.length})</h2>
                            <button className="p-2 hover:bg-slate-800 rounded-lg transition">
                                <Search size={16} className="text-slate-400" />
                            </button>
                        </div>

                        <div className="space-y-3 max-h-[600px] overflow-y-auto">
                            {filteredZones.map(zone => (
                                <ZoneListItem
                                    key={zone.id}
                                    zone={zone}
                                    isSelected={selectedZone === zone.id}
                                    onClick={() => setSelectedZone(selectedZone === zone.id ? null : zone.id)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
