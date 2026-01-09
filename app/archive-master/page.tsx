"use client";

import React, { useState, useMemo } from 'react';
import {
    Archive, Lock, Calendar, Download, Eye, Trash2,
    Shield, Clock, Database, FileArchive, CheckCircle2,
    AlertTriangle, RefreshCw, ChevronRight, Box, Zap,
    Users, FileText, BookOpen, Settings, X
} from 'lucide-react';
import Link from 'next/link';

// --- 1. ANNUAL SNAPSHOTS ---
const ANNUAL_SNAPSHOTS = [
    {
        id: 'snap_2025',
        year: 2025,
        createdAt: '2025-12-31T23:59:59',
        size: '145 MB',
        status: 'complete',
        stats: {
            agents: 127,
            sessions: 438,
            attendances: 2156,
            incidents: 34,
            documents: 89
        }
    },
    {
        id: 'snap_2024',
        year: 2024,
        createdAt: '2024-12-31T23:59:59',
        size: '128 MB',
        status: 'complete',
        stats: {
            agents: 112,
            sessions: 395,
            attendances: 1890,
            incidents: 28,
            documents: 72
        }
    },
    {
        id: 'snap_2023',
        year: 2023,
        createdAt: '2023-12-31T23:59:59',
        size: '98 MB',
        status: 'complete',
        stats: {
            agents: 95,
            sessions: 312,
            attendances: 1456,
            incidents: 21,
            documents: 58
        }
    },
];

// --- 2. CURRENT YEAR DATA (for preview) ---
const CURRENT_YEAR_DATA = {
    year: 2026,
    lastUpdate: '2026-01-02T16:50:00',
    stats: {
        agents: 142,
        sessions: 512,
        attendances: 2487,
        incidents: 41,
        documents: 103
    }
};

// --- 3. ACCESS CONTROL ---
const SUPER_ADMINS = ['admin@eps.cd', 'superadmin@mmg.com'];

