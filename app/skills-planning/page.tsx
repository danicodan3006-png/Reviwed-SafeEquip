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
// MOCK COMPANY ID (Replace with actual tenant context)
// ═══════════════════════════════════════════════════════════════════════

const DEMO_COMPANY_ID = "demo-company-epsylon";

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA MODE - Enable this for demonstration without database
// ═══════════════════════════════════════════════════════════════════════

const USE_MOCK_DATA = false; // Set to true for demo with mock data

const MOCK_METRICS: CapacityMetrics = {
    totalInternalCapacity: 3520, // 2 trainers × 8h × 22d × 10m
    mandatoryHours: 1840,
    plannedHours: 2100,
    totalDemand: 3940,
    overflow: 420,
    externalCost: 5250, // 420 × $12.5
    utilizationPercent: 112,
};

// ═══════════════════════════════════════════════════════════════════════
// TRAINING CATEGORIES CONFIG
// ═══════════════════════════════════════════════════════════════════════

type TrainingCategory = "ONBOARDING" | "HSE" | "VME" | "TECHNICAL" | "COMPUTER" | "DEVELOPMENT";

const CATEGORY_CONFIG: Record<TrainingCategory, { label: string; color: string; bgColor: string; description: string }> = {
    ONBOARDING: { label: "Onboarding", color: "text-purple-400", bgColor: "bg-purple-500/20", description: "Obligatoire pour chaque agent" },
    HSE: { label: "HSE", color: "text-emerald-400", bgColor: "bg-emerald-500/20", description: "Sécurité & Environnement" },
    VME: { label: "Véhicules & Équipements", color: "text-amber-400", bgColor: "bg-amber-500/20", description: "Mobile Equipment" },
    TECHNICAL: { label: "Technique", color: "text-blue-400", bgColor: "bg-blue-500/20", description: "Compétences techniques" },
    COMPUTER: { label: "Informatique & Admin", color: "text-cyan-400", bgColor: "bg-cyan-500/20", description: "Bureautique & Systèmes" },
    DEVELOPMENT: { label: "Développement", color: "text-pink-400", bgColor: "bg-pink-500/20", description: "Soft skills & Leadership" },
};

