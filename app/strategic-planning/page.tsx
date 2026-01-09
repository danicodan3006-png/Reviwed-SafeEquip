"use client";

import React, { useState, useMemo } from 'react';
import {
    Plane, Target, Clock, DollarSign, Users, AlertTriangle,
    ChevronRight, CheckCircle2, XCircle, Plus, Minus, Calendar,
    Gauge, Fuel, TrendingUp, BarChart3, PieChart, Shield,
    Zap, ArrowUp, ArrowDown, RefreshCw, Eye
} from 'lucide-react';
import Link from 'next/link';

// --- 1. ROLE PROFILES (Metier Matrix) ---
const ROLE_PROFILES = [
    {
        id: 'r1',
        title: 'FAM Operator',
        department: 'Process',
        count: 12,
        requiredSkills: ['HSE-IND', 'HSE-PS', 'PROC-FAM', 'PROC-THICK', 'EQ-CHAR'],
        courseDurations: { 'HSE-IND': 4, 'HSE-PS': 8, 'PROC-FAM': 16, 'PROC-THICK': 8, 'EQ-CHAR': 8 }
    },
    {
        id: 'r2',
        title: 'Control Room Operator',
        department: 'Process',
        count: 4,
        requiredSkills: ['HSE-IND', 'HSE-PS', 'PROC-DCS', 'PROC-ALARM', 'ELEC-B0'],
        courseDurations: { 'HSE-IND': 4, 'HSE-PS': 8, 'PROC-DCS': 24, 'PROC-ALARM': 8, 'ELEC-B0': 4 }
    },
    {
        id: 'r3',
        title: 'Shift Supervisor',
        department: 'Process',
        count: 2,
        requiredSkills: ['HSE-IND', 'HSE-PS', 'HSE-FEU', 'HR-CSE', 'LEAD-SUP', 'PROC-FAM'],
        courseDurations: { 'HSE-IND': 4, 'HSE-PS': 8, 'HSE-FEU': 4, 'HR-CSE': 8, 'LEAD-SUP': 16, 'PROC-FAM': 16 }
    },
    {
        id: 'r4',
        title: 'Maintenance Technician',
        department: 'Maintenance',
        count: 8,
        requiredSkills: ['HSE-IND', 'HSE-PS', 'ELEC-B1', 'HR-LOTO', 'EQ-GRUE'],
        courseDurations: { 'HSE-IND': 4, 'HSE-PS': 8, 'ELEC-B1': 16, 'HR-LOTO': 4, 'EQ-GRUE': 24 }
    },
    {
        id: 'r5',
        title: 'Mobile Equipment Operator',
        department: 'Mining',
        count: 15,
        requiredSkills: ['HSE-IND', 'EQ-VL', 'EQ-HV', 'EQ-LOAD', 'DEF-DRIVE'],
        courseDurations: { 'HSE-IND': 4, 'EQ-VL': 4, 'EQ-HV': 8, 'EQ-LOAD': 16, 'DEF-DRIVE': 8 }
    },
];

// --- 2. SKILL CATALOG (with durations & costs) ---
const SKILL_CATALOG = [
    { id: 'HSE-IND', title: 'General Induction', category: 'HSE', duration: 4, cost: 50, internal: true },
    { id: 'HSE-PS', title: 'Premiers Secours', category: 'HSE', duration: 8, cost: 100, internal: true },
    { id: 'HSE-FEU', title: 'Lutte Incendie', category: 'HSE', duration: 4, cost: 80, internal: true },
    { id: 'HR-CSE', title: 'Espaces Confinés', category: 'HIGH_RISK', duration: 8, cost: 150, internal: false },
    { id: 'HR-LOTO', title: 'Lock Out Tag Out', category: 'HIGH_RISK', duration: 4, cost: 100, internal: true },
    { id: 'PROC-FAM', title: 'FAM Operations', category: 'PROCESS', duration: 16, cost: 200, internal: true },
    { id: 'PROC-THICK', title: 'Thickener Operations', category: 'PROCESS', duration: 8, cost: 150, internal: true },
    { id: 'PROC-DCS', title: 'DCS Control Systems', category: 'PROCESS', duration: 24, cost: 400, internal: false },
    { id: 'PROC-ALARM', title: 'Alarm Management', category: 'PROCESS', duration: 8, cost: 120, internal: true },
    { id: 'ELEC-B0', title: 'Habilitation B0', category: 'ELECTRICAL', duration: 4, cost: 80, internal: true },
    { id: 'ELEC-B1', title: 'Habilitation B1', category: 'ELECTRICAL', duration: 16, cost: 300, internal: false },
    { id: 'EQ-VL', title: 'Light Vehicle', category: 'EQUIPMENT', duration: 4, cost: 100, internal: true },
    { id: 'EQ-HV', title: 'Heavy Vehicle', category: 'EQUIPMENT', duration: 8, cost: 200, internal: false },
    { id: 'EQ-LOAD', title: 'Loader Operation', category: 'EQUIPMENT', duration: 16, cost: 350, internal: false },
    { id: 'EQ-CHAR', title: 'Chariot Élévateur', category: 'EQUIPMENT', duration: 8, cost: 150, internal: true },
    { id: 'EQ-GRUE', title: 'Grue Mobile', category: 'EQUIPMENT', duration: 24, cost: 500, internal: false },
    { id: 'DEF-DRIVE', title: 'Defensive Driving', category: 'EQUIPMENT', duration: 8, cost: 200, internal: true },
    { id: 'LEAD-SUP', title: 'Supervisory Leadership', category: 'LEADERSHIP', duration: 16, cost: 400, internal: false },
];

