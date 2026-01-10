"use client";

import React, { useState, useMemo, useEffect, useTransition } from 'react';
import {
    Target, Zap, Package, Fuel, Clock, Users, Trash2, Plus,
    GripVertical, ChevronDown, ChevronUp, Save, Settings, BarChart3,
    Layers, Box, Droplets, Wrench, AlertCircle, CheckCircle2, Edit, X,
    Building2, GitBranch, UsersRound, Cog, Factory, Droplet, HardHat, Truck, Loader2
} from 'lucide-react';
import { getDepartments, createKPI, toggleKPI, deleteKPI } from '@/lib/actions/teamsKpis';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

type KPICategory = 'PRODUCTION' | 'CONSUMABLES' | 'TASKS' | 'SAFETY';

interface KPIDefinition {
    id: string;
    name: string;
    category: string;
    unit: string;
    targetValue: number;
    weight: number;
    description: string | null;
    isActive: boolean;
    teamId: string;
}

interface Team {
    id: string;
    name: string;
    members: number;
    sectionId: string;
    kpis: KPIDefinition[];
}

interface Section {
    id: string;
    name: string;
    departmentId: string;
    teams: Team[];
}

interface Department {
    id: string;
    name: string;
    icon: string;
    color: string;
    sections: Section[];
}

// Icon mapping
const iconMap: Record<string, any> = {
    HardHat, Droplet, Wrench, Truck, Factory, Cog
};

// ═══════════════════════════════════════════════════════════════════════
// CATEGORY CONFIG
// ═══════════════════════════════════════════════════════════════════════

const categoryConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    PRODUCTION: { icon: Target, color: 'text-emerald-400', bg: 'bg-emerald-500/20', label: 'Production' },
    CONSUMABLES: { icon: Package, color: 'text-amber-400', bg: 'bg-amber-500/20', label: 'Consommables' },
    TASKS: { icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/20', label: 'Tâches' },
    SAFETY: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/20', label: 'Sécurité' },
};

// ═══════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════

function DeptCard({ dept, isSelected, onClick }: { dept: Department; isSelected: boolean; onClick: () => void }) {
    const IconComponent = iconMap[dept.icon] || Building2;
    const colorClasses: Record<string, string> = {
        blue: 'border-blue-500 bg-blue-500/20 text-blue-400',
        cyan: 'border-cyan-500 bg-cyan-500/20 text-cyan-400',
        amber: 'border-amber-500 bg-amber-500/20 text-amber-400',
        emerald: 'border-emerald-500 bg-emerald-500/20 text-emerald-400',
    };

    return (
        <button
            onClick={onClick}
            className={`p-4 rounded-2xl border-2 transition-all ${isSelected
                ? colorClasses[dept.color] || 'border-slate-500 bg-slate-500/20'
                : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'}`}
        >
            <IconComponent size={24} className="mb-2" />
            <div className="font-bold text-sm">{dept.name}</div>
            <div className="text-xs text-slate-500">{dept.sections.length} sections</div>
        </button>
    );
}

