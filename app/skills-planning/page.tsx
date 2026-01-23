"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
    PieChart, Users, Award, TrendingUp, AlertTriangle, CheckCircle2,
    Target, Filter, Download, Search, ChevronDown, Loader2,
    Zap, GraduationCap, Shield, Wrench, BarChart3, Calendar,
    LayoutGrid, Building2, Clock, DollarSign, FileSpreadsheet,
    History, ChevronLeft, ChevronRight
} from "lucide-react";

// Components
import { CapacityGauge, MatrixCell, StatusLegend, TrainingTooltip } from "@/components/skills-matrix";

// Server Actions - HR Data (Source of Truth)
import { getAgents, getTrainingModules, getTrainers } from "@/lib/actions/hr";

// Server Actions - Capacity & Skills
import {
    getCapacityConfig,
    calculateCapacityMetrics,
    getDepartmentSummaries,
    getHistoricalComparison,
    type CapacityMetrics,
    type DepartmentSummary,
    type YearlyStats,
} from "@/lib/actions/capacity";
import {
    getMatrixData,
    toggleTrainingPlan,
    getUniqueDepartments,
    getUniqueJobFunctions,
    getGapAnalysis,
    type MatrixData,
    type CellStatus,
    type GapAnalysisItem,
} from "@/lib/actions/skills-matrix";

// Tenant Context
import { useTenant } from "@/lib/TenantProvider";

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

type TabType = "matrix" | "annual" | "history" | "gap";

// ═══════════════════════════════════════════════════════════════════════
// TRAINING CATEGORIES CONFIG (Aligned with seed-catalogue.ts)
// ═══════════════════════════════════════════════════════════════════════

type TrainingCategory = "ONBOARDING" | "HSE" | "VME" | "TECHNICAL" | "COMPUTER" | "DEVELOPMENT";

const CATEGORY_CONFIG: Record<TrainingCategory, { label: string; color: string; bgColor: string; description: string }> = {
    ONBOARDING: { label: "Onboarding", color: "text-purple-400", bgColor: "bg-purple-500/20", description: "Intégration obligatoire" },
    HSE: { label: "HSE", color: "text-emerald-400", bgColor: "bg-emerald-500/20", description: "Sécurité & Environnement" },
    VME: { label: "Véhicules & Équipements", color: "text-amber-400", bgColor: "bg-amber-500/20", description: "Engins & Transport" },
    TECHNICAL: { label: "Technique", color: "text-blue-400", bgColor: "bg-blue-500/20", description: "Process & Maintenance" },
    COMPUTER: { label: "Informatique", color: "text-cyan-400", bgColor: "bg-cyan-500/20", description: "Bureautique & Systèmes" },
    DEVELOPMENT: { label: "Développement", color: "text-pink-400", bgColor: "bg-pink-500/20", description: "Leadership & Soft Skills" },
};


// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════