export default function ArchiveMasterPage() {
    const [currentUser] = useState({ email: 'admin@eps.cd', role: 'SUPER_ADMIN' });
    const [snapshots, setSnapshots] = useState(ANNUAL_SNAPSHOTS);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedSnapshot, setSelectedSnapshot] = useState<typeof ANNUAL_SNAPSHOTS[0] | null>(null);
    const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);
    const [creationProgress, setCreationProgress] = useState(0);

    const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';

    // Create new snapshot
    const createSnapshot = () => {
        setIsCreatingSnapshot(true);
        setCreationProgress(0);

        // Simulate snapshot creation
        const interval = setInterval(() => {
            setCreationProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsCreatingSnapshot(false);
                    setShowCreateModal(false);

                    // Add new snapshot
                    const newSnapshot = {
                        id: `snap_${CURRENT_YEAR_DATA.year}`,
                        year: CURRENT_YEAR_DATA.year,
                        createdAt: new Date().toISOString(),
                        size: `${Math.round(150 + Math.random() * 20)} MB`,
                        status: 'complete' as const,
                        stats: { ...CURRENT_YEAR_DATA.stats }
                    };
                    setSnapshots(prev => [newSnapshot, ...prev]);
                    return 100;
                }
                return prev + 5;
            });
        }, 100);
    };

    // View snapshot details
    const viewSnapshot = (snapshot: typeof ANNUAL_SNAPSHOTS[0]) => {
        setSelectedSnapshot(snapshot);
        setShowViewModal(true);
    };

    // Total archived data
    const totalStats = useMemo(() => {
        return snapshots.reduce((acc, snap) => ({
            agents: acc.agents + snap.stats.agents,
            sessions: acc.sessions + snap.stats.sessions,
            attendances: acc.attendances + snap.stats.attendances,
            incidents: acc.incidents + snap.stats.incidents,
            documents: acc.documents + snap.stats.documents,
        }), { agents: 0, sessions: 0, attendances: 0, incidents: 0, documents: 0 });
    }, [snapshots]);

    return (
        <div className="min-h-screen bg-slate-900 font-sans text-white">
            {/* HEADER */}
            <header className="bg-slate-800 border-b border-slate-700 px-10 py-6 sticky top-0 z-30">
                <div className="flex justify-between items-center max-w-[1800px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-slate-600 to-slate-800 p-3 rounded-2xl shadow-lg border border-slate-600">
                            <Archive className="text-slate-300" size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-tight">Archive Master</h1>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                                Coffre-fort de Données • {snapshots.length} Snapshots
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {isSuperAdmin && (
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-3xl font-black text-[10px] uppercase hover:bg-emerald-500 transition shadow-lg"
                            >
                                <Zap size={14} /> Créer Snapshot
                            </button>
                        )}
                        <Link href="/learning-library" className="inline-flex items-center gap-2 px-5 py-3 bg-slate-700 text-slate-300 rounded-3xl font-black text-[10px] uppercase hover:bg-slate-600 transition">
                            <BookOpen size={14} /> Librairie
                        </Link>
                    </div>
                </div>
            </header>

            <main className="p-10 max-w-[1800px] mx-auto space-y-8">

                {/* ACCESS CONTROL NOTICE */}
                <section className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-700 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isSuperAdmin ? 'bg-emerald-500/20' : 'bg-red-500/20'
                        }`}>
                        {isSuperAdmin ? <Shield className="text-emerald-400" size={24} /> : <Lock className="text-red-400" size={24} />}
                    </div>
                    <div className="flex-1">
                        <p className="font-black text-white">
                            {isSuperAdmin ? 'Accès Super Admin Confirmé' : 'Accès Restreint'}
                        </p>
                        <p className="text-xs text-slate-400">
                            {isSuperAdmin
                                ? `Connecté en tant que ${currentUser.email} - Toutes les archives sont accessibles.`
                                : 'Seuls les Super Admins peuvent consulter et créer des archives.'}
                        </p>
                    </div>
                    {isSuperAdmin && (
                        <span className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl text-[10px] font-black text-emerald-400">
                            SUPER ADMIN
                        </span>
                    )}
                </section>

                {/* STATS OVERVIEW */}
                <section className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Total Archivé</p>
                        <p className="text-3xl font-black text-white">{snapshots.length}</p>
                        <p className="text-xs text-slate-400">Snapshots</p>
                    </div>
                    <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Agents</p>
                        <p className="text-3xl font-black text-blue-400">{totalStats.agents}</p>
                        <p className="text-xs text-slate-400">Profils archivés</p>
                    </div>
                    <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Sessions</p>
                        <p className="text-3xl font-black text-emerald-400">{totalStats.sessions}</p>
                        <p className="text-xs text-slate-400">Formations</p>
                    </div>
                    <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Présences</p>
                        <p className="text-3xl font-black text-purple-400">{totalStats.attendances}</p>
                        <p className="text-xs text-slate-400">Enregistrements</p>
                    </div>
                    <div className="bg-slate-800 rounded-3xl p-5 border border-slate-700">
                        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">Documents</p>
                        <p className="text-3xl font-black text-orange-400">{totalStats.documents}</p>
                        <p className="text-xs text-slate-400">Fichiers</p>
                    </div>
                </section>

                {/* CURRENT YEAR PREVIEW */}
                <section className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-3xl p-6 border border-indigo-500/30">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center">
                                <Database className="text-indigo-400" size={28} />
                            </div>
                            <div>
                                <h3 className="text-xl font-black">Année en Cours - {CURRENT_YEAR_DATA.year}</h3>
                                <p className="text-xs text-slate-400">
                                    Dernière mise à jour: {new Date(CURRENT_YEAR_DATA.lastUpdate).toLocaleString('fr-FR')}
                                </p>
                            </div>
                        </div>
                        {isSuperAdmin && (
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="px-5 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs hover:bg-indigo-500 transition flex items-center gap-2"
                            >
                                <FileArchive size={16} /> Archiver Maintenant
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-5 gap-4">
                        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                            <Users className="mx-auto text-blue-400 mb-2" size={24} />
                            <p className="text-2xl font-black">{CURRENT_YEAR_DATA.stats.agents}</p>
                            <p className="text-[10px] text-slate-400">Agents</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                            <Calendar className="mx-auto text-emerald-400 mb-2" size={24} />
                            <p className="text-2xl font-black">{CURRENT_YEAR_DATA.stats.sessions}</p>
                            <p className="text-[10px] text-slate-400">Sessions</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                            <CheckCircle2 className="mx-auto text-purple-400 mb-2" size={24} />
                            <p className="text-2xl font-black">{CURRENT_YEAR_DATA.stats.attendances}</p>
                            <p className="text-[10px] text-slate-400">Présences</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                            <AlertTriangle className="mx-auto text-orange-400 mb-2" size={24} />
                            <p className="text-2xl font-black">{CURRENT_YEAR_DATA.stats.incidents}</p>
                            <p className="text-[10px] text-slate-400">Incidents HSE</p>
                        </div>
                        <div className="bg-slate-800/50 rounded-xl p-4 text-center">
                            <FileText className="mx-auto text-cyan-400 mb-2" size={24} />
                            <p className="text-2xl font-black">{CURRENT_YEAR_DATA.stats.documents}</p>
                            <p className="text-[10px] text-slate-400">Documents</p>
                        </div>
                    </div>
                </section>

                {/* ARCHIVED SNAPSHOTS */}
                <section className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-700 flex items-center gap-3">
                        <Box className="text-slate-400" size={20} />
                        <h3 className="font-black text-lg">Snapshots Archivés</h3>
                    </div>

                    <div className="divide-y divide-slate-700">
                        {snapshots.map(snapshot => (
                            <div
                                key={snapshot.id}
                                className="p-6 flex items-center gap-6 hover:bg-slate-700/30 transition"
                            >
                                <div className="w-16 h-16 bg-gradient-to-br from-slate-600 to-slate-700 rounded-2xl flex items-center justify-center border border-slate-600">
                                    <span className="text-2xl font-black text-slate-300">{snapshot.year}</span>
                                </div>

                                <div className="flex-1">
                                    <p className="font-black text-white text-lg">Snapshot Annuel {snapshot.year}</p>
                                    <p className="text-xs text-slate-400">
                                        Créé le {new Date(snapshot.createdAt).toLocaleDateString('fr-FR')} • {snapshot.size}
                                    </p>
                                </div>

                                <div className="flex items-center gap-6 text-center">
                                    <div>
                                        <p className="text-lg font-black text-blue-400">{snapshot.stats.agents}</p>
                                        <p className="text-[10px] text-slate-500">Agents</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-black text-emerald-400">{snapshot.stats.sessions}</p>
                                        <p className="text-[10px] text-slate-500">Sessions</p>
                                    </div>
                                    <div>
                                        <p className="text-lg font-black text-purple-400">{snapshot.stats.attendances}</p>
                                        <p className="text-[10px] text-slate-500">Présences</p>
                                    </div>
                                </div>

                                {/* Status */}
                                <span className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-black uppercase">
                                    {snapshot.status === 'complete' ? 'Complet' : 'En cours'}
                                </span>

                                {/* Actions */}
                                {isSuperAdmin && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => viewSnapshot(snapshot)}
                                            className="p-3 bg-slate-700 hover:bg-slate-600 rounded-xl transition"
                                            title="Consulter"
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button
                                            className="p-3 bg-slate-700 hover:bg-blue-600 rounded-xl transition"
                                            title="Télécharger"
                                        >
                                            <Download size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            {/* CREATE SNAPSHOT MODAL */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-700">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="font-black text-white">Créer Snapshot Annuel</h3>
                            {!isCreatingSnapshot && (
                                <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-slate-700 rounded-xl">
                                    <X size={18} />
                                </button>
                            )}
                        </div>

                        {isCreatingSnapshot ? (
                            <div className="p-12 text-center">
                                <div className="w-20 h-20 mx-auto mb-6 relative">
                                    <div className="absolute inset-0 rounded-full border-4 border-slate-700" />
                                    <div
                                        className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"
                                        style={{ animationDuration: '1s' }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-xl font-black text-emerald-400">{creationProgress}%</span>
                                    </div>
                                </div>
                                <p className="font-black text-white mb-2">Compression en cours...</p>
                                <p className="text-sm text-slate-400">Indexation des données {CURRENT_YEAR_DATA.year}</p>

                                <div className="mt-6 h-2 bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full transition-all duration-200"
                                        style={{ width: `${creationProgress}%` }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="p-6">
                                <div className="bg-slate-900/50 rounded-2xl p-4 mb-6">
                                    <p className="text-sm text-slate-400 mb-3">
                                        Cette action va créer un snapshot compressé de toutes les données de <strong className="text-white">{CURRENT_YEAR_DATA.year}</strong>:
                                    </p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2 text-slate-300">
                                            <CheckCircle2 size={14} className="text-emerald-400" />
                                            {CURRENT_YEAR_DATA.stats.agents} Agents
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-300">
                                            <CheckCircle2 size={14} className="text-emerald-400" />
                                            {CURRENT_YEAR_DATA.stats.sessions} Sessions de formation
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-300">
                                            <CheckCircle2 size={14} className="text-emerald-400" />
                                            {CURRENT_YEAR_DATA.stats.attendances} Enregistrements de présence
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-300">
                                            <CheckCircle2 size={14} className="text-emerald-400" />
                                            {CURRENT_YEAR_DATA.stats.incidents} Incidents HSE
                                        </li>
                                        <li className="flex items-center gap-2 text-slate-300">
                                            <CheckCircle2 size={14} className="text-emerald-400" />
                                            {CURRENT_YEAR_DATA.stats.documents} Documents
                                        </li>
                                    </ul>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowCreateModal(false)}
                                        className="flex-1 py-3 bg-slate-700 text-slate-300 rounded-2xl font-bold text-sm hover:bg-slate-600 transition"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={createSnapshot}
                                        className="flex-1 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-500 transition flex items-center justify-center gap-2"
                                    >
                                        <FileArchive size={16} /> Créer Snapshot
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* VIEW SNAPSHOT MODAL */}
            {showViewModal && selectedSnapshot && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-700">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-slate-700 to-slate-800">
                            <div className="flex items-center gap-3">
                                <Archive className="text-slate-400" size={24} />
                                <div>
                                    <h3 className="font-black text-white">Snapshot {selectedSnapshot.year}</h3>
                                    <p className="text-xs text-slate-400">Archive complète</p>
                                </div>
                            </div>
                            <button onClick={() => setShowViewModal(false)} className="p-2 hover:bg-slate-600 rounded-xl">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Metadata */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-slate-900/50 rounded-xl p-4">
                                    <p className="text-[10px] text-slate-500 uppercase mb-1">Date de Création</p>
                                    <p className="font-bold text-white">{new Date(selectedSnapshot.createdAt).toLocaleDateString('fr-FR')}</p>
                                </div>
                                <div className="bg-slate-900/50 rounded-xl p-4">
                                    <p className="text-[10px] text-slate-500 uppercase mb-1">Taille</p>
                                    <p className="font-bold text-white">{selectedSnapshot.size}</p>
                                </div>
                                <div className="bg-slate-900/50 rounded-xl p-4">
                                    <p className="text-[10px] text-slate-500 uppercase mb-1">Statut</p>
                                    <p className="font-bold text-emerald-400">Complet</p>
                                </div>
                            </div>

                            {/* Stats breakdown */}
                            <div>
                                <p className="text-sm font-black text-slate-400 uppercase mb-3">Contenu de l'Archive</p>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-900/50 rounded-xl p-4 flex items-center gap-3">
                                        <Users className="text-blue-400" size={20} />
                                        <div>
                                            <p className="font-bold text-white">{selectedSnapshot.stats.agents}</p>
                                            <p className="text-[10px] text-slate-400">Agents</p>
                                        </div>
                                    </div>
                                    <div className="bg-slate-900/50 rounded-xl p-4 flex items-center gap-3">
                                        <Calendar className="text-emerald-400" size={20} />
                                        <div>
                                            <p className="font-bold text-white">{selectedSnapshot.stats.sessions}</p>
                                            <p className="text-[10px] text-slate-400">Sessions</p>
                                        </div>
                                    </div>
                                    <div className="bg-slate-900/50 rounded-xl p-4 flex items-center gap-3">
                                        <CheckCircle2 className="text-purple-400" size={20} />
                                        <div>
                                            <p className="font-bold text-white">{selectedSnapshot.stats.attendances}</p>
                                            <p className="text-[10px] text-slate-400">Présences</p>
                                        </div>
                                    </div>
                                    <div className="bg-slate-900/50 rounded-xl p-4 flex items-center gap-3">
                                        <FileText className="text-orange-400" size={20} />
                                        <div>
                                            <p className="font-bold text-white">{selectedSnapshot.stats.documents}</p>
                                            <p className="text-[10px] text-slate-400">Documents</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-4 border-t border-slate-700">
                                <button className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-500 transition flex items-center justify-center gap-2">
                                    <Download size={16} /> Télécharger Archive
                                </button>
                                <button className="py-3 px-6 bg-slate-700 text-slate-300 rounded-2xl font-bold text-sm hover:bg-slate-600 transition flex items-center gap-2">
                                    <Eye size={16} /> Explorer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