const MOCK_TRAININGS: MatrixData["trainings"] = [
    // ONBOARDING - Mandatory for ALL agents
    { id: "t1", code: "ONB-001", title: "Plant Overview", category: "ONBOARDING", durationHours: 4, isUniversal: true, isMandatoryForRole: true },
    { id: "t2", code: "ONB-002", title: "Safety Induction", category: "ONBOARDING", durationHours: 8, isUniversal: true, isMandatoryForRole: true },
    { id: "t3", code: "ONB-003", title: "PPE Requirements", category: "ONBOARDING", durationHours: 2, isUniversal: true, isMandatoryForRole: true },
    { id: "t4", code: "ONB-004", title: "Emergency Procedures", category: "ONBOARDING", durationHours: 4, isUniversal: true, isMandatoryForRole: true },

    // HSE - Health, Safety & Environment (optional by role)
    { id: "t5", code: "HSE-001", title: "LOTO Lockout/Tagout", category: "HSE", durationHours: 4, isUniversal: false, isMandatoryForRole: true },
    { id: "t6", code: "HSE-002", title: "Chemical Handling", category: "HSE", durationHours: 6, isUniversal: false, isMandatoryForRole: false },
    { id: "t7", code: "HSE-003", title: "Confined Space Entry", category: "HSE", durationHours: 8, isUniversal: false, isMandatoryForRole: false },
    { id: "t8", code: "HSE-004", title: "Work at Height", category: "HSE", durationHours: 8, isUniversal: false, isMandatoryForRole: false },
    { id: "t9", code: "HSE-005", title: "Hot Work Permit", category: "HSE", durationHours: 4, isUniversal: false, isMandatoryForRole: false },
    { id: "t10", code: "HSE-006", title: "First Aid & CPR", category: "HSE", durationHours: 8, isUniversal: false, isMandatoryForRole: false },

    // VME - Vehicles & Mobile Equipment (optional by role)
    { id: "t11", code: "VME-001", title: "Forklift Operation", category: "VME", durationHours: 16, isUniversal: false, isMandatoryForRole: false },
    { id: "t12", code: "VME-002", title: "Crane Operation", category: "VME", durationHours: 24, isUniversal: false, isMandatoryForRole: false },
    { id: "t13", code: "VME-003", title: "Heavy Equipment", category: "VME", durationHours: 16, isUniversal: false, isMandatoryForRole: false },
    { id: "t14", code: "VME-004", title: "Light Vehicle", category: "VME", durationHours: 8, isUniversal: false, isMandatoryForRole: false },

    // TECHNICAL - Process & Equipment specific (optional by role)
    { id: "t15", code: "TEC-001", title: "Pan Filter Operation", category: "TECHNICAL", durationHours: 16, isUniversal: false, isMandatoryForRole: true },
    { id: "t16", code: "TEC-002", title: "Copper Removal", category: "TECHNICAL", durationHours: 12, isUniversal: false, isMandatoryForRole: false },
    { id: "t17", code: "TEC-003", title: "Cobalt Recovery", category: "TECHNICAL", durationHours: 16, isUniversal: false, isMandatoryForRole: false },
    { id: "t18", code: "TEC-004", title: "Control Room Systems", category: "TECHNICAL", durationHours: 24, isUniversal: false, isMandatoryForRole: false },
    { id: "t19", code: "TEC-005", title: "Electrical Systems", category: "TECHNICAL", durationHours: 16, isUniversal: false, isMandatoryForRole: false },

    // COMPUTER - IT & Administration
    { id: "t20", code: "CMP-001", title: "MS Office Suite", category: "COMPUTER", durationHours: 8, isUniversal: false, isMandatoryForRole: false },
    { id: "t21", code: "CMP-002", title: "SAP Basics", category: "COMPUTER", durationHours: 16, isUniversal: false, isMandatoryForRole: false },
    { id: "t22", code: "CMP-003", title: "Reporting Systems", category: "COMPUTER", durationHours: 8, isUniversal: false, isMandatoryForRole: false },

    // DEVELOPMENT - Leadership & Soft Skills
    { id: "t23", code: "DEV-001", title: "Shift Supervision", category: "DEVELOPMENT", durationHours: 16, isUniversal: false, isMandatoryForRole: false },
    { id: "t24", code: "DEV-002", title: "Team Leadership", category: "DEVELOPMENT", durationHours: 8, isUniversal: false, isMandatoryForRole: false },
    { id: "t25", code: "DEV-003", title: "Communication Skills", category: "DEVELOPMENT", durationHours: 8, isUniversal: false, isMandatoryForRole: false },
];

const MOCK_AGENTS: MatrixData["agents"] = [
    { id: "a1", matricule: "COB-001", firstName: "Jean-Pierre", lastName: "Kabongo", fullName: "Jean-Pierre Kabongo", function: "Supervisor", department: "COBALT PROCESS PLANT" },
    { id: "a2", matricule: "COB-002", firstName: "Marie", lastName: "Lukusa", fullName: "Marie Lukusa", function: "Pan Filter Operator", department: "COBALT PROCESS PLANT" },
    { id: "a3", matricule: "COB-003", firstName: "Patrick", lastName: "Mutombo", fullName: "Patrick Mutombo", function: "Pan Filter Operator", department: "COBALT PROCESS PLANT" },
    { id: "a4", matricule: "COB-004", firstName: "François", lastName: "Kasongo", fullName: "François Kasongo", function: "Copper Removal Operator", department: "COBALT PROCESS PLANT" },
    { id: "a5", matricule: "COB-005", firstName: "Emmanuel", lastName: "Mbuyi", fullName: "Emmanuel Mbuyi", function: "Coordinator", department: "COBALT PROCESS PLANT" },
    { id: "a6", matricule: "MAI-001", firstName: "Joseph", lastName: "Kalala", fullName: "Joseph Kalala", function: "Maintenance Technician", department: "MAINTENANCE" },
    { id: "a7", matricule: "MAI-002", firstName: "Claude", lastName: "Mukendi", fullName: "Claude Mukendi", function: "Electrical Technician", department: "MAINTENANCE" },
    { id: "a8", matricule: "COB-006", firstName: "Blaise", lastName: "Nkongolo", fullName: "Blaise Nkongolo", function: "Control Room Operator", department: "COBALT PROCESS PLANT" },
];