// --- 3. CURRENT COMPLIANCE (simulated) ---
const ROLE_COMPLIANCE = {
    'r1': { completed: 75, total: 100 },
    'r2': { completed: 60, total: 100 },
    'r3': { completed: 90, total: 100 },
    'r4': { completed: 45, total: 100 },
    'r5': { completed: 80, total: 100 },
};

// Assessor capacity
const ASSESSOR_CAPACITY = {
    internal: { count: 3, hoursPerMonth: 160 },
    external: { count: 2, hoursPerMonth: 80, costPerHour: 150 }
};

// Annual targets
const ANNUAL_TARGET = { complianceGoal: 100, deadline: 'December 2026' };

export default function StrategicPlanningPage() {
    // Simulation controls
    const [newHires, setNewHires] = useState(0);
    const [selectedRole, setSelectedRole] = useState<string | null>(null);

    // Calculate workforce metrics
    const workforceMetrics = useMemo(() => {
        const totalAgents = ROLE_PROFILES.reduce((sum, r) => sum + r.count, 0) + newHires;

        // Calculate total training hours needed
        let totalHoursNeeded = 0;
        let totalCost = 0;
        let internalHours = 0;
        let externalHours = 0;

        ROLE_PROFILES.forEach(role => {
            const agentCount = role.count + (selectedRole === role.id ? newHires : 0);
            const compliance = ROLE_COMPLIANCE[role.id as keyof typeof ROLE_COMPLIANCE];
            const gapPercent = (100 - compliance.completed) / 100;

            role.requiredSkills.forEach(skillId => {
                const skill = SKILL_CATALOG.find(s => s.id === skillId);
                if (skill) {
                    const hoursForRole = skill.duration * agentCount * gapPercent;
                    totalHoursNeeded += hoursForRole;
                    totalCost += (hoursForRole / skill.duration) * skill.cost;
                    if (skill.internal) {
                        internalHours += hoursForRole;
                    } else {
                        externalHours += hoursForRole;
                    }
                }
            });
        });

        // Calculate capacity
        const internalCapacity = ASSESSOR_CAPACITY.internal.count * ASSESSOR_CAPACITY.internal.hoursPerMonth * 12;
        const externalCapacity = ASSESSOR_CAPACITY.external.count * ASSESSOR_CAPACITY.external.hoursPerMonth * 12;
        const totalCapacity = internalCapacity + externalCapacity;

        // Budget impact from new hires
        const newHireCost = newHires * 2500; // Average onboarding cost

        return {
            totalAgents,
            totalHoursNeeded: Math.round(totalHoursNeeded),
            totalCapacity,
            internalCapacity,
            externalCapacity,
            internalHours: Math.round(internalHours),
            externalHours: Math.round(externalHours),
            totalCost: Math.round(totalCost + newHireCost),
            utilizationRate: Math.round((totalHoursNeeded / totalCapacity) * 100),
            newHireCost
        };
    }, [newHires, selectedRole]);

    // Overall compliance
    const overallCompliance = useMemo(() => {
        const total = ROLE_PROFILES.reduce((sum, r) => {
            const comp = ROLE_COMPLIANCE[r.id as keyof typeof ROLE_COMPLIANCE];
            return sum + (comp.completed * r.count);
        }, 0);
        const maxTotal = ROLE_PROFILES.reduce((sum, r) => sum + (100 * r.count), 0);
        return Math.round(total / maxTotal * 100);
    }, []);

    // Generate onboarding checklist
    const generateChecklist = (roleId: string) => {
        const role = ROLE_PROFILES.find(r => r.id === roleId);
        if (!role) return [];
        return role.requiredSkills.map(skillId => {
            const skill = SKILL_CATALOG.find(s => s.id === skillId);
            return {
                skillId,
                title: skill?.title || skillId,
                duration: skill?.duration || 0,
                category: skill?.category || 'OTHER',
                completed: false
            };
        });
    };

    // Flight path months
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const monthlyTarget = Math.ceil((100 - overallCompliance) / 12);

    return (
        <div className="min-h-screen bg-slate-900 font-sans text-white">
            {/* HEADER */}
            <header className="bg-slate-800 border-b border-slate-700 px-10 py-6 sticky top-0 z-30">
                <div className="flex justify-between items-center max-w-[1800px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-2xl shadow-lg">
                            <Plane className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black tracking-tight">Plan de Vol Stratégique</h1>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                                Cockpit de Décision • EPS {new Date().getFullYear()}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="/strategic-matrix" className="inline-flex items-center gap-2 px-5 py-3 bg-slate-700 text-slate-300 rounded-3xl font-black text-[10px] uppercase hover:bg-slate-600 transition">
                            <Target size={14} /> Matrice
                        </Link>
                    </div>
                </div>
            </header>

            <main className="p-10 max-w-[1800px] mx-auto space-y-8">

                {/* COCKPIT GAUGES */}
                <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Fuel Gauge - Compliance */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                                <Fuel className="text-emerald-400" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase">Jauge Fuel</p>
                                <p className="text-xs text-slate-400">Conformité Globale</p>
                            </div>
                        </div>
                        <p className="text-5xl font-black text-emerald-400">{overallCompliance}%</p>
                        <div className="mt-4 h-3 bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                                style={{ width: `${overallCompliance}%` }}
                            />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-2">Objectif: {ANNUAL_TARGET.complianceGoal}% • {ANNUAL_TARGET.deadline}</p>
                    </div>

                    {/* Altimeter - Budget */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" />
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-orange-500/20 rounded-2xl flex items-center justify-center">
                                <Gauge className="text-orange-400" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase">Altimètre</p>
                                <p className="text-xs text-slate-400">Budget Formation</p>
                            </div>
                        </div>
                        <p className="text-4xl font-black text-orange-400">${workforceMetrics.totalCost.toLocaleString()}</p>
                        <div className="flex gap-2 mt-3">
                            <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-black">
                                Interne: ${Math.round(workforceMetrics.totalCost * 0.4).toLocaleString()}
                            </span>
                            <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-lg text-[10px] font-black">
                                Externe: ${Math.round(workforceMetrics.totalCost * 0.6).toLocaleString()}
                            </span>
                        </div>
                    </div>

                    {/* Hours Need vs Capacity */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl" />
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                                <Clock className="text-blue-400" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase">Capacité</p>
                                <p className="text-xs text-slate-400">Heures Formation</p>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Besoin</span>
                                <span className="text-lg font-black text-white">{workforceMetrics.totalHoursNeeded}h</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-xs text-slate-400">Capacité</span>
                                <span className="text-lg font-black text-blue-400">{workforceMetrics.totalCapacity}h</span>
                            </div>
                        </div>
                        {workforceMetrics.utilizationRate > 100 && (
                            <div className="mt-3 px-3 py-2 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-2">
                                <AlertTriangle size={14} className="text-red-400" />
                                <span className="text-[10px] font-black text-red-400">SURCHARGE: {workforceMetrics.utilizationRate}%</span>
                            </div>
                        )}
                    </div>

                    {/* Workforce */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 border border-slate-700 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl" />
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-purple-500/20 rounded-2xl flex items-center justify-center">
                                <Users className="text-purple-400" size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase">Effectif</p>
                                <p className="text-xs text-slate-400">Agents & Rôles</p>
                            </div>
                        </div>
                        <p className="text-5xl font-black text-purple-400">{workforceMetrics.totalAgents}</p>
                        <p className="text-xs text-slate-400 mt-2">{ROLE_PROFILES.length} profils de poste</p>
                    </div>
                </section>

                {/* DECISION TELESCOPE - Simulation */}
                <section className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-3xl p-8 border border-indigo-500/30">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-14 h-14 bg-indigo-500/20 rounded-2xl flex items-center justify-center">
                            <Eye className="text-indigo-400" size={28} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black">Télescope de Décision</h2>
                            <p className="text-sm text-slate-400">Simulateur d'Impact RH</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Simulation Controls */}
                        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700">
                            <p className="text-[10px] font-black text-slate-500 uppercase mb-4">Levier de Simulation</p>
                            <p className="text-sm text-slate-300 mb-4">Si je recrute des opérateurs supplémentaires...</p>

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => setNewHires(Math.max(0, newHires - 1))}
                                    className="w-12 h-12 bg-slate-700 hover:bg-slate-600 rounded-2xl flex items-center justify-center transition"
                                >
                                    <Minus size={20} />
                                </button>
                                <div className="flex-1 text-center">
                                    <p className="text-4xl font-black text-indigo-400">+{newHires}</p>
                                    <p className="text-[10px] text-slate-500 uppercase">Nouveaux Agents</p>
                                </div>
                                <button
                                    onClick={() => setNewHires(newHires + 1)}
                                    className="w-12 h-12 bg-indigo-600 hover:bg-indigo-500 rounded-2xl flex items-center justify-center transition"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>

                            <select
                                value={selectedRole || ''}
                                onChange={(e) => setSelectedRole(e.target.value || null)}
                                className="w-full mt-4 bg-slate-700 border border-slate-600 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                            >
                                <option value="">Sélectionner un rôle...</option>
                                {ROLE_PROFILES.map(r => (
                                    <option key={r.id} value={r.id}>{r.title}</option>
                                ))}
                            </select>
                        </div>

                        {/* Impact Preview */}
                        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 col-span-2">
                            <p className="text-[10px] font-black text-slate-500 uppercase mb-4">Impact Projeté</p>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                                    <DollarSign className="mx-auto text-orange-400 mb-2" size={24} />
                                    <p className="text-2xl font-black text-orange-400">
                                        +${workforceMetrics.newHireCost.toLocaleString()}
                                    </p>
                                    <p className="text-[10px] text-slate-500 uppercase">Coût Onboarding</p>
                                </div>
                                <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                                    <Clock className="mx-auto text-blue-400 mb-2" size={24} />
                                    <p className="text-2xl font-black text-blue-400">
                                        +{newHires * 44}h
                                    </p>
                                    <p className="text-[10px] text-slate-500 uppercase">Heures Formation</p>
                                </div>
                                <div className="bg-slate-900/50 rounded-xl p-4 text-center">
                                    <Calendar className="mx-auto text-emerald-400 mb-2" size={24} />
                                    <p className="text-2xl font-black text-emerald-400">
                                        {Math.ceil((newHires * 44) / 160)} mois
                                    </p>
                                    <p className="text-[10px] text-slate-500 uppercase">Délai Onboarding</p>
                                </div>
                            </div>

                            {newHires > 0 && (
                                <div className="mt-4 p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-xl">
                                    <p className="text-sm text-indigo-300">
                                        <strong>Recommandation:</strong> {newHires > 5
                                            ? "Considérez un formateur externe temporaire pour absorber la charge."
                                            : "La capacité interne suffit pour onboarder ces agents."}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* ROLE PROFILES & ONBOARDING */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Role Matrix */}
                    <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700">
                        <h3 className="text-lg font-black mb-4 flex items-center gap-2">
                            <Shield className="text-emerald-400" size={20} /> Profils de Poste (Metier Matrix)
                        </h3>
                        <div className="space-y-3">
                            {ROLE_PROFILES.map(role => {
                                const compliance = ROLE_COMPLIANCE[role.id as keyof typeof ROLE_COMPLIANCE];
                                return (
                                    <div
                                        key={role.id}
                                        onClick={() => setSelectedRole(role.id)}
                                        className={`p-4 rounded-2xl border cursor-pointer transition ${selectedRole === role.id
                                            ? 'bg-indigo-500/20 border-indigo-500'
                                            : 'bg-slate-900/50 border-slate-700 hover:border-slate-600'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-2">
                                            <div>
                                                <p className="font-black text-white">{role.title}</p>
                                                <p className="text-[10px] text-slate-500">{role.department} • {role.count} agents</p>
                                            </div>
                                            <div className="text-right">
                                                <p className={`text-xl font-black ${compliance.completed >= 80 ? 'text-emerald-400' : compliance.completed >= 50 ? 'text-orange-400' : 'text-red-400'}`}>
                                                    {compliance.completed}%
                                                </p>
                                            </div>
                                        </div>
                                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${compliance.completed >= 80 ? 'bg-emerald-500' : compliance.completed >= 50 ? 'bg-orange-500' : 'bg-red-500'}`}
                                                style={{ width: `${compliance.completed}%` }}
                                            />
                                        </div>
                                        <div className="flex gap-1.5 mt-3 flex-wrap">
                                            {role.requiredSkills.slice(0, 4).map(skillId => (
                                                <span key={skillId} className="px-2 py-1 bg-slate-700 rounded-lg text-[10px] font-bold text-slate-400">
                                                    {skillId}
                                                </span>
                                            ))}
                                            {role.requiredSkills.length > 4 && (
                                                <span className="px-2 py-1 bg-slate-700 rounded-lg text-[10px] font-bold text-slate-500">
                                                    +{role.requiredSkills.length - 4}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Onboarding Checklist */}
                    <div className="bg-slate-800 rounded-3xl p-6 border border-slate-700">
                        <h3 className="text-lg font-black mb-4 flex items-center gap-2">
                            <Zap className="text-yellow-400" size={20} /> Check-list de Décollage
                        </h3>
                        {selectedRole ? (
                            <div className="space-y-3">
                                <p className="text-sm text-slate-400 mb-4">
                                    Formations requises pour un nouveau <strong className="text-white">{ROLE_PROFILES.find(r => r.id === selectedRole)?.title}</strong>
                                </p>
                                {generateChecklist(selectedRole).map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl border border-slate-700">
                                        <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 font-black text-sm">
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-white text-sm">{item.title}</p>
                                            <p className="text-[10px] text-slate-500">{item.category} • {item.duration}h</p>
                                        </div>
                                        <div className="w-6 h-6 border-2 border-slate-600 rounded-lg" />
                                    </div>
                                ))}
                                <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                                    <p className="text-sm text-emerald-300">
                                        Total: <strong>{generateChecklist(selectedRole).reduce((sum, i) => sum + i.duration, 0)}h</strong> de formation
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-12 text-slate-500">
                                <Plane size={48} className="mx-auto mb-4 opacity-30" />
                                <p className="text-sm">Sélectionnez un profil de poste pour voir la check-list</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* FLIGHT PATH - Annual Calendar */}
                <section className="bg-slate-800 rounded-3xl p-6 border border-slate-700">
                    <h3 className="text-lg font-black mb-6 flex items-center gap-2">
                        <Calendar className="text-blue-400" size={20} /> Plan de Vol Annuel 2026
                    </h3>
                    <div className="grid grid-cols-12 gap-2">
                        {months.map((month, idx) => {
                            const targetForMonth = Math.min(overallCompliance + (monthlyTarget * (idx + 1)), 100);
                            const isCompleted = idx < 6; // First 6 months "done" for demo
                            return (
                                <div
                                    key={month}
                                    className={`p-3 rounded-xl text-center border transition ${isCompleted
                                        ? 'bg-emerald-500/20 border-emerald-500/50'
                                        : 'bg-slate-900/50 border-slate-700 hover:border-slate-600'
                                        }`}
                                >
                                    <p className="text-[10px] font-black text-slate-400 uppercase">{month}</p>
                                    <p className={`text-lg font-black mt-1 ${isCompleted ? 'text-emerald-400' : 'text-slate-300'}`}>
                                        {targetForMonth}%
                                    </p>
                                    {isCompleted && <CheckCircle2 size={14} className="mx-auto mt-1 text-emerald-400" />}
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-4 flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-emerald-500 rounded" />
                            <span className="text-xs text-slate-400">Complété</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-slate-700 rounded" />
                            <span className="text-xs text-slate-400">Planifié</span>
                        </div>
                        <div className="flex-1" />
                        <span className="text-xs text-slate-500">Progression cible: +{monthlyTarget}% / mois</span>
                    </div>
                </section>

            </main>
        </div>
    );
}