export default function SkillsPlanningPage() {
    // State
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<TabType>("matrix");
    const [selectedYear, setSelectedYear] = useState(2026);

    // Filters
    const [selectedDepartment, setSelectedDepartment] = useState("all");
    const [selectedJobRole, setSelectedJobRole] = useState("all");
    const [selectedCategory, setSelectedCategory] = useState<TrainingCategory | "all">("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 20;

    // Data
    const [metrics, setMetrics] = useState<CapacityMetrics | null>(null);
    const [matrixData, setMatrixData] = useState<MatrixData | null>(null);
    const [localCells, setLocalCells] = useState<MatrixData["cells"]>([]); // For interactive updates
    const [departments, setDepartments] = useState<string[]>([]);
    const [jobFunctions, setJobFunctions] = useState<string[]>([]);
    const [departmentSummaries, setDepartmentSummaries] = useState<DepartmentSummary[]>([]);
    const [historicalData, setHistoricalData] = useState<YearlyStats[]>([]);
    const [gapAnalysis, setGapAnalysis] = useState<GapAnalysisItem[]>([]);

    // Tenant context
    const { currentTenant } = useTenant?.() || { currentTenant: null };
    const activeCompanyId = currentTenant?.id || "";

    // ═══════════════════════════════════════════════════════════════════════
    // DATA LOADING
    // ═══════════════════════════════════════════════════════════════════════

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Check if company is set
            if (!activeCompanyId) {
                console.warn("No company ID set - waiting for tenant context");
                setLoading(false);
                return;
            }

            // Load from database (Resources Hub - Source of Truth)
            const capacityMetrics = await calculateCapacityMetrics(activeCompanyId, selectedYear);
            setMetrics(capacityMetrics);

            const depts = await getUniqueDepartments(activeCompanyId);
            setDepartments(depts);

            if (activeTab === "matrix") {
                const matrix = await getMatrixData(activeCompanyId, selectedYear, {
                    department: selectedDepartment,
                    jobRole: selectedJobRole,
                    search: searchTerm,
                    page,
                    pageSize,
                });
                setMatrixData(matrix);
                setLocalCells(matrix.cells);

                const functions = await getUniqueJobFunctions(activeCompanyId, selectedDepartment);
                setJobFunctions(functions);
            } else if (activeTab === "annual") {
                const summaries = await getDepartmentSummaries(activeCompanyId, selectedYear);
                setDepartmentSummaries(summaries);
            } else if (activeTab === "history") {
                const history = await getHistoricalComparison(activeCompanyId, [2024, 2025, 2026]);
                setHistoricalData(history);
            } else if (activeTab === "gap") {
                const gaps = await getGapAnalysis(activeCompanyId, selectedYear, selectedDepartment);
                setGapAnalysis(gaps);
            }
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId, selectedYear, activeTab, selectedDepartment, selectedJobRole, searchTerm, page]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // ═══════════════════════════════════════════════════════════════════════
    // CALCULATE DYNAMIC METRICS
    // ═══════════════════════════════════════════════════════════════════════

    const dynamicMetrics = useMemo(() => {
        if (!matrixData) return metrics;

        // Count planned hours from localCells
        let plannedHours = 0;
        let mandatoryHours = 0;

        for (const cell of localCells) {
            const training = matrixData.trainings.find(t => t.id === cell.moduleId);
            if (!training) continue;

            if (cell.status === "PLANNED") {
                plannedHours += training.durationHours;
            }
            if (cell.status === "ACQUIRED" || (cell.status === "PLANNED" && training.isUniversal)) {
                mandatoryHours += training.durationHours;
            }
        }

        const totalInternalCapacity = 3520; // Fixed capacity
        const totalDemand = mandatoryHours + plannedHours;
        const overflow = Math.max(0, totalDemand - totalInternalCapacity);
        const utilizationPercent = Math.round((totalDemand / totalInternalCapacity) * 100);
        const externalCost = overflow * 12.5;

        return {
            totalInternalCapacity,
            mandatoryHours,
            plannedHours,
            totalDemand,
            overflow,
            externalCost,
            utilizationPercent,
        };
    }, [localCells, matrixData, metrics]);

    // ═══════════════════════════════════════════════════════════════════════
    // HANDLERS
    // ═══════════════════════════════════════════════════════════════════════

    const handleCellClick = (agentId: string, moduleId: string, currentStatus: CellStatus) => {
        if (currentStatus === "ACQUIRED") return; // Can't modify acquired trainings

        // Toggle between PLANNED and previous status (GAP/OPTIONAL)
        setLocalCells(prev => prev.map(cell => {
            if (cell.agentId === agentId && cell.moduleId === moduleId) {
                const newStatus: CellStatus = cell.status === "PLANNED" ? "OPTIONAL" : "PLANNED";
                return { ...cell, status: newStatus };
            }
            return cell;
        }));
    };

    // Filter trainings by category
    const filteredTrainings = useMemo(() => {
        if (!matrixData) return [];
        if (selectedCategory === "all") return matrixData.trainings;
        return matrixData.trainings.filter(t => t.category === selectedCategory);
    }, [matrixData, selectedCategory]);

    // ═══════════════════════════════════════════════════════════════════════
    // RENDER LOADING
    // ═══════════════════════════════════════════════════════════════════════

    if (loading && !matrixData) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-purple-400 mx-auto mb-4" />
                    <p className="text-slate-400">Chargement du Capacity Planner...</p>
                </div>
            </div>
        );
    }

    // ═══════════════════════════════════════════════════════════════════════
    // RENDER
    // ═══════════════════════════════════════════════════════════════════════

    return (
        <div className="min-h-screen bg-slate-950 text-slate-50 font-sans">
            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* STICKY HEADER - CAPACITY DASHBOARD */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <div className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 p-6">
                {/* Title Row */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-500/20 rounded-2xl">
                            <PieChart className="text-purple-400" size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black">Capacity Planner & Skills Matrix</h1>
                            <p className="text-slate-500 text-sm">Planification annuelle des formations</p>
                        </div>
                    </div>

                    {/* Year Selector & Export */}
                    <div className="flex items-center gap-3">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(Number(e.target.value))}
                            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-bold"
                        >
                            <option value={2024}>2024</option>
                            <option value={2025}>2025</option>
                            <option value={2026}>2026</option>
                        </select>
                        <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold transition">
                            <FileSpreadsheet size={16} />
                            Export Excel
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition">
                            <Download size={16} />
                            Export PDF
                        </button>
                    </div>
                </div>

                {/* Capacity KPIs Row */}
                <div className="grid grid-cols-5 gap-4">
                    {/* Capacity Gauge */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-center">
                        <CapacityGauge
                            value={dynamicMetrics?.utilizationPercent || 0}
                            label="Utilisation"
                            size="md"
                        />
                    </div>

                    {/* Hours Available */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock size={16} className="text-blue-400" />
                            <span className="text-xs text-slate-400">Heures Disponibles</span>
                        </div>
                        <div className="text-2xl font-black text-blue-400">
                            {dynamicMetrics?.totalInternalCapacity?.toLocaleString() || "0"}h
                        </div>
                        <div className="text-xs text-slate-500 mt-1">Capacité interne</div>
                    </div>

                    {/* Hours Planned */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Calendar size={16} className="text-purple-400" />
                            <span className="text-xs text-slate-400">Heures Planifiées</span>
                        </div>
                        <div className="text-2xl font-black text-purple-400">
                            {dynamicMetrics?.totalDemand?.toLocaleString() || "0"}h
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                            Obligatoires: {dynamicMetrics?.mandatoryHours || 0}h | Sélectionnées: {dynamicMetrics?.plannedHours || 0}h
                        </div>
                    </div>

                    {/* Overflow */}
                    <div className={`bg-slate-900 border rounded-2xl p-4 ${(dynamicMetrics?.overflow || 0) > 0 ? "border-red-500/50" : "border-slate-800"
                        }`}>
                        <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle size={16} className={dynamicMetrics?.overflow ? "text-red-400" : "text-slate-400"} />
                            <span className="text-xs text-slate-400">Dépassement</span>
                        </div>
                        <div className={`text-2xl font-black ${(dynamicMetrics?.overflow || 0) > 0 ? "text-red-400 animate-pulse" : "text-emerald-400"}`}>
                            {(dynamicMetrics?.overflow || 0) > 0 ? `+${dynamicMetrics?.overflow?.toLocaleString()}h` : "0h"}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                            {(dynamicMetrics?.overflow || 0) > 0 ? "Ressources externes requises" : "Dans la capacité"}
                        </div>
                    </div>

                    {/* External Budget */}
                    <div className={`bg-slate-900 border rounded-2xl p-4 ${(dynamicMetrics?.externalCost || 0) > 0 ? "border-amber-500/50" : "border-slate-800"
                        }`}>
                        <div className="flex items-center gap-2 mb-2">
                            <DollarSign size={16} className={(dynamicMetrics?.externalCost || 0) > 0 ? "text-amber-400" : "text-slate-400"} />
                            <span className="text-xs text-slate-400">Budget Externe</span>
                        </div>
                        <div className={`text-2xl font-black ${(dynamicMetrics?.externalCost || 0) > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                            ${dynamicMetrics?.externalCost?.toLocaleString() || "0"}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                            Taux: $12.5/h/personne
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* TABS */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <div className="px-6 pt-6">
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1 w-fit">
                    {[
                        { id: "matrix" as TabType, label: "Matrice", icon: LayoutGrid },
                        { id: "annual" as TabType, label: "Annual Plan", icon: Building2 },
                        { id: "history" as TabType, label: "Historique", icon: History },
                        { id: "gap" as TabType, label: "Gap Analysis", icon: BarChart3 },
                    ].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === id
                                ? "bg-purple-600 text-white"
                                : "text-slate-400 hover:text-white hover:bg-slate-800"
                                }`}
                        >
                            <Icon size={16} />
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/* TAB CONTENT */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <div className="p-6">
                {/* ═══════════════════════════════════════════════════════════════ */}
                {/* TAB: MATRIX */}
                {/* ═══════════════════════════════════════════════════════════════ */}
                {activeTab === "matrix" && (
                    <div className="space-y-4">
                        {/* Filters */}
                        <div className="flex items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <Filter size={16} className="text-slate-400" />
                                <select
                                    value={selectedDepartment}
                                    onChange={(e) => {
                                        setSelectedDepartment(e.target.value);
                                        setPage(1);
                                    }}
                                    className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm"
                                >
                                    <option value="all">Tous Départements</option>
                                    {departments.map((d) => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                                <select
                                    value={selectedJobRole}
                                    onChange={(e) => {
                                        setSelectedJobRole(e.target.value);
                                        setPage(1);
                                    }}
                                    className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm"
                                >
                                    <option value="all">Tous Rôles</option>
                                    {jobFunctions.map((f) => (
                                        <option key={f} value={f}>{f}</option>
                                    ))}
                                </select>
                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        type="text"
                                        placeholder="Rechercher agent..."
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setPage(1);
                                        }}
                                        className="pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm w-48"
                                    />
                                </div>
                            </div>
                            <StatusLegend />
                        </div>

                        {/* Category Filter - Horizontal Bar */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-slate-500 mr-2">Catégorie:</span>
                            <button
                                onClick={() => setSelectedCategory("all")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${selectedCategory === "all"
                                    ? "bg-purple-600 text-white"
                                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                                    }`}
                            >
                                Toutes ({matrixData?.trainings.length || 0})
                            </button>
                            {(Object.entries(CATEGORY_CONFIG) as [TrainingCategory, typeof CATEGORY_CONFIG[TrainingCategory]][]).map(([key, config]) => {
                                const count = matrixData?.trainings.filter(t => t.category === key).length || 0;
                                return (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedCategory(key)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${selectedCategory === key
                                            ? `${config.bgColor} ${config.color} ring-1 ring-current`
                                            : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                                            }`}
                                    >
                                        {config.label} ({count})
                                    </button>
                                );
                            })}
                        </div>

                        {/* Matrix Grid */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800 bg-slate-900/50">
                                            <th className="text-left p-3 text-slate-400 font-bold sticky left-0 bg-slate-900 z-20 min-w-[200px]">
                                                Agent
                                            </th>
                                            <th className="text-left p-3 text-slate-400 font-bold min-w-[100px]">Rôle</th>
                                            {filteredTrainings.map((training) => {
                                                const catConfig = CATEGORY_CONFIG[training.category as TrainingCategory];
                                                return (
                                                    <th key={training.id} className="p-2 text-center min-w-[50px]">
                                                        <TrainingTooltip
                                                            title={training.title}
                                                            code={training.code}
                                                            category={training.category}
                                                            durationHours={training.durationHours}
                                                            isUniversal={training.isUniversal}
                                                            isMandatoryForRole={training.isMandatoryForRole}
                                                            totalAgents={matrixData?.agents.length}
                                                        >
                                                            <div className="flex flex-col items-center gap-1 cursor-help">
                                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${catConfig?.bgColor || "bg-slate-700"} ${catConfig?.color || "text-slate-400"}`}>
                                                                    {training.code}
                                                                </span>
                                                                <span className="text-[9px] text-slate-500 max-w-[60px] truncate">
                                                                    {training.durationHours}h
                                                                </span>
                                                            </div>
                                                        </TrainingTooltip>
                                                    </th>
                                                )
                                            })}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {matrixData?.agents.map((agent) => (
                                            <tr key={agent.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                                <td className="p-3 sticky left-0 bg-slate-900 z-10">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xs">
                                                            {agent.firstName[0]}{agent.lastName[0]}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-sm">{agent.fullName}</div>
                                                            <div className="text-xs text-slate-500">{agent.matricule}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-3">
                                                    <span className="px-2 py-1 bg-slate-800 rounded-lg text-xs font-medium">
                                                        {agent.function}
                                                    </span>
                                                </td>
                                                {filteredTrainings.map((training) => {
                                                    const cell = localCells.find(
                                                        (c) => c.agentId === agent.id && c.moduleId === training.id
                                                    );
                                                    return (
                                                        <td key={training.id} className="p-1 text-center">
                                                            <div className="flex justify-center">
                                                                <MatrixCell
                                                                    status={cell?.status || "OPTIONAL"}
                                                                    onClick={() => handleCellClick(agent.id, training.id, cell?.status || "OPTIONAL")}
                                                                    durationHours={training.durationHours}
                                                                />
                                                            </div>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {matrixData && matrixData.totalCount > pageSize && (
                                <div className="flex items-center justify-between p-4 border-t border-slate-800">
                                    <span className="text-sm text-slate-400">
                                        Page {page} sur {Math.ceil(matrixData.totalCount / pageSize)} ({matrixData.totalCount} agents)
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                                            disabled={page === 1}
                                            className="p-2 bg-slate-800 rounded-lg disabled:opacity-50"
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        <button
                                            onClick={() => setPage((p) => p + 1)}
                                            disabled={page >= Math.ceil(matrixData.totalCount / pageSize)}
                                            className="p-2 bg-slate-800 rounded-lg disabled:opacity-50"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {matrixData?.agents.length === 0 && (
                                <div className="text-center py-12 text-slate-500">
                                    <Users size={48} className="mx-auto mb-4 opacity-30" />
                                    <p>Aucun agent trouvé avec ces critères</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════════════════════════ */}
                {/* TAB: ANNUAL PLAN */}
                {/* ═══════════════════════════════════════════════════════════════ */}
                {activeTab === "annual" && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-black flex items-center gap-2">
                            <Building2 className="text-purple-400" size={24} />
                            Vue d'Ensemble par Département - {selectedYear}
                        </h2>

                        <div className="grid grid-cols-2 gap-4">
                            {departmentSummaries.map((dept) => (
                                <div
                                    key={dept.department}
                                    className={`bg-slate-900 border rounded-2xl p-5 ${dept.budgetStatus === "OVERFLOW" ? "border-amber-500/50" : "border-slate-800"
                                        }`}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg">{dept.department}</h3>
                                            <div className="flex items-center gap-2 text-sm text-slate-400">
                                                <Users size={14} />
                                                {dept.agentCount} agents
                                            </div>
                                        </div>
                                        <div className={`px-3 py-1 rounded-lg text-sm font-bold ${dept.budgetStatus === "OK"
                                            ? "bg-emerald-500/20 text-emerald-400"
                                            : "bg-amber-500/20 text-amber-400"
                                            }`}>
                                            {dept.budgetStatus === "OK" ? "Budget OK" : `+$${dept.overflowCost.toLocaleString()}`}
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-xs text-slate-400 mb-1">
                                            <span>Couverture formations</span>
                                            <span className="font-bold">{dept.coveragePercent}%</span>
                                        </div>
                                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${dept.coveragePercent >= 80 ? "bg-emerald-500" :
                                                    dept.coveragePercent >= 50 ? "bg-amber-500" :
                                                        "bg-red-500"
                                                    }`}
                                                style={{ width: `${dept.coveragePercent}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="grid grid-cols-3 gap-3 text-center">
                                        <div className="bg-slate-800/50 rounded-lg p-2">
                                            <div className="text-lg font-bold text-purple-400">{dept.plannedHours}h</div>
                                            <div className="text-[10px] text-slate-500">Planifiées</div>
                                        </div>
                                        <div className="bg-slate-800/50 rounded-lg p-2">
                                            <div className="text-lg font-bold text-emerald-400">{dept.completedHours}h</div>
                                            <div className="text-[10px] text-slate-500">Complétées</div>
                                        </div>
                                        <div className="bg-slate-800/50 rounded-lg p-2">
                                            <div className="text-lg font-bold text-red-400">{dept.gapCount}</div>
                                            <div className="text-[10px] text-slate-500">Gaps</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {departmentSummaries.length === 0 && (
                            <div className="text-center py-12 text-slate-500 bg-slate-900 rounded-xl border border-slate-800">
                                <Building2 size={48} className="mx-auto mb-4 opacity-30" />
                                <p>Aucune donnée de planification pour {selectedYear}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* ═══════════════════════════════════════════════════════════════ */}
                {/* TAB: HISTORY */}
                {/* ═══════════════════════════════════════════════════════════════ */}
                {activeTab === "history" && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-black flex items-center gap-2">
                            <History className="text-purple-400" size={24} />
                            Comparaison Historique
                        </h2>

                        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-800">
                                        <th className="text-left p-4 font-bold">Année</th>
                                        <th className="text-center p-4 font-bold">Agents</th>
                                        <th className="text-center p-4 font-bold">Heures Planifiées</th>
                                        <th className="text-center p-4 font-bold">Heures Complétées</th>
                                        <th className="text-center p-4 font-bold">Gaps</th>
                                        <th className="text-center p-4 font-bold">Taux Complétion</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historicalData.map((year) => (
                                        <tr key={year.year} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-lg font-bold ${year.year === selectedYear ? "bg-purple-500/20 text-purple-400" : "bg-slate-800"
                                                    }`}>
                                                    {year.year}
                                                </span>
                                            </td>
                                            <td className="p-4 text-center font-bold">{year.totalAgents}</td>
                                            <td className="p-4 text-center font-bold text-purple-400">{year.plannedHours}h</td>
                                            <td className="p-4 text-center font-bold text-emerald-400">{year.completedHours}h</td>
                                            <td className="p-4 text-center font-bold text-red-400">{year.gapCount}</td>
                                            <td className="p-4 text-center">
                                                <div className={`inline-flex items-center px-3 py-1 rounded-lg font-bold ${year.completionRate >= 80 ? "bg-emerald-500/20 text-emerald-400" :
                                                    year.completionRate >= 50 ? "bg-amber-500/20 text-amber-400" :
                                                        "bg-red-500/20 text-red-400"
                                                    }`}>
                                                    {year.completionRate}%
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {historicalData.length === 0 && (
                                <div className="text-center py-12 text-slate-500">
                                    <History size={48} className="mx-auto mb-4 opacity-30" />
                                    <p>Aucune donnée historique disponible</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════════════════════════ */}
                {/* TAB: GAP ANALYSIS */}
                {/* ═══════════════════════════════════════════════════════════════ */}
                {activeTab === "gap" && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-black flex items-center gap-2">
                                <BarChart3 className="text-purple-400" size={24} />
                                Analyse des Lacunes par Formation
                            </h2>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm"
                            >
                                <option value="all">Tous Départements</option>
                                {departments.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-4 gap-4">
                            {gapAnalysis.map((item) => (
                                <div
                                    key={item.trainingId}
                                    className={`bg-slate-900 border rounded-xl p-4 ${item.averageLevel < 50 ? "border-red-500/50" : "border-slate-800"
                                        }`}
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${item.category === "HSE" ? "bg-emerald-500/20 text-emerald-400" :
                                            item.category === "HIGH_RISK" ? "bg-red-500/20 text-red-400" :
                                                "bg-slate-700 text-slate-400"
                                            }`}>
                                            {item.category}
                                        </span>
                                        <span className="text-xs text-slate-500">{item.durationHours}h</span>
                                    </div>

                                    <h4 className="font-bold text-sm mb-3 line-clamp-2">{item.trainingTitle}</h4>

                                    {/* Progress */}
                                    <div className="mb-3">
                                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${item.averageLevel >= 75 ? "bg-emerald-500" :
                                                    item.averageLevel >= 50 ? "bg-amber-500" :
                                                        "bg-red-500"
                                                    }`}
                                                style={{ width: `${item.averageLevel}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between mt-1 text-xs">
                                            <span className="text-slate-500">Niveau moyen</span>
                                            <span className={`font-bold ${item.averageLevel >= 75 ? "text-emerald-400" :
                                                item.averageLevel >= 50 ? "text-amber-400" :
                                                    "text-red-400"
                                                }`}>
                                                {item.averageLevel}%
                                            </span>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-emerald-400">✅ {item.acquiredCount}</span>
                                        <span className="text-blue-400">📝 {item.plannedCount}</span>
                                        <span className="text-red-400">⚠️ {item.gapCount}</span>
                                    </div>

                                    {item.recommendation && (
                                        <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                                            <span className="text-[10px] text-red-400">{item.recommendation}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {gapAnalysis.length === 0 && (
                            <div className="text-center py-12 text-slate-500 bg-slate-900 rounded-xl border border-slate-800">
                                <BarChart3 size={48} className="mx-auto mb-4 opacity-30" />
                                <p>Aucune donnée d'analyse disponible</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