function generateMockCells(): MatrixData["cells"] {
    const statuses: CellStatus[] = ["ACQUIRED", "PLANNED", "GAP", "OPTIONAL"];
    const cells: MatrixData["cells"] = [];

    for (const agent of MOCK_AGENTS) {
        for (const training of MOCK_TRAININGS) {
            const rand = Math.random();
            let status: CellStatus;

            if (rand < 0.35) status = "ACQUIRED";
            else if (rand < 0.6) status = "PLANNED";
            else if (rand < 0.8) status = "GAP";
            else status = "OPTIONAL";

            cells.push({ agentId: agent.id, moduleId: training.id, status });
        }
    }
    return cells;
}

const MOCK_DEPT_SUMMARIES: DepartmentSummary[] = [
    { department: "COBALT PROCESS PLANT", agentCount: 42, plannedHours: 2400, completedHours: 1200, gapCount: 28, coveragePercent: 68, budgetStatus: "OVERFLOW", overflowCost: 3200 },
    { department: "MAINTENANCE", agentCount: 12, plannedHours: 540, completedHours: 380, gapCount: 8, coveragePercent: 82, budgetStatus: "OK", overflowCost: 0 },
    { department: "RGA PROCESS PLANT", agentCount: 28, plannedHours: 1100, completedHours: 720, gapCount: 15, coveragePercent: 75, budgetStatus: "OK", overflowCost: 0 },
];

const MOCK_HISTORICAL: YearlyStats[] = [
    { year: 2024, totalAgents: 65, plannedHours: 2800, completedHours: 2520, gapCount: 45, completionRate: 78 },
    { year: 2025, totalAgents: 72, plannedHours: 3200, completedHours: 2880, gapCount: 32, completionRate: 85 },
    { year: 2026, totalAgents: 82, plannedHours: 3940, completedHours: 1800, gapCount: 48, completionRate: 46 },
];

const MOCK_GAP_ANALYSIS: GapAnalysisItem[] = [
    { trainingId: "t3", trainingTitle: "Pan Filter Operation", category: "EQUIPMENT", durationHours: 16, totalAgents: 42, acquiredCount: 18, plannedCount: 14, gapCount: 10, averageLevel: 52, recommendation: "Formation prioritaire requise - 10 agents en gap" },
    { trainingId: "t6", trainingTitle: "Chemical Handling", category: "HSE", durationHours: 6, totalAgents: 82, acquiredCount: 45, plannedCount: 20, gapCount: 17, averageLevel: 67, recommendation: null },
    { trainingId: "t2", trainingTitle: "Safety Induction", category: "HSE", durationHours: 8, totalAgents: 82, acquiredCount: 72, plannedCount: 8, gapCount: 2, averageLevel: 93, recommendation: null },
    { trainingId: "t5", trainingTitle: "LOTO Lockout", category: "HIGH_RISK", durationHours: 4, totalAgents: 82, acquiredCount: 35, plannedCount: 25, gapCount: 22, averageLevel: 58, recommendation: "Planification recommandée - 22 agents non couverts" },
];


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
    const activeCompanyId = currentTenant?.id || DEMO_COMPANY_ID;

    // ═══════════════════════════════════════════════════════════════════════
    // DATA LOADING
    // ═══════════════════════════════════════════════════════════════════════

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            if (USE_MOCK_DATA) {
                // Use mock data for demonstration
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate loading
                setMetrics(MOCK_METRICS);
                setDepartments(["COBALT PROCESS PLANT", "MAINTENANCE", "RGA PROCESS PLANT"]);

                if (activeTab === "matrix") {
                    const cells = generateMockCells();
                    setMatrixData({
                        agents: MOCK_AGENTS,
                        trainings: MOCK_TRAININGS,
                        cells,
                        totalCount: MOCK_AGENTS.length,
                    });
                    setLocalCells(cells);
                    setJobFunctions(["Supervisor", "Pan Filter Operator", "Copper Removal Operator", "Coordinator", "Maintenance Technician", "Electrical Technician", "Control Room Operator"]);
                } else if (activeTab === "annual") {
                    setDepartmentSummaries(MOCK_DEPT_SUMMARIES);
                } else if (activeTab === "history") {
                    setHistoricalData(MOCK_HISTORICAL);
                } else if (activeTab === "gap") {
                    setGapAnalysis(MOCK_GAP_ANALYSIS);
                }
            } else {
                // Load from database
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
