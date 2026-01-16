"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    PieChart, Users, Award, TrendingUp, AlertTriangle, CheckCircle2,
    Star, Target, Filter, Download, Search, ChevronDown, Loader2,
    Zap, GraduationCap, Shield, Wrench, Truck, HardHat,
    BarChart3, Clock, Calendar, LayoutGrid, XCircle, Building2
} from 'lucide-react';

// --- EPSYLON SEED DATA ---
import { EMPLOYEES as EPSYLON_EMPLOYEES, DEPARTMENTS as EPSYLON_DEPTS } from '@/lib/seed';

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

interface Skill {
    id: string;
    name: string;
    category: 'TECHNIQUE' | 'HSE' | 'CONDUITE' | 'SOFT_SKILLS';
    description: string;
}

interface EmployeeSkill {
    skillId: string;
    level: 0 | 1 | 2 | 3 | 4; // 0=None, 1=Débutant, 2=Intermédiaire, 3=Avancé, 4=Expert
    certified: boolean;
    certExpiry?: string;
    lastAssessed?: string;
}

interface Employee {
    id: string;
    name: string;
    role: string;
    department: string;
    hireDate: string;
    skills: EmployeeSkill[];
    overallScore?: number;
}

interface StrategicObjective {
    id: string;
    name: string;
    category: 'HSE' | 'PRODUCTION' | 'TRAINING' | 'COMPLIANCE';
    progress: number;
    target: number;
    status: 'ON_TRACK' | 'AT_RISK' | 'BEHIND' | 'COMPLETED';
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

// ═══════════════════════════════════════════════════════════════════════
// MOCK DATA
// ═══════════════════════════════════════════════════════════════════════

const SKILLS: Skill[] = [
    { id: 's1', name: 'Conduite Engins Lourds', category: 'CONDUITE', description: 'Opération de bulldozers, pelles, camions' },
    { id: 's2', name: 'Conduite Chariot', category: 'CONDUITE', description: 'Manipulation de chariots élévateurs' },
    { id: 's3', name: 'Sécurité HSE', category: 'HSE', description: 'Procédures et protocoles HSE' },
    { id: 's4', name: 'Premiers Secours', category: 'HSE', description: 'Soins d\'urgence et réanimation' },
    { id: 's5', name: 'Lutte Incendie', category: 'HSE', description: 'Utilisation extincteurs et évacuation' },
    { id: 's6', name: 'Maintenance Préventive', category: 'TECHNIQUE', description: 'Entretien régulier des équipements' },
    { id: 's7', name: 'Soudure', category: 'TECHNIQUE', description: 'Soudure MIG/TIG/Arc' },
    { id: 's8', name: 'Électricité Industrielle', category: 'TECHNIQUE', description: 'Installation et maintenance électrique' },
    { id: 's9', name: 'Hydraulique', category: 'TECHNIQUE', description: 'Systèmes hydrauliques' },
    { id: 's10', name: 'Leadership', category: 'SOFT_SKILLS', description: 'Gestion d\'équipe et encadrement' },
];

const EMPLOYEES: Employee[] = [
    {
        id: 'e1', name: 'Jean-Pierre Kabongo', role: 'Chef d\'équipe', department: 'Production', hireDate: '2019-03-15', overallScore: 92, skills: [
            { skillId: 's1', level: 4, certified: true, certExpiry: '2027-06-01' },
            { skillId: 's2', level: 3, certified: true, certExpiry: '2026-12-01' },
            { skillId: 's3', level: 4, certified: true, certExpiry: '2027-03-01' },
            { skillId: 's4', level: 3, certified: true, certExpiry: '2026-09-01' },
            { skillId: 's5', level: 3, certified: true, certExpiry: '2027-01-01' },
            { skillId: 's6', level: 2, certified: false },
            { skillId: 's7', level: 1, certified: false },
            { skillId: 's8', level: 1, certified: false },
            { skillId: 's9', level: 2, certified: false },
            { skillId: 's10', level: 4, certified: false },
        ]
    },
    {
        id: 'e2', name: 'Marie Lukusa', role: 'Opératrice', department: 'Production', hireDate: '2021-07-20', overallScore: 78, skills: [
            { skillId: 's1', level: 3, certified: true, certExpiry: '2026-08-01' },
            { skillId: 's2', level: 2, certified: true, certExpiry: '2026-06-01' },
            { skillId: 's3', level: 3, certified: true, certExpiry: '2027-02-01' },
            { skillId: 's4', level: 2, certified: true, certExpiry: '2026-11-01' },
            { skillId: 's5', level: 2, certified: true, certExpiry: '2027-04-01' },
            { skillId: 's6', level: 1, certified: false },
            { skillId: 's7', level: 0, certified: false },
            { skillId: 's8', level: 0, certified: false },
            { skillId: 's9', level: 1, certified: false },
            { skillId: 's10', level: 2, certified: false },
        ]
    },
    {
        id: 'e3', name: 'Patrick Mutombo', role: 'Technicien Senior', department: 'Maintenance', hireDate: '2018-01-10', overallScore: 85, skills: [
            { skillId: 's1', level: 1, certified: false },
            { skillId: 's2', level: 1, certified: false },
            { skillId: 's3', level: 3, certified: true, certExpiry: '2027-05-01' },
            { skillId: 's4', level: 2, certified: true, certExpiry: '2026-10-01' },
            { skillId: 's5', level: 2, certified: true, certExpiry: '2027-02-01' },
            { skillId: 's6', level: 4, certified: true, certExpiry: '2027-07-01' },
            { skillId: 's7', level: 4, certified: true, certExpiry: '2027-03-01' },
            { skillId: 's8', level: 3, certified: true, certExpiry: '2026-12-01' },
            { skillId: 's9', level: 4, certified: true, certExpiry: '2027-08-01' },
            { skillId: 's10', level: 3, certified: false },
        ]
    },
    {
        id: 'e4', name: 'Sophie Tshilombo', role: 'Superviseur HSE', department: 'HSE', hireDate: '2020-04-05', overallScore: 95, skills: [
            { skillId: 's1', level: 2, certified: true, certExpiry: '2026-09-01' },
            { skillId: 's2', level: 1, certified: false },
            { skillId: 's3', level: 4, certified: true, certExpiry: '2027-06-01' },
            { skillId: 's4', level: 4, certified: true, certExpiry: '2027-04-01' },
            { skillId: 's5', level: 4, certified: true, certExpiry: '2027-05-01' },
            { skillId: 's6', level: 2, certified: false },
            { skillId: 's7', level: 0, certified: false },
            { skillId: 's8', level: 1, certified: false },
            { skillId: 's9', level: 1, certified: false },
            { skillId: 's10', level: 4, certified: false },
        ]
    },
    {
        id: 'e5', name: 'David Kasongo', role: 'Électricien', department: 'Maintenance', hireDate: '2022-02-14', overallScore: 88, skills: [
            { skillId: 's1', level: 0, certified: false },
            { skillId: 's2', level: 1, certified: false },
            { skillId: 's3', level: 2, certified: true, certExpiry: '2026-07-01' },
            { skillId: 's4', level: 2, certified: true, certExpiry: '2026-08-01' },
            { skillId: 's5', level: 2, certified: true, certExpiry: '2026-11-01' },
            { skillId: 's6', level: 3, certified: true, certExpiry: '2027-01-01' },
            { skillId: 's7', level: 2, certified: false },
            { skillId: 's8', level: 4, certified: true, certExpiry: '2027-09-01' },
            { skillId: 's9', level: 2, certified: false },
            { skillId: 's10', level: 2, certified: false },
        ]
    },
    {
        id: 'e6', name: 'François Mbuyi', role: 'Conducteur', department: 'Logistique', hireDate: '2020-11-01', overallScore: 82, skills: [
            { skillId: 's1', level: 4, certified: true, certExpiry: '2027-02-01' },
            { skillId: 's2', level: 4, certified: true, certExpiry: '2027-01-01' },
            { skillId: 's3', level: 3, certified: true, certExpiry: '2027-03-01' },
            { skillId: 's4', level: 2, certified: true, certExpiry: '2026-10-01' },
            { skillId: 's5', level: 2, certified: true, certExpiry: '2027-04-01' },
            { skillId: 's6', level: 2, certified: false },
            { skillId: 's7', level: 0, certified: false },
            { skillId: 's8', level: 0, certified: false },
            { skillId: 's9', level: 1, certified: false },
            { skillId: 's10', level: 2, certified: false },
        ]
    },
];

const OBJECTIVES: StrategicObjective[] = [
    { id: '1', name: 'Zéro Accident Grave', category: 'HSE', progress: 85, target: 100, status: 'ON_TRACK', priority: 'HIGH' },
    { id: '2', name: 'Formation HSE 100%', category: 'TRAINING', progress: 72, target: 100, status: 'AT_RISK', priority: 'HIGH' },
    { id: '3', name: 'Conformité Équipements', category: 'COMPLIANCE', progress: 91, target: 95, status: 'ON_TRACK', priority: 'MEDIUM' },
    { id: '4', name: 'Productivité +15%', category: 'PRODUCTION', progress: 68, target: 100, status: 'BEHIND', priority: 'MEDIUM' },
    { id: '5', name: 'Certifications Opérateurs', category: 'TRAINING', progress: 100, target: 100, status: 'COMPLETED', priority: 'LOW' },
    { id: '6', name: 'Audits Environnement', category: 'COMPLIANCE', progress: 78, target: 90, status: 'AT_RISK', priority: 'HIGH' },
];

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

const LEVEL_CONFIG = {
    0: { label: 'Aucun', color: 'bg-slate-800', text: 'text-slate-500', value: 0 },
    1: { label: 'Débutant', color: 'bg-red-500/30', text: 'text-red-400', value: 25 },
    2: { label: 'Intermédiaire', color: 'bg-amber-500/30', text: 'text-amber-400', value: 50 },
    3: { label: 'Avancé', color: 'bg-emerald-500/30', text: 'text-emerald-400', value: 75 },
    4: { label: 'Expert', color: 'bg-indigo-500/30', text: 'text-indigo-400', value: 100 },
};

const CATEGORY_CONFIG = {
    'TECHNIQUE': { icon: Wrench, color: 'text-blue-400', bg: 'bg-blue-500/20' },
    'HSE': { icon: Shield, color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
    'CONDUITE': { icon: Truck, color: 'text-amber-400', bg: 'bg-amber-500/20' },
    'SOFT_SKILLS': { icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/20' },
};

const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; bg: string; icon: any; label: string }> = {
        'ON_TRACK': { color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: CheckCircle2, label: 'En Bonne Voie' },
        'AT_RISK': { color: 'text-amber-400', bg: 'bg-amber-500/20', icon: AlertTriangle, label: 'À Risque' },
        'BEHIND': { color: 'text-red-400', bg: 'bg-red-500/20', icon: XCircle, label: 'En Retard' },
        'COMPLETED': { color: 'text-blue-400', bg: 'bg-blue-500/20', icon: Award, label: 'Complété' },
    };
    return configs[status] || configs['AT_RISK'];
};

const getCategoryConfigObj = (category: string) => {
    const configs: Record<string, { color: string; bg: string; icon: any }> = {
        'HSE': { color: 'text-emerald-400', bg: 'bg-emerald-500/20', icon: Shield },
        'PRODUCTION': { color: 'text-blue-400', bg: 'bg-blue-500/20', icon: Target },
        'TRAINING': { color: 'text-purple-400', bg: 'bg-purple-500/20', icon: GraduationCap },
        'COMPLIANCE': { color: 'text-amber-400', bg: 'bg-amber-500/20', icon: CheckCircle2 },
    };
    return configs[category] || configs['HSE'];
};

// ═══════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════

function SkillBadge({ level, certified }: { level: 0 | 1 | 2 | 3 | 4; certified: boolean }) {
    const config = LEVEL_CONFIG[level];
    return (
        <div className={`relative w-12 h-12 rounded-xl ${config.color} flex items-center justify-center transition-all hover:scale-110 cursor-pointer group`}>
            <span className={`text-sm font-black ${config.text}`}>{config.value}%</span>
            {certified && (
                <Award size={10} className="absolute -top-1 -right-1 text-amber-400" />
            )}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-xs whitespace-nowrap z-10">
                {config.label} {certified && '(Certifié)'}
            </div>
        </div>
    );
}

function ObjectiveCard({ objective }: { objective: StrategicObjective }) {
    const statusConfig = getStatusConfig(objective.status);
    const categoryConfig = getCategoryConfigObj(objective.category);
    const StatusIcon = statusConfig.icon;
    const CategoryIcon = categoryConfig.icon;

    return (
        <div className={`p-4 rounded-2xl border ${statusConfig.bg} border-slate-700/50 hover:border-slate-600 transition-all duration-300`}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl ${categoryConfig.bg}`}>
                        <CategoryIcon size={16} className={categoryConfig.color} />
                    </div>
                    <div>
                        <div className="font-bold text-sm">{objective.name}</div>
                        <div className="text-xs text-slate-500">{objective.category}</div>
                    </div>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${statusConfig.bg}`}>
                    <StatusIcon size={12} className={statusConfig.color} />
                    <span className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</span>
                </div>
            </div>
            <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                    className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${objective.status === 'COMPLETED' ? 'bg-blue-500' :
                        objective.status === 'ON_TRACK' ? 'bg-emerald-500' :
                            objective.status === 'AT_RISK' ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                    style={{ width: `${objective.progress}%` }}
                />
            </div>
            <div className="flex justify-between items-center mt-2 text-xs">
                <span className="text-slate-500">Progression</span>
                <span className="font-bold">{objective.progress}% / {objective.target}%</span>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function SkillsPlanningPage() {
    const [loading, setLoading] = useState(true);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [skills, setSkills] = useState<Skill[]>([]);
    const [objectives, setObjectives] = useState<StrategicObjective[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [activeTab, setActiveTab] = useState<'matrix' | 'objectives' | 'gap'>('matrix');

    useEffect(() => {
        const loadData = async () => {
            await new Promise(resolve => setTimeout(resolve, 600));
            setEmployees(EMPLOYEES);
            setSkills(SKILLS);
            setObjectives(OBJECTIVES);
            setLoading(false);
        };
        loadData();
    }, []);

    // Get unique departments
    const departments = useMemo(() =>
        ['all', ...new Set(employees.map(e => e.department))], [employees]);

    // Get unique categories
    const categories = useMemo(() =>
        ['all', ...new Set(skills.map(s => s.category))], [skills]);

    // Filter employees
    const filteredEmployees = useMemo(() => {
        return employees.filter(emp => {
            const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                emp.role.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesDept = selectedDepartment === 'all' || emp.department === selectedDepartment;
            return matchesSearch && matchesDept;
        });
    }, [employees, searchTerm, selectedDepartment]);

    // Filter skills by category
    const filteredSkills = useMemo(() => {
        return selectedCategory === 'all'
            ? skills
            : skills.filter(s => s.category === selectedCategory);
    }, [skills, selectedCategory]);

    // Calculate stats
    const stats = useMemo(() => {
        const totalCertifications = employees.reduce(
            (sum, emp) => sum + emp.skills.filter(s => s.certified).length, 0
        );
        const avgLevel = employees.length > 0
            ? employees.reduce((sum, emp) => {
                const empAvg = emp.skills.reduce((s, sk) => s + sk.level, 0) / emp.skills.length;
                return sum + empAvg;
            }, 0) / employees.length
            : 0;
        const expiringCerts = employees.reduce((sum, emp) => {
            return sum + emp.skills.filter(s => {
                if (!s.certExpiry) return false;
                const expiry = new Date(s.certExpiry);
                const now = new Date();
                const threeMonths = new Date();
                threeMonths.setMonth(now.getMonth() + 3);
                return expiry <= threeMonths;
            }).length;
        }, 0);
        const avgScore = employees.length > 0
            ? Math.round(employees.reduce((sum, e) => sum + (e.overallScore || 0), 0) / employees.length)
            : 0;
        const objectivesOnTrack = objectives.filter(o => o.status === 'ON_TRACK' || o.status === 'COMPLETED').length;

        return { totalCertifications, avgLevel: (avgLevel / 4 * 100).toFixed(0), expiringCerts, avgScore, objectivesOnTrack };
    }, [employees, objectives]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-purple-400 mx-auto mb-4" />
                    <p className="text-slate-400">Chargement de la matrice des compétences...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-8 font-sans text-slate-50">
            {/* HEADER */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-500/20 rounded-2xl">
                            <PieChart className="text-purple-400" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black">Skills Matrix & Planning</h1>
                            <p className="text-slate-500">Cartographie des compétences et planification stratégique</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition">
                            <Download size={16} />
                            Exporter PDF
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-xl text-sm">
                    <Zap className="text-purple-400" size={16} />
                    <span className="text-purple-300">Gestion des Compétences & Planification Stratégique</span>
                    <span className="ml-auto text-slate-500">{employees.length} employés • {skills.length} compétences • {objectives.length} objectifs</span>
                </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-5 gap-4 mb-8">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-blue-500/50 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-500/20 rounded-xl">
                            <Users className="text-blue-400" size={20} />
                        </div>
                        <span className="text-sm text-slate-400">Effectif</span>
                    </div>
                    <div className="text-3xl font-black text-blue-400">{employees.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Employés évalués</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/50 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-amber-500/20 rounded-xl">
                            <Award className="text-amber-400" size={20} />
                        </div>
                        <span className="text-sm text-slate-400">Certifications</span>
                    </div>
                    <div className="text-3xl font-black text-amber-400">{stats.totalCertifications}</div>
                    <div className="text-xs text-slate-500 mt-1">Actives et valides</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/50 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-emerald-500/20 rounded-xl">
                            <TrendingUp className="text-emerald-400" size={20} />
                        </div>
                        <span className="text-sm text-slate-400">Score Moyen</span>
                    </div>
                    <div className="text-3xl font-black text-emerald-400">{stats.avgScore}%</div>
                    <div className="text-xs text-slate-500 mt-1">Performance globale</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-purple-500/50 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-purple-500/20 rounded-xl">
                            <Target className="text-purple-400" size={20} />
                        </div>
                        <span className="text-sm text-slate-400">Objectifs Atteints</span>
                    </div>
                    <div className="text-3xl font-black text-purple-400">{stats.objectivesOnTrack}/{objectives.length}</div>
                    <div className="text-xs text-slate-500 mt-1">Sur la bonne voie</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-red-500/50 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-red-500/20 rounded-xl">
                            <AlertTriangle className="text-red-400" size={20} />
                        </div>
                        <span className="text-sm text-slate-400">Expirations</span>
                    </div>
                    <div className="text-3xl font-black text-red-400">{stats.expiringCerts}</div>
                    <div className="text-xs text-slate-500 mt-1">Dans 3 prochains mois</div>
                </div>
            </div>

            {/* TABS & FILTERS */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button
                        onClick={() => setActiveTab('matrix')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'matrix' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <LayoutGrid size={16} />
                        Matrice
                    </button>
                    <button
                        onClick={() => setActiveTab('objectives')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'objectives' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Target size={16} />
                        Objectifs
                    </button>
                    <button
                        onClick={() => setActiveTab('gap')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2 ${activeTab === 'gap' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        <BarChart3 size={16} />
                        Gap Analysis
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Rechercher employé..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:border-purple-500 focus:outline-none w-56"
                        />
                    </div>
                    <select
                        value={selectedDepartment}
                        onChange={(e) => setSelectedDepartment(e.target.value)}
                        className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:border-purple-500 focus:outline-none"
                        aria-label="Filtrer par département"
                    >
                        {departments.map(dept => (
                            <option key={dept} value={dept}>
                                {dept === 'all' ? 'Tous départements' : dept}
                            </option>
                        ))}
                    </select>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm focus:border-purple-500 focus:outline-none"
                        aria-label="Filtrer par catégorie"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>
                                {cat === 'all' ? 'Toutes catégories' : cat}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* TAB CONTENT */}
            {activeTab === 'matrix' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 overflow-x-auto">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-black flex items-center gap-2">
                            <LayoutGrid className="text-purple-400" size={24} />
                            Matrice des Compétences
                        </h2>
                        {/* Legend */}
                        <div className="flex items-center gap-2 text-xs">
                            <span className="text-slate-500">Niveaux:</span>
                            {[1, 2, 3, 4].map(level => {
                                const config = LEVEL_CONFIG[level as 0 | 1 | 2 | 3 | 4];
                                return (
                                    <div key={level} className={`px-2 py-1 rounded-lg ${config.color}`}>
                                        <span className={config.text}>{config.label}</span>
                                    </div>
                                );
                            })}
                            <div className="flex items-center gap-1 ml-2">
                                <Award size={12} className="text-amber-400" />
                                <span className="text-slate-400">= Certifié</span>
                            </div>
                        </div>
                    </div>

                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-800">
                                <th className="text-left p-3 text-slate-400 font-bold sticky left-0 bg-slate-900 z-10">Employé</th>
                                <th className="text-left p-3 text-slate-400 font-bold">Dépt.</th>
                                <th className="text-center p-3 text-slate-400 font-bold">Score</th>
                                {filteredSkills.map(skill => {
                                    const catConfig = CATEGORY_CONFIG[skill.category];
                                    const Icon = catConfig.icon;
                                    return (
                                        <th key={skill.id} className="p-2 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className={`p-1.5 rounded-lg ${catConfig.bg}`}>
                                                    <Icon size={14} className={catConfig.color} />
                                                </div>
                                                <span className="text-xs text-slate-400 font-medium max-w-[80px] leading-tight">
                                                    {skill.name}
                                                </span>
                                            </div>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEmployees.map(emp => (
                                <tr key={emp.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition">
                                    <td className="p-3 sticky left-0 bg-slate-900 z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-sm">
                                                {emp.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <div className="font-bold text-sm">{emp.name}</div>
                                                <div className="text-xs text-slate-500">{emp.role}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-3">
                                        <span className="px-3 py-1 bg-slate-800 rounded-lg text-xs font-medium">
                                            {emp.department}
                                        </span>
                                    </td>
                                    <td className="p-3 text-center">
                                        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl font-black text-sm ${(emp.overallScore || 0) >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                                            (emp.overallScore || 0) >= 75 ? 'bg-blue-500/20 text-blue-400' :
                                                (emp.overallScore || 0) >= 60 ? 'bg-amber-500/20 text-amber-400' :
                                                    'bg-red-500/20 text-red-400'
                                            }`}>
                                            {emp.overallScore || 0}%
                                        </div>
                                    </td>
                                    {filteredSkills.map(skill => {
                                        const empSkill = emp.skills.find(s => s.skillId === skill.id);
                                        if (!empSkill) return <td key={skill.id} className="p-2 text-center">-</td>;
                                        return (
                                            <td key={skill.id} className="p-2 text-center">
                                                <div className="flex justify-center">
                                                    <SkillBadge level={empSkill.level} certified={empSkill.certified} />
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredEmployees.length === 0 && (
                        <div className="text-center py-12 text-slate-500">
                            <Users size={48} className="mx-auto mb-4 opacity-30" />
                            <p>Aucun employé trouvé avec ces critères</p>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'objectives' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                        <Target className="text-purple-400" size={24} />
                        Objectifs Stratégiques 2026
                    </h2>

                    <div className="grid grid-cols-3 gap-4 mb-8">
                        {objectives.map(objective => (
                            <ObjectiveCard key={objective.id} objective={objective} />
                        ))}
                    </div>

                    {/* Summary Section */}
                    <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
                        <h3 className="font-bold mb-4 flex items-center gap-2">
                            <BarChart3 className="text-purple-400" size={20} />
                            Résumé des Objectifs par Statut
                        </h3>
                        <div className="grid grid-cols-4 gap-4">
                            {['ON_TRACK', 'AT_RISK', 'BEHIND', 'COMPLETED'].map(status => {
                                const config = getStatusConfig(status);
                                const count = objectives.filter(o => o.status === status).length;
                                const Icon = config.icon;
                                return (
                                    <div key={status} className={`p-4 rounded-xl ${config.bg} border border-slate-700/50`}>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Icon size={16} className={config.color} />
                                            <span className={`text-sm font-bold ${config.color}`}>{config.label}</span>
                                        </div>
                                        <div className="text-2xl font-black">{count}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'gap' && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                    <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                        <BarChart3 className="text-purple-400" size={24} />
                        Analyse des Lacunes par Compétence
                    </h2>
                    <div className="grid grid-cols-5 gap-4">
                        {skills.map(skill => {
                            const avgLevel = employees.reduce((sum, emp) => {
                                const empSkill = emp.skills.find(s => s.skillId === skill.id);
                                return sum + (empSkill?.level || 0);
                            }, 0) / employees.length;
                            const percentage = (avgLevel / 4) * 100;
                            const catConfig = CATEGORY_CONFIG[skill.category];
                            const Icon = catConfig.icon;
                            const certifiedCount = employees.filter(emp =>
                                emp.skills.find(s => s.skillId === skill.id && s.certified)
                            ).length;

                            return (
                                <div key={skill.id} className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50 hover:border-purple-500/50 transition">
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className={`p-2 rounded-lg ${catConfig.bg}`}>
                                            <Icon size={14} className={catConfig.color} />
                                        </div>
                                        <span className="text-xs font-bold flex-1">{skill.name}</span>
                                    </div>
                                    <div className="relative h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
                                        <div
                                            className={`absolute left-0 top-0 h-full rounded-full transition-all ${percentage >= 75 ? 'bg-emerald-500' :
                                                percentage >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                                }`}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-xs mb-2">
                                        <span className="text-slate-500">Niveau moyen</span>
                                        <span className={`font-bold ${percentage >= 75 ? 'text-emerald-400' : percentage >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                                            {percentage.toFixed(0)}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-500">Certifiés</span>
                                        <span className="text-amber-400 font-bold flex items-center gap-1">
                                            <Award size={10} />
                                            {certifiedCount}/{employees.length}
                                        </span>
                                    </div>
                                    {percentage < 50 && (
                                        <div className="mt-3 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-lg">
                                            <span className="text-xs text-red-400 font-medium">⚠️ Lacune détectée</span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Training Needs Summary */}
                    <div className="mt-8 p-6 bg-gradient-to-r from-purple-900/30 to-indigo-900/30 rounded-2xl border border-purple-500/30">
                        <h3 className="font-bold mb-4 flex items-center gap-2 text-purple-300">
                            <GraduationCap size={20} />
                            Recommandations de Formation
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            {skills.filter(s => {
                                const avg = employees.reduce((sum, emp) => {
                                    const empSkill = emp.skills.find(es => es.skillId === s.id);
                                    return sum + (empSkill?.level || 0);
                                }, 0) / employees.length;
                                return (avg / 4) * 100 < 50;
                            }).map(skill => (
                                <div key={skill.id} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                                    <AlertTriangle size={16} className="text-amber-400" />
                                    <div>
                                        <span className="font-bold text-sm">{skill.name}</span>
                                        <p className="text-xs text-slate-500">{skill.description}</p>
                                    </div>
                                </div>
                            ))}
                            {skills.filter(s => {
                                const avg = employees.reduce((sum, emp) => {
                                    const empSkill = emp.skills.find(es => es.skillId === s.id);
                                    return sum + (empSkill?.level || 0);
                                }, 0) / employees.length;
                                return (avg / 4) * 100 < 50;
                            }).length === 0 && (
                                    <div className="col-span-2 text-center py-4 text-emerald-400">
                                        <CheckCircle2 size={24} className="mx-auto mb-2" />
                                        <p className="font-medium">Toutes les compétences sont au niveau requis !</p>
                                    </div>
                                )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