function TeamKPICard({ kpi, onToggle, onDelete }: { kpi: KPIDefinition; onToggle: () => void; onDelete: () => void }) {
    const config = categoryConfig[kpi.category] || categoryConfig.PRODUCTION;
    const Icon = config.icon;

    return (
        <div className={`p-4 rounded-xl border ${kpi.isActive ? 'border-slate-700 bg-slate-800/50' : 'border-slate-800 bg-slate-900/50 opacity-50'}`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${config.bg}`}>
                        <Icon size={16} className={config.color} />
                    </div>
                    <div>
                        <div className="font-bold text-sm">{kpi.name}</div>
                        <div className="text-xs text-slate-500">{config.label}</div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={onToggle} className="p-1 hover:bg-slate-700 rounded transition">
                        {kpi.isActive ? <CheckCircle2 size={16} className="text-emerald-400" /> : <AlertCircle size={16} className="text-slate-500" />}
                    </button>
                    <button onClick={onDelete} className="p-1 hover:bg-red-500/20 rounded transition text-red-400">
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-900 rounded-lg p-2">
                    <div className="text-xs text-slate-500">Objectif</div>
                    <div className="font-bold text-sm">{kpi.targetValue}</div>
                    <div className="text-xs text-slate-600">{kpi.unit}</div>
                </div>
                <div className="bg-slate-900 rounded-lg p-2">
                    <div className="text-xs text-slate-500">Poids</div>
                    <div className="font-bold text-sm">{kpi.weight}%</div>
                </div>
                <div className="bg-slate-900 rounded-lg p-2">
                    <div className="text-xs text-slate-500">Statut</div>
                    <div className={`font-bold text-sm ${kpi.isActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {kpi.isActive ? 'Actif' : 'Inactif'}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function TeamsKPIsPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();

    const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
    const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
    const [showAddKPIModal, setShowAddKPIModal] = useState(false);

    const [newKPI, setNewKPI] = useState({
        name: '',
        category: 'PRODUCTION' as KPICategory,
        unit: 'unités',
        targetValue: 0,
        weight: 10,
        description: ''
    });

    // Load departments from database
    useEffect(() => {
        async function loadData() {
            try {
                const data = await getDepartments();
                setDepartments(data);
                if (data.length > 0) {
                    setSelectedDeptId(data[0].id);
                }
            } catch (error) {
                console.error('Error loading departments:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    // Computed values
    const selectedDept = useMemo(() =>
        departments.find(d => d.id === selectedDeptId), [departments, selectedDeptId]);

    const selectedSection = useMemo(() =>
        selectedDept?.sections.find(s => s.id === selectedSectionId), [selectedDept, selectedSectionId]);

    const selectedTeam = useMemo(() =>
        selectedSection?.teams.find(t => t.id === selectedTeamId), [selectedSection, selectedTeamId]);

    const totalWeight = useMemo(() =>
        selectedTeam?.kpis.filter(k => k.isActive).reduce((sum, k) => sum + k.weight, 0) || 0, [selectedTeam]);

    // Handlers
    const handleToggleKPI = async (kpiId: string) => {
        startTransition(async () => {
            await toggleKPI(kpiId);
            const data = await getDepartments();
            setDepartments(data);
        });
    };

    const handleDeleteKPI = async (kpiId: string) => {
        if (!confirm('Supprimer ce KPI ?')) return;
        startTransition(async () => {
            await deleteKPI(kpiId);
            const data = await getDepartments();
            setDepartments(data);
        });
    };

    const handleAddKPI = async () => {
        if (!selectedTeamId || !newKPI.name) return;
        startTransition(async () => {
            await createKPI({
                teamId: selectedTeamId,
                name: newKPI.name,
                category: newKPI.category,
                unit: newKPI.unit,
                targetValue: newKPI.targetValue,
                weight: newKPI.weight,
                description: newKPI.description || undefined,
            });
            const data = await getDepartments();
            setDepartments(data);
            setShowAddKPIModal(false);
            setNewKPI({ name: '', category: 'PRODUCTION', unit: 'unités', targetValue: 0, weight: 10, description: '' });
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mx-auto mb-4" />
                    <p className="text-slate-400">Chargement des données...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">
            {/* HEADER */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-3 bg-indigo-500/20 rounded-2xl">
                        <Target className="text-indigo-400" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black">Gestion des KPIs par Équipe</h1>
                        <p className="text-slate-500">Définissez les indicateurs clés pour chaque équipe</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-4 px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-sm">
                    <Zap className="text-indigo-400" size={16} />
                    <span className="text-indigo-300">Connecté à la base de données Neon PostgreSQL</span>
                    <span className="ml-auto text-slate-500">{departments.length} départements • {departments.reduce((s, d) => s + d.sections.reduce((ss, sec) => ss + sec.teams.length, 0), 0)} équipes</span>
                </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div className="text-slate-500 text-sm mb-1">Départements</div>
                    <div className="text-2xl font-black">{departments.length}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div className="text-slate-500 text-sm mb-1">Sections</div>
                    <div className="text-2xl font-black">{departments.reduce((s, d) => s + d.sections.length, 0)}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div className="text-slate-500 text-sm mb-1">Équipes</div>
                    <div className="text-2xl font-black">{departments.reduce((s, d) => s + d.sections.reduce((ss, sec) => ss + sec.teams.length, 0), 0)}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                    <div className="text-slate-500 text-sm mb-1">KPIs Total</div>
                    <div className="text-2xl font-black">{departments.reduce((s, d) => s + d.sections.reduce((ss, sec) => ss + sec.teams.reduce((st, t) => st + t.kpis.length, 0), 0), 0)}</div>
                </div>
            </div>

            {/* MAIN GRID */}
            <div className="grid grid-cols-12 gap-6">
                {/* DEPARTMENTS */}
                <div className="col-span-3 bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <h2 className="font-black text-lg mb-4 flex items-center gap-2">
                        <Building2 size={20} className="text-indigo-400" />
                        Départements
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                        {departments.map(dept => (
                            <DeptCard
                                key={dept.id}
                                dept={dept}
                                isSelected={selectedDeptId === dept.id}
                                onClick={() => {
                                    setSelectedDeptId(dept.id);
                                    setSelectedSectionId(null);
                                    setSelectedTeamId(null);
                                }}
                            />
                        ))}
                    </div>

                    {/* SECTIONS */}
                    {selectedDept && (
                        <div className="mt-6">
                            <h3 className="font-bold text-slate-400 text-sm mb-3 flex items-center gap-2">
                                <Layers size={16} /> Sections de {selectedDept.name}
                            </h3>
                            <div className="space-y-2">
                                {selectedDept.sections.map(section => (
                                    <button
                                        key={section.id}
                                        onClick={() => {
                                            setSelectedSectionId(section.id);
                                            setSelectedTeamId(null);
                                        }}
                                        className={`w-full p-3 rounded-xl text-left transition ${selectedSectionId === section.id
                                                ? 'bg-indigo-500/20 border border-indigo-500/50'
                                                : 'bg-slate-800 hover:bg-slate-700'}`}
                                    >
                                        <div className="font-bold text-sm">{section.name}</div>
                                        <div className="text-xs text-slate-500">{section.teams.length} équipes</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TEAMS */}
                    {selectedSection && (
                        <div className="mt-6">
                            <h3 className="font-bold text-slate-400 text-sm mb-3 flex items-center gap-2">
                                <UsersRound size={16} /> Équipes
                            </h3>
                            <div className="space-y-2">
                                {selectedSection.teams.map(team => (
                                    <button
                                        key={team.id}
                                        onClick={() => setSelectedTeamId(team.id)}
                                        className={`w-full p-3 rounded-xl text-left transition ${selectedTeamId === team.id
                                                ? 'bg-emerald-500/20 border border-emerald-500/50'
                                                : 'bg-slate-800 hover:bg-slate-700'}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="font-bold text-sm">{team.name}</div>
                                            <div className="text-xs bg-slate-700 px-2 py-1 rounded">{team.kpis.length} KPIs</div>
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1">{team.members} membres</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* KPIs PANEL */}
                <div className="col-span-9 bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    {selectedTeam ? (
                        <>
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-xl font-black flex items-center gap-2">
                                        <Target className="text-emerald-400" size={24} />
                                        KPIs de {selectedTeam.name}
                                    </h2>
                                    <p className="text-slate-500 text-sm">{selectedTeam.members} membres • {selectedTeam.kpis.length} indicateurs</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={`px-4 py-2 rounded-xl ${totalWeight === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                                        Poids total: {totalWeight}%
                                    </div>
                                    <button
                                        onClick={() => setShowAddKPIModal(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition"
                                    >
                                        <Plus size={18} /> Ajouter KPI
                                    </button>
                                </div>
                            </div>

                            {/* KPI CATEGORIES */}
                            {Object.entries(categoryConfig).map(([cat, config]) => {
                                const catKPIs = selectedTeam.kpis.filter(k => k.category === cat);
                                if (catKPIs.length === 0) return null;
                                return (
                                    <div key={cat} className="mb-6">
                                        <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 ${config.color}`}>
                                            <config.icon size={16} /> {config.label}
                                        </h3>
                                        <div className="grid grid-cols-3 gap-4">
                                            {catKPIs.map(kpi => (
                                                <TeamKPICard
                                                    key={kpi.id}
                                                    kpi={kpi}
                                                    onToggle={() => handleToggleKPI(kpi.id)}
                                                    onDelete={() => handleDeleteKPI(kpi.id)}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                            {selectedTeam.kpis.length === 0 && (
                                <div className="text-center py-12 text-slate-500">
                                    <Target size={48} className="mx-auto mb-4 opacity-30" />
                                    <p>Aucun KPI défini pour cette équipe</p>
                                    <button
                                        onClick={() => setShowAddKPIModal(true)}
                                        className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold transition"
                                    >
                                        <Plus size={16} className="inline mr-2" /> Ajouter le premier KPI
                                    </button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            <div className="text-center">
                                <UsersRound size={48} className="mx-auto mb-4 opacity-30" />
                                <p>Sélectionnez un département, une section, puis une équipe</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ADD KPI MODAL */}
            {showAddKPIModal && selectedTeam && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-900 rounded-3xl p-6 w-full max-w-lg border border-slate-700">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black flex items-center gap-2">
                                <Plus className="text-indigo-400" size={24} />
                                Nouveau KPI pour {selectedTeam.name}
                            </h2>
                            <button onClick={() => setShowAddKPIModal(false)} className="p-2 hover:bg-slate-800 rounded-lg transition">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-400 mb-2">Nom du KPI *</label>
                                <input
                                    type="text"
                                    value={newKPI.name}
                                    onChange={(e) => setNewKPI({ ...newKPI, name: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none"
                                    placeholder="Ex: Tonnage Extrait"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-400 mb-2">Catégorie</label>
                                    <select
                                        value={newKPI.category}
                                        onChange={(e) => setNewKPI({ ...newKPI, category: e.target.value as KPICategory })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none"
                                    >
                                        <option value="PRODUCTION">Production</option>
                                        <option value="CONSUMABLES">Consommables</option>
                                        <option value="TASKS">Tâches</option>
                                        <option value="SAFETY">Sécurité</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-400 mb-2">Unité</label>
                                    <select
                                        value={newKPI.unit}
                                        onChange={(e) => setNewKPI({ ...newKPI, unit: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none"
                                    >
                                        <option value="unités">Unités</option>
                                        <option value="tonnes">Tonnes</option>
                                        <option value="litres">Litres</option>
                                        <option value="kg">Kg</option>
                                        <option value="mètres">Mètres</option>
                                        <option value="m³">M³</option>
                                        <option value="heures">Heures</option>
                                        <option value="%">%</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-400 mb-2">Objectif</label>
                                    <input
                                        type="number"
                                        value={newKPI.targetValue}
                                        onChange={(e) => setNewKPI({ ...newKPI, targetValue: parseFloat(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-400 mb-2">Poids (%)</label>
                                    <input
                                        type="number"
                                        value={newKPI.weight}
                                        onChange={(e) => setNewKPI({ ...newKPI, weight: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none"
                                        min="0"
                                        max="100"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-400 mb-2">Description (optionnel)</label>
                                <textarea
                                    value={newKPI.description}
                                    onChange={(e) => setNewKPI({ ...newKPI, description: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:border-indigo-500 focus:outline-none resize-none"
                                    rows={2}
                                    placeholder="Description du KPI..."
                                />
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => setShowAddKPIModal(false)}
                                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleAddKPI}
                                disabled={!newKPI.name || isPending}
                                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-xl font-bold transition flex items-center justify-center gap-2"
                            >
                                {isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                                Ajouter KPI
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
