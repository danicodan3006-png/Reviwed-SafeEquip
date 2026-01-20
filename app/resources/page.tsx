"use client";

import React, { useState, useMemo, useEffect, useRef, useTransition } from 'react';
import {
    Database, Building2, Users, BookOpen, GraduationCap, Settings2, Plane,
    Plus, Search, Edit, Trash2, CheckCircle, X, Shield, Sun, Moon,
    Briefcase, Clock, DollarSign, TrendingUp, AlertCircle, ChevronDown,
    ChevronRight, Grip, Activity, Link2, RefreshCw, Zap, PieChart, Save, Loader2,
    UserCheck, Award, Target, Archive, GitBranch, Mail, List, LayoutGrid, Power
} from 'lucide-react';
import { getCompanies, getAgents, getTrainers, getTrainingModules, getHRStats, createAgent, deleteAgent, updateAgent, createCompany, updateCompany, deleteCompany } from '@/lib/actions/hr';
import {
    getJobRoles, getAgentsWithHierarchy, getPolicyRules, getArchiveStats,
    getTrainersWithQualifications, getTrainingModulesExtended, getDepartments,
    createJobRole, updateJobRole, deleteJobRole,
    createDepartment, updateDepartment, deleteDepartment,
    updateTrainingModule, deleteTrainingModule,
    updateTrainer, deleteTrainer, addTrainerQualification, removeTrainerQualification,
    createPolicyRule, updatePolicyRule, togglePolicyRule, deletePolicyRule,
    updateAgentJobRole, updateAgentManager, logAuditEvent, getAuditLogs, getInactiveAgents,
    getAgentCapacity
} from '@/lib/actions/resources';
import { seedResourcesForCompany, checkIfNeedsSeeding } from '@/lib/seed/seed-resources';
import { useTenant } from '@/lib/TenantProvider';

// ═══════════════════════════════════════════════════════════════════════
// TOAST NOTIFICATION COMPONENT
// ═══════════════════════════════════════════════════════════════════════
function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className={`fixed bottom-4 right-4 z-[100] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-[slideIn_0.3s_ease-out] ${type === 'success' ? 'bg-green-500/90 text-white' : 'bg-red-500/90 text-white'
            }`}>
            {type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span className="text-sm font-bold">{message}</span>
            <button onClick={onClose} className="ml-2 p-1 hover:bg-white/20 rounded-full" title="Fermer">
                <X size={14} />
            </button>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// HIERARCHY TREE COMPONENT
// ═══════════════════════════════════════════════════════════════════════
interface HierarchyTreeProps {
    companies: any[];
    departments: any[];
    people: any[];
    theme: 'dark' | 'light';
    muted: string;
    onEditCompany: (company: any) => void;
    onDeleteCompany: (id: string) => void;
    onEditDepartment: (dept: any) => void;
    onDeleteDepartment: (id: string) => void;
    translations: { internal: string; contractor: string; deptBudget: string };
}

function HierarchyTree({ companies, departments, people, theme, muted, onEditCompany, onDeleteCompany, onEditDepartment, onDeleteDepartment, translations: t }: HierarchyTreeProps) {
    const [expandedCompanies, setExpandedCompanies] = useState<Set<string>>(new Set());

    const toggleCompany = (id: string) => {
        setExpandedCompanies(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const getCompanyStats = (companyId: string) => {
        const companyPeople = people.filter(p => p.companyId === companyId);
        return {
            employeeCount: companyPeople.length,
            activeCount: companyPeople.filter(p => p.status === 'ACTIVE').length
        };
    };

    const input = theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200';

    return (
        <div className="space-y-2">
            {companies.map((company, index) => {
                const isContractor = company.type === 'CONTRACTOR';
                const isExpanded = expandedCompanies.has(company.id);
                const stats = getCompanyStats(company.id);
                const companyDepts = departments.filter(d => d.companyId === company.id);
                const isLast = index === companies.length - 1;

                return (
                    <div key={company.id} className="relative">
                        {/* Company Node */}
                        <div
                            className={`rounded-2xl border p-4 group transition-all cursor-pointer ${isContractor
                                ? (theme === 'dark' ? 'bg-gradient-to-r from-orange-500/10 to-amber-500/5 border-orange-500/30 hover:border-orange-400' : 'bg-orange-50 border-orange-200 hover:border-orange-300')
                                : (theme === 'dark' ? 'bg-gradient-to-r from-blue-500/10 to-indigo-500/5 border-blue-500/30 hover:border-blue-400' : 'bg-blue-50 border-blue-200 hover:border-blue-300')
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {/* Expand/Collapse Button */}
                                    <button
                                        onClick={() => toggleCompany(company.id)}
                                        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${isExpanded
                                            ? (isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400')
                                            : (theme === 'dark' ? 'bg-slate-700 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-500 hover:text-slate-800')
                                            }`}
                                        title={isExpanded ? 'Réduire' : 'Développer'}
                                    >
                                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                    </button>

                                    {/* Company Icon */}
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isContractor ? 'bg-orange-500/20' : 'bg-blue-500/20'
                                        }`}>
                                        <Building2 size={20} className={isContractor ? 'text-orange-400' : 'text-blue-400'} />
                                    </div>

                                    {/* Company Info */}
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-sm">{company.name}</span>
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded-lg font-black ${isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                {isContractor ? t.contractor : t.internal}
                                            </span>
                                            {/* Show linked department for contractors */}
                                            {isContractor && company.parentDepartment && (
                                                <span className="text-[8px] px-1.5 py-0.5 rounded-lg font-black bg-purple-500/20 text-purple-400 flex items-center gap-1">
                                                    <GitBranch size={8} /> {company.parentDepartment.name}
                                                </span>
                                            )}
                                        </div>
                                        <div className={`flex items-center gap-3 text-[10px] ${muted} mt-1`}>
                                            <span className="flex items-center gap-1">
                                                <Users size={10} /> {stats.employeeCount} employés
                                            </span>
                                            {/* Department count: INTERNAL shows all depts, CONTRACTOR shows parent dept */}
                                            {!isContractor ? (
                                                <span className="flex items-center gap-1">
                                                    <Building2 size={10} /> {departments.length} dép.
                                                </span>
                                            ) : company.parentDepartment && (
                                                <span className="flex items-center gap-1 text-orange-400">
                                                    <Building2 size={10} /> 1 dép. rattaché
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                    <button title="Modifier" onClick={(e) => { e.stopPropagation(); onEditCompany(company); }} className={`p-1.5 rounded-lg ${input}`}><Edit size={12} /></button>
                                    <button title="Supprimer" onClick={(e) => { e.stopPropagation(); onDeleteCompany(company.id); }} className="p-1.5 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={12} /></button>
                                </div>
                            </div>
                        </div>

                        {/* Departments - Nested Tree */}
                        {isExpanded && companyDepts.length > 0 && (
                            <div className="ml-6 mt-2 pl-4 border-l-2 border-dashed border-slate-600/30 space-y-2">
                                {companyDepts.map((dept, deptIndex) => {
                                    const deptPeople = people.filter(p => p.deptId === dept.id);
                                    const isLastDept = deptIndex === companyDepts.length - 1;
                                    return (
                                        <div key={dept.id} className="relative">
                                            {/* Horizontal connector line */}
                                            <div className={`absolute -left-4 top-1/2 w-3 h-0.5 ${theme === 'dark' ? 'bg-slate-600/30' : 'bg-slate-300'}`} />

                                            <div className={`rounded-xl border p-3 group transition-all ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'
                                                }`}>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
                                                            }`}>
                                                            {dept.icon || '🏢'}
                                                        </div>
                                                        <div>
                                                            <span className="font-bold text-xs">{dept.name}</span>
                                                            <p className={`text-[10px] ${muted} flex items-center gap-2`}>
                                                                <span><Users size={10} className="inline" /> {deptPeople.length}</span>
                                                                {dept.sections?.length > 0 && (
                                                                    <span>• {dept.sections.length} sections</span>
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                                        <button title="Modifier" onClick={() => onEditDepartment(dept)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                        <button title="Supprimer" onClick={() => onDeleteDepartment(dept.id)} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Empty departments state */}
                        {isExpanded && companyDepts.length === 0 && (
                            <div className={`ml-6 mt-2 pl-4 border-l-2 border-dashed border-slate-600/30 py-4 text-center ${muted}`}>
                                <p className="text-[10px]">Aucun département</p>
                            </div>
                        )}

                        {/* Sub-Departments for Contractors */}
                        {isExpanded && isContractor && company.subDepartments && Array.isArray(company.subDepartments) && company.subDepartments.length > 0 && (
                            <div className="ml-6 mt-2 pl-4 border-l-2 border-dashed border-orange-500/30">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className={`text-[9px] font-black uppercase ${muted}`}>Sous-Départements</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {(company.subDepartments as any[]).map((sd: any, idx: number) => (
                                        <div key={idx} className={`rounded-xl p-2 ${theme === 'dark' ? 'bg-orange-500/10 border border-orange-500/20' : 'bg-orange-50 border border-orange-200'}`}>
                                            <p className="font-bold text-[10px] text-orange-400">{sd.name}</p>
                                            {sd.responsable && (
                                                <p className={`text-[9px] ${muted}`}>👤 {sd.responsable}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════
const TRANSLATIONS = {
    FR: {
        title: 'Resources',
        subtitle: 'Master Data Center',
        tabs: { entities: 'Entities', personnel: 'Personnel', jobroles: 'Job Roles', catalogue: 'Catalogue', trainers: 'Trainers', policy: 'Policy', archives: 'Archives' },
        totalBudget: 'Budget Formation Global',
        entities: 'Entités',
        employees: 'Effectifs',
        modules: 'Modules',
        trainers: 'Formateurs',
        internal: 'Interne',
        contractor: 'Contractant',
        addNew: 'Ajouter',
        save: 'Enregistrer',
        cancel: 'Annuler',
        search: 'Rechercher...',
        syncStatus: 'Sync: Live',
        lastSync: 'Dernière sync',
        orgChart: 'Organigramme',
        deptBudget: 'Budget Dépt.',
        linkContractor: 'Lier Contractant',
        dragHint: 'Glisser pour réorganiser'
    },
    EN: {
        title: 'Resources',
        subtitle: 'Master Data Center',
        tabs: { entities: 'Entities', personnel: 'Personnel', jobroles: 'Job Roles', catalogue: 'Catalogue', trainers: 'Trainers', policy: 'Policy', archives: 'Archives' },
        totalBudget: 'Global Training Budget',
        entities: 'Entities',
        employees: 'Workforce',
        modules: 'Modules',
        trainers: 'Trainers',
        internal: 'Internal',
        contractor: 'Contractor',
        addNew: 'Add New',
        save: 'Save',
        cancel: 'Cancel',
        search: 'Search...',
        syncStatus: 'Sync: Live',
        lastSync: 'Last sync',
        orgChart: 'Org Chart',
        deptBudget: 'Dept Budget',
        linkContractor: 'Link Contractor',
        dragHint: 'Drag to reorganize'
    },
    CN: {
        title: '资源中心',
        subtitle: '主数据中心',
        tabs: { entities: '实体', personnel: '人员', jobroles: '职位角色', catalogue: '目录', trainers: '培训师', policy: '规则', archives: '归档' },
        totalBudget: '全球培训预算',
        entities: '实体',
        employees: '员工',
        modules: '模块',
        trainers: '培训师',
        internal: '内部',
        contractor: '承包商',
        addNew: '添加',
        save: '保存',
        cancel: '取消',
        search: '搜索...',
        syncStatus: '同步: 实时',
        lastSync: '上次同步',
        orgChart: '组织结构图',
        deptBudget: '部门预算',
        linkContractor: '链接承包商',
        dragHint: '拖动以重新组织'
    }
};

// ═══════════════════════════════════════════════════════════════════════
// TYPES & DATA
// ═══════════════════════════════════════════════════════════════════════
type EntityType = 'INTERNAL' | 'CONTRACTOR';
type TabId = 'ENTITIES' | 'PERSONNEL' | 'JOBROLES' | 'CATALOGUE' | 'TRAINERS' | 'POLICY' | 'ARCHIVES';

interface Company { id: string; name: string; type: EntityType; email?: string; parentDeptId?: string; budget: number; }
interface Department { id: string; name: string; companyId: string; manager: string; budget: number; }
interface Person { id: string; matricule: string; firstName: string; lastName: string; roleId: string; deptId: string; companyId: string; status: 'ACTIVE' | 'INACTIVE'; }
interface Module { id: string; code: string; title: string; category: string; durationHours: number; validityMonths: number; costPerSession: number; }
interface Trainer { id: string; name: string; type: 'INTERNAL' | 'EXTERNAL'; specialty: string; }

// Data is now loaded from database via Server Actions - No more mock data!

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
    // Synchronized with Skills Matrix categories
    ONBOARDING: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
    HSE: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
    VME: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
    TECHNICAL: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    COMPUTER: { bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
    DEVELOPMENT: { bg: 'bg-pink-500/20', text: 'text-pink-400' },
    // Legacy categories (backwards compatibility)
    HIGH_RISK: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
    PROCESS: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
    EQUIP: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
};

const TAB_CONFIG: { id: TabId; icon: any }[] = [
    { id: 'ENTITIES', icon: Building2 },
    { id: 'PERSONNEL', icon: Users },
    { id: 'JOBROLES', icon: Briefcase },
    { id: 'CATALOGUE', icon: BookOpen },
    { id: 'TRAINERS', icon: GraduationCap },
    { id: 'POLICY', icon: Settings2 },
    { id: 'ARCHIVES', icon: Database },
];

// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════
export default function MasterDataPage() {
    const [lang, setLang] = useState<'FR' | 'EN' | 'CN'>('FR');
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [activeTab, setActiveTab] = useState<TabId>('ENTITIES');
    const [searchTerm, setSearchTerm] = useState('');
    const [lastSync, setLastSync] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();

    // Data states - loaded from database
    const [companies, setCompanies] = useState<any[]>([]);
    const [departments, setDepartments] = useState<any[]>([]);
    const [people, setPeople] = useState<any[]>([]);
    const [modules, setModules] = useState<any[]>([]);
    const [trainers, setTrainers] = useState<any[]>([]);
    const [jobRoles, setJobRoles] = useState<any[]>([]);
    const [policyRules, setPolicyRules] = useState<any[]>([]);
    const [archiveStats, setArchiveStats] = useState<any>(null);
    const [auditLogs, setAuditLogs] = useState<any[]>([]);
    const [inactiveAgents, setInactiveAgents] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [agentCapacity, setAgentCapacity] = useState<{ declared: number; current: number }>({ declared: 0, current: 0 });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [isSeeding, setIsSeeding] = useState(false);

    // Helper to show toast
    const showToast = (message: string, type: 'success' | 'error' = 'success') => setToast({ message, type });

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<string | null>(null);
    const [currentItem, setCurrentItem] = useState<any>(null);

    // Import modal state
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);

    // Personnel tab filter states
    const [statusFilter, setStatusFilter] = useState<string>('ALL');
    const [companyFilter, setCompanyFilter] = useState<string>('ALL');
    const [deptFilter, setDeptFilter] = useState<string>('ALL');

    // View mode states for Job Roles and Catalogue
    const [jobRolesViewMode, setJobRolesViewMode] = useState<'cards' | 'list'>('cards');
    const [catalogueViewMode, setCatalogueViewMode] = useState<'cards' | 'list'>('cards');

    // Filter states for Job Roles and Catalogue
    const [jobRoleDeptFilter, setJobRoleDeptFilter] = useState<string>('ALL');
    const [catalogueCategoryFilter, setCatalogueCategoryFilter] = useState<string>('ALL');

    // View mode and filter states for Trainers
    const [trainersViewMode, setTrainersViewMode] = useState<'cards' | 'list'>('cards');
    const [trainersTypeFilter, setTrainersTypeFilter] = useState<string>('ALL');
    const [selectedTrainer, setSelectedTrainer] = useState<any>(null);

    // Tenant context for multi-tenant filtering
    const { currentTenant } = useTenant();

    // Load data from database - filtered by current tenant
    useEffect(() => {
        async function loadData() {
            try {
                const companyId = currentTenant?.id;
                const [
                    companiesData, agentsData, trainersData, modulesData, statsData,
                    jobRolesData, policyRulesData, archiveStatsData, departmentsData,
                    capacityData
                ] = await Promise.all([
                    getCompanies(),
                    getAgentsWithHierarchy(companyId),
                    getTrainersWithQualifications(companyId),
                    getTrainingModulesExtended(),
                    getHRStats(companyId),
                    getJobRoles(companyId),
                    getPolicyRules(),
                    getArchiveStats(),
                    getDepartments(),
                    getAgentCapacity(companyId)
                ]);

                setCompanies(companiesData.map((c: any) => ({ ...c, budget: 50000, type: c.type })));
                setPeople(agentsData.map((a: any) => ({
                    ...a,
                    // Keep agent's department string for display
                    departmentName: a.department || '',
                    // Team object for team column
                    team: a.team,
                    teamName: a.team?.name || '',
                    deptId: a.team?.section?.departmentId || 'd1',
                    roleId: a.jobRole?.id || 'r1',
                    status: a.status,
                    manager: a.manager,
                    jobRole: a.jobRole
                })));
                setTrainers(trainersData.map((t: any) => ({
                    ...t,
                    name: `${t.firstName} ${t.lastName}`,
                    type: t.type === 'INTERNE' ? 'INTERNAL' : 'EXTERNAL',
                    specialty: t.specializations?.join(', ') || t.certification,
                    qualifications: t.qualifications
                })));
                setModules(modulesData.map((m: any) => ({
                    ...m,
                    costPerSession: m.costPerSession || 100,
                    trainerCount: m._count?.qualifiedTrainers || 0
                })));
                setJobRoles(jobRolesData);
                setPolicyRules(policyRulesData);
                setArchiveStats(archiveStatsData);
                setStats(statsData);
                setAgentCapacity(capacityData || { declared: 0, current: 0 });
                setDepartments(departmentsData.map((d: any) => ({
                    id: d.id,
                    name: d.name,
                    icon: d.icon,
                    color: d.color,
                    sections: d.sections || [],
                    companyId: companyId || '',
                    manager: '',
                    budget: 0
                })));

                console.log('📊 Resources Data loaded:', {
                    tenant: currentTenant?.name,
                    agents: agentsData.length,
                    companies: companiesData.length,
                    jobRoles: jobRolesData.length,
                    policyRules: policyRulesData.length
                });
            } catch (error) {
                console.error('Error loading Resources data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [currentTenant?.id]);

    // Load settings
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedLang = localStorage.getItem('safeequip_language') as any;
            const savedTheme = localStorage.getItem('safeequip_theme') as any;
            if (savedLang) setLang(savedLang);
            if (savedTheme) setTheme(savedTheme);
        }
    }, []);

    const t = TRANSLATIONS[lang];

    // Calculations
    const totalBudget = useMemo(() => {
        return companies.reduce((sum, c) => sum + c.budget, 0) + departments.reduce((sum, d) => sum + d.budget, 0);
    }, [companies, departments]);

    const openModal = (type: string, item?: any) => {
        setEditingType(type);
        setCurrentItem(item || {});
        setIsModalOpen(true);
    };

    // ═══ DATABASE-CONNECTED CRUD HANDLERS ═══
    const handleSave = async (data: any) => {
        startTransition(async () => {
            try {
                const companyId = currentTenant?.id;
                let result;

                if (editingType === 'COMPANY') {
                    // All companies created after onboarding are CONTRACTOR type
                    const companyData = {
                        name: data.name,
                        type: 'CONTRACTOR', // Auto-set to CONTRACTOR
                        domain: data.domain,
                        contactPerson: data.contactPerson,
                        email: data.email,
                        hrCapacity: data.hrCapacity || 0,
                        parentDepartmentId: data.parentDepartmentId || null
                    };

                    if (data.id) {
                        result = await updateCompany(data.id, companyData);
                        setCompanies(prev => prev.map(c => c.id === data.id ? { ...c, ...data, type: 'CONTRACTOR' } : c));
                    } else {
                        result = await createCompany(companyData);
                        setCompanies(prev => [...prev, { ...result, hrCapacity: data.hrCapacity || 0 }]);
                    }
                    await logAuditEvent({ entityType: 'Company', entityId: data.id || result.id, action: data.id ? 'UPDATE' : 'CREATE' });
                }

                else if (editingType === 'JOBROLE') {
                    if (data.id) {
                        result = await updateJobRole(data.id, {
                            name: data.name,
                            department: data.department,
                            section: data.section,
                            responsibilityLevel: data.responsibilityLevel,
                            approvalLevel: data.approvalLevel,
                            validationActions: data.validationActions
                        });
                        setJobRoles(prev => prev.map(r => r.id === data.id ? { ...r, ...data } : r));
                    } else {
                        result = await createJobRole({ ...data, companyId: companyId! });
                        setJobRoles(prev => [...prev, result]);
                    }
                    await logAuditEvent({ entityType: 'JobRole', entityId: result.id, action: data.id ? 'UPDATE' : 'CREATE' });
                }

                else if (editingType === 'PERSON') {
                    if (data.id) {
                        result = await updateAgent(data.id, {
                            firstName: data.firstName,
                            lastName: data.lastName,
                            matricule: data.matricule,
                            function: data.function,
                            status: data.status
                        });
                        if (data.managerId !== undefined) await updateAgentManager(data.id, data.managerId);
                        if (data.jobRoleId !== undefined) await updateAgentJobRole(data.id, data.jobRoleId);
                        setPeople(prev => prev.map(p => p.id === data.id ? { ...p, ...data } : p));
                    } else {
                        result = await createAgent({ ...data, companyId: companyId! });
                        setPeople(prev => [...prev, result]);
                    }
                    await logAuditEvent({ entityType: 'Agent', entityId: data.id || result.id, action: data.id ? 'UPDATE' : 'CREATE' });
                }

                else if (editingType === 'MODULE') {
                    if (data.id) {
                        result = await updateTrainingModule(data.id, {
                            title: data.title,
                            category: data.category,
                            durationHours: data.durationHours,
                            validityMonths: data.validityMonths,
                            costPerSession: data.costPerSession,
                            maxCapacity: data.maxCapacity,
                            description: data.description
                        });
                        setModules(prev => prev.map(m => m.id === data.id ? { ...m, ...data } : m));
                    }
                    await logAuditEvent({ entityType: 'TrainingModule', entityId: data.id, action: 'UPDATE' });
                }

                else if (editingType === 'TRAINER') {
                    if (data.id) {
                        result = await updateTrainer(data.id, {
                            firstName: data.firstName,
                            lastName: data.lastName,
                            certification: data.certification,
                            type: data.type === 'INTERNAL' ? 'INTERNE' : 'EXTERNE',
                            organization: data.organization,
                            specializations: data.specialty?.split(',').map((s: string) => s.trim()),
                            maxHoursPerWeek: data.maxHoursPerWeek
                        });
                        setTrainers(prev => prev.map(t => t.id === data.id ? { ...t, ...data } : t));
                    }
                    await logAuditEvent({ entityType: 'Trainer', entityId: data.id, action: 'UPDATE' });
                }

                else if (editingType === 'DEPT') {
                    if (data.id) {
                        result = await updateDepartment(data.id, { name: data.name, icon: data.icon, color: data.color });
                        setDepartments(prev => prev.map(d => d.id === data.id ? { ...d, ...data } : d));
                    } else {
                        result = await createDepartment({ name: data.name, icon: data.icon || 'folder', color: data.color || '#6366f1' });
                        setDepartments(prev => [...prev, { ...result, budget: 0, manager: '', companyId: companyId }]);
                    }
                    await logAuditEvent({ entityType: 'Department', entityId: data.id || result.id, action: data.id ? 'UPDATE' : 'CREATE' });
                }

                else if (editingType === 'POLICY') {
                    if (data.id) {
                        result = await updatePolicyRule(data.id, {
                            name: data.name,
                            description: data.description,
                            config: JSON.stringify(data.config),
                            isActive: data.isActive,
                            priority: data.priority
                        });
                        setPolicyRules(prev => prev.map(p => p.id === data.id ? { ...p, ...data } : p));
                    } else {
                        result = await createPolicyRule({
                            code: data.code,
                            name: data.name,
                            description: data.description,
                            type: data.type,
                            config: JSON.stringify(data.config || {}),
                            isActive: true,
                            priority: data.priority || 0
                        });
                        setPolicyRules(prev => [...prev, result]);
                    }
                    await logAuditEvent({ entityType: 'PolicyRule', entityId: data.id || result.id, action: data.id ? 'UPDATE' : 'CREATE' });
                }

                setIsModalOpen(false);
                setLastSync(new Date());
                showToast(`${editingType} enregistré avec succès`, 'success');
                console.log(`✅ ${editingType} saved successfully`);
            } catch (error) {
                console.error(`❌ Error saving ${editingType}:`, error);
                showToast(`Erreur: ${error}`, 'error');
            }
        });
    };

    const handleDelete = async (id: string, type: string) => {
        if (!confirm('Suppression irréversible. Continuer ?')) return;

        startTransition(async () => {
            try {
                if (type === 'COMPANY') {
                    await deleteCompany(id);
                    setCompanies(prev => prev.filter(c => c.id !== id));
                }
                else if (type === 'JOBROLE') {
                    await deleteJobRole(id);
                    setJobRoles(prev => prev.filter(r => r.id !== id));
                }
                else if (type === 'PERSON') {
                    await deleteAgent(id);
                    setPeople(prev => prev.filter(p => p.id !== id));
                }
                else if (type === 'MODULE') {
                    await deleteTrainingModule(id);
                    setModules(prev => prev.filter(m => m.id !== id));
                }
                else if (type === 'TRAINER') {
                    await deleteTrainer(id);
                    setTrainers(prev => prev.filter(t => t.id !== id));
                }
                else if (type === 'DEPT') {
                    await deleteDepartment(id);
                    setDepartments(prev => prev.filter(d => d.id !== id));
                }
                else if (type === 'POLICY') {
                    await deletePolicyRule(id);
                    setPolicyRules(prev => prev.filter(p => p.id !== id));
                }

                await logAuditEvent({ entityType: type, entityId: id, action: 'DELETE' });
                setLastSync(new Date());
                showToast(`${type} supprimé avec succès`, 'success');
                console.log(`🗑️ ${type} deleted:`, id);
            } catch (error) {
                console.error(`❌ Error deleting ${type}:`, error);
                showToast(`Erreur: ${error}`, 'error');
            }
        });
    };

    // Theme classes
    const bg = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100';
    const card = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
    const text = theme === 'dark' ? 'text-white' : 'text-slate-900';
    const muted = theme === 'dark' ? 'text-slate-500' : 'text-slate-400';
    const input = theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-300';

    return (
        <div className={`min-h-screen ${bg} ${text} font-sans`}>
            {/* ═══ HEADER ═══ */}
            <header className={`sticky top-0 z-50 px-4 py-3 border-b ${card} backdrop-blur-sm`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <Database className="text-white" size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black tracking-tight">{t.title}</h1>
                            <p className={`text-[10px] font-bold ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>{t.subtitle}</p>
                        </div>
                    </div>

                    {/* Sang-Système Sync Indicator */}
                    <div className="flex items-center gap-4">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl ${theme === 'dark' ? 'bg-green-500/10 border border-green-500/30' : 'bg-green-50 border border-green-200'}`}>
                            <Activity size={12} className="text-green-500 animate-pulse" />
                            <span className="text-[10px] font-black text-green-500 uppercase">{t.syncStatus}</span>
                            <span className={`text-[9px] font-mono ${muted}`}>{lastSync.toLocaleTimeString()}</span>
                        </div>

                        {/* Lang / Theme */}
                        <div className={`flex rounded-3xl p-0.5 ${input}`}>
                            {(['FR', 'EN', 'CN'] as const).map(l => (
                                <button key={l} onClick={() => setLang(l)} className={`px-2 py-1 rounded-3xl text-[9px] font-black transition ${lang === l ? 'bg-indigo-600 text-white' : muted}`}>
                                    {l}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className={`p-1.5 rounded-3xl ${input}`}>
                            {theme === 'dark' ? <Sun size={14} className="text-yellow-400" /> : <Moon size={14} />}
                        </button>
                    </div>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-1 mt-3 overflow-x-auto">
                    {TAB_CONFIG.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        const tabKey = tab.id.toLowerCase() as keyof typeof t.tabs;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2 rounded-3xl text-[10px] font-black uppercase flex items-center gap-2 transition shrink-0 ${isActive ? 'bg-indigo-600 text-white' : `${theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-800'}`}`}
                            >
                                <Icon size={14} />
                                {t.tabs[tabKey]}
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* ═══ MAIN CONTENT ═══ */}
            <main className="p-4">
                {/* KPI Bar */}
                <div className="grid grid-cols-5 gap-3 mb-4">
                    <CapacityGauge declared={agentCapacity.declared} current={agentCapacity.current} theme={theme} />
                    <KpiCard label={t.entities} value={companies.length.toString()} icon={Building2} color="blue" theme={theme} />
                    <KpiCard label={t.employees} value={people.length.toString()} icon={Users} color="purple" theme={theme} />
                    <KpiCard label={t.modules} value={modules.length.toString()} icon={BookOpen} color="orange" theme={theme} />
                    <KpiCard label={t.trainers} value={trainers.length.toString()} icon={GraduationCap} color="cyan" theme={theme} />
                </div>

                {/* ═══ TAB: ENTITIES ═══ */}
                {activeTab === 'ENTITIES' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm">{t.entities}</h2>
                            <div className="flex gap-2">
                                {/* Import Button */}
                                <button
                                    onClick={() => setIsImportModalOpen(true)}
                                    className={`px-3 py-1.5 rounded-3xl text-[9px] font-black flex items-center gap-1 border ${theme === 'dark' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'border-emerald-300 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                                >
                                    <Database size={12} /> Importer Excel
                                </button>
                                {/* Add Button */}
                                <button onClick={() => openModal('COMPANY')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                    <Plus size={12} /> {t.addNew}
                                </button>
                            </div>
                        </div>

                        {/* Hierarchy Tree Visualization */}
                        <HierarchyTree
                            companies={companies}
                            departments={departments}
                            people={people}
                            theme={theme}
                            muted={muted}
                            onEditCompany={(company) => openModal('COMPANY', company)}
                            onDeleteCompany={(id) => handleDelete(id, 'COMPANY')}
                            onEditDepartment={(dept) => openModal('DEPT', dept)}
                            onDeleteDepartment={(id) => handleDelete(id, 'DEPT')}
                            translations={{ internal: t.internal, contractor: t.contractor, deptBudget: t.deptBudget }}
                        />
                    </div>
                )}

                {/* ═══ TAB: PERSONNEL ═══ */}
                {activeTab === 'PERSONNEL' && (() => {
                    // Personnel stats
                    const activeCount = people.filter(p => p.status === 'ACTIVE').length;
                    const onLeaveCount = people.filter(p => p.status === 'ON_LEAVE').length;
                    const inactiveCount = people.filter(p => p.status === 'INACTIVE' || p.status === 'TERMINATED').length;

                    // Filtered people
                    const filteredPeople = people.filter(p => {
                        const matchesSearch = `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || p.matricule?.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter || (statusFilter === 'INACTIVE' && (p.status === 'INACTIVE' || p.status === 'TERMINATED'));
                        const matchesCompany = companyFilter === 'ALL' || p.companyId === companyFilter;
                        const matchesDept = deptFilter === 'ALL' || p.deptId === deptFilter;
                        return matchesSearch && matchesStatus && matchesCompany && matchesDept;
                    });

                    return (
                        <div className={`rounded-3xl border p-4 ${card}`}>
                            {/* KPI Stats Bar */}
                            <div className="grid grid-cols-4 gap-3 mb-4">
                                <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-purple-500/10 border border-purple-500/30' : 'bg-purple-50 border border-purple-200'}`}>
                                    <p className={`text-[9px] font-black uppercase ${muted}`}>Total Effectif</p>
                                    <p className="text-2xl font-black text-purple-400">{people.length}</p>
                                </div>
                                <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-green-500/10 border border-green-500/30' : 'bg-green-50 border border-green-200'}`}>
                                    <p className={`text-[9px] font-black uppercase ${muted}`}>Actifs</p>
                                    <p className="text-2xl font-black text-green-400">{activeCount}</p>
                                </div>
                                <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-blue-50 border border-blue-200'}`}>
                                    <p className={`text-[9px] font-black uppercase ${muted}`}>En Congé</p>
                                    <p className="text-2xl font-black text-blue-400">{onLeaveCount}</p>
                                </div>
                                <div className={`p-3 rounded-2xl ${theme === 'dark' ? 'bg-red-500/10 border border-red-500/30' : 'bg-red-50 border border-red-200'}`}>
                                    <p className={`text-[9px] font-black uppercase ${muted}`}>Inactifs</p>
                                    <p className="text-2xl font-black text-red-400">{inactiveCount}</p>
                                </div>
                            </div>

                            {/* Header with Search & Filters */}
                            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h2 className="font-black text-sm flex items-center gap-2">
                                        <Users size={16} className="text-purple-400" />
                                        {t.employees}
                                    </h2>
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-3xl border ${input}`}>
                                        <Search size={14} className={muted} />
                                        <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t.search} className={`bg-transparent text-xs font-bold outline-none w-40`} />
                                    </div>
                                    {/* Status Filter Chips */}
                                    <div className="flex gap-1">
                                        {[{ key: 'ALL', label: 'Tous', color: 'slate' }, { key: 'ACTIVE', label: 'Actifs', color: 'green' }, { key: 'ON_LEAVE', label: 'Congé', color: 'blue' }, { key: 'INACTIVE', label: 'Inactifs', color: 'red' }].map(s => (
                                            <button key={s.key} onClick={() => setStatusFilter(s.key)} className={`px-2 py-1 rounded-xl text-[9px] font-black transition ${statusFilter === s.key ? `bg-${s.color}-500 text-white` : `bg-${s.color}-500/10 text-${s.color}-400`}`}>
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {/* Import Button */}
                                    <button onClick={() => setIsImportModalOpen(true)} className={`px-3 py-1.5 rounded-3xl text-[9px] font-black flex items-center gap-1 border ${theme === 'dark' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-300 bg-emerald-50 text-emerald-600'}`}>
                                        <Database size={12} /> Importer
                                    </button>
                                    <button onClick={() => openModal('PERSON')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                        <Plus size={12} /> {t.addNew}
                                    </button>
                                </div>
                            </div>

                            {/* Additional Filters */}
                            <div className="flex gap-2 mb-4">
                                <select title="Filtrer par entreprise" className={`px-3 py-1.5 rounded-xl text-[10px] font-bold ${input}`} value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}>
                                    <option value="ALL">Toutes Entreprises</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select title="Filtrer par département" className={`px-3 py-1.5 rounded-xl text-[10px] font-bold ${input}`} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
                                    <option value="ALL">Tous Départements</option>
                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                                <span className={`text-[10px] ${muted} flex items-center`}>{filteredPeople.length} résultat(s)</span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                    <thead className={theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'}>
                                        <tr>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Agent</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Matricule</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Job Role</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Département</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Équipe</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Manager</th>
                                            <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Contact</th>
                                            <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Statut</th>
                                            <th className="px-3 py-2 text-right text-[9px] font-black uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                        {filteredPeople.map(person => {
                                            const company = companies.find(c => c.id === person.companyId);
                                            const dept = departments.find(d => d.id === person.deptId);
                                            const isContractor = company?.type === 'CONTRACTOR';
                                            const initials = `${person.firstName?.[0] || ''}${person.lastName?.[0] || ''}`.toUpperCase();
                                            const avatarColors = ['bg-purple-500', 'bg-blue-500', 'bg-green-500', 'bg-orange-500', 'bg-pink-500', 'bg-cyan-500'];
                                            const avatarColor = avatarColors[person.id?.charCodeAt(0) % avatarColors.length] || 'bg-slate-500';
                                            return (
                                                <tr key={person.id} className="group hover:bg-slate-800/30 transition">
                                                    <td className="px-3 py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-8 h-8 rounded-full ${avatarColor} flex items-center justify-center text-white text-[10px] font-black`}>
                                                                {initials}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold">{person.firstName} {person.lastName}</p>
                                                                <span className={`text-[9px] px-1 py-0.5 rounded ${isContractor ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                                    {company?.name}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-3 py-2.5 font-mono text-[10px]">{person.matricule}</td>
                                                    <td className="px-3 py-2.5">
                                                        {person.jobRole ? (
                                                            <span className={`px-1.5 py-0.5 rounded-lg text-[9px] font-black bg-amber-500/20 text-amber-400`}>
                                                                {person.jobRole.name}
                                                            </span>
                                                        ) : (
                                                            <span className={`text-[10px] ${muted}`}>-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        {person.departmentName ? (
                                                            <span className={`px-1.5 py-0.5 rounded-lg text-[9px] font-black bg-cyan-500/20 text-cyan-400`}>
                                                                {person.departmentName}
                                                            </span>
                                                        ) : (
                                                            <span className={`text-[10px] ${muted}`}>-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        {person.teamName ? (
                                                            <span className={`px-1.5 py-0.5 rounded-lg text-[9px] font-black bg-purple-500/20 text-purple-400`}>
                                                                {person.teamName}
                                                            </span>
                                                        ) : (
                                                            <span className={`text-[10px] ${muted}`}>-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        {person.manager ? (
                                                            <span className={`text-[10px] flex items-center gap-1`}>
                                                                <Users size={10} className="text-purple-400" />
                                                                {person.manager.firstName} {person.manager.lastName?.[0]}.
                                                            </span>
                                                        ) : (
                                                            <span className={`text-[10px] ${muted}`}>-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <div className="text-[10px]">
                                                            {person.email && <p className="truncate max-w-[120px]">{person.email}</p>}
                                                            {person.phone && <p className={muted}>{person.phone}</p>}
                                                            {!person.email && !person.phone && <span className={muted}>-</span>}
                                                        </div>
                                                    </td>
                                                    <td className="px-3 py-2.5 text-center">
                                                        <span className={`px-2 py-1 rounded-lg text-[9px] font-black ${person.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : person.status === 'ON_LEAVE' ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'}`}>
                                                            {person.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2.5 text-right">
                                                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                                                            <button title="Edit agent" onClick={() => openModal('PERSON', person)} className={`p-1.5 rounded-lg ${input}`}><Edit size={12} /></button>
                                                            <button title="Delete agent" onClick={() => handleDelete(person.id, 'PERSON')} className="p-1.5 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={12} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    );
                })()}

                {/* ═══ TAB: JOB ROLES ═══ */}
                {activeTab === 'JOBROLES' && (
                    <div className={`rounded-3xl border p-4 ${card}`}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-black text-sm flex items-center gap-2">
                                <Briefcase size={16} className="text-amber-400" />
                                Job Roles & Requirements
                            </h2>
                            <div className="flex items-center gap-2">
                                {/* Department Filter */}
                                <select
                                    value={jobRoleDeptFilter}
                                    onChange={e => setJobRoleDeptFilter(e.target.value)}
                                    className={`px-2 py-1.5 rounded-xl border text-[10px] ${input}`}
                                >
                                    <option value="ALL">Tous les départements</option>
                                    {[...new Set(jobRoles.map((r: any) => r.department).filter(Boolean))].map(dept => (
                                        <option key={String(dept)} value={String(dept)}>{String(dept)}</option>
                                    ))}
                                </select>
                                {/* View Toggle */}
                                <div className={`flex rounded-xl p-0.5 ${input}`}>
                                    <button onClick={() => setJobRolesViewMode('cards')} className={`p-1.5 rounded-lg transition ${jobRolesViewMode === 'cards' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Icônes">
                                        <LayoutGrid size={12} />
                                    </button>
                                    <button onClick={() => setJobRolesViewMode('list')} className={`p-1.5 rounded-lg transition ${jobRolesViewMode === 'list' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Liste">
                                        <List size={12} />
                                    </button>
                                </div>
                                <button onClick={() => openModal('JOBROLE')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                    <Plus size={12} /> Nouveau Rôle
                                </button>
                            </div>
                        </div>

                        {/* Info Banner */}
                        <div className={`mb-4 p-3 rounded-xl flex items-center gap-3 ${theme === 'dark' ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-amber-50 border border-amber-200'}`}>
                            <AlertCircle size={16} className="text-amber-400 shrink-0" />
                            <p className={`text-[10px] ${muted}`}>
                                Définissez les formations requises pour chaque rôle. Les GAP seront automatiquement détectés dans la Skills Matrix.
                            </p>
                        </div>

                        {/* Job Roles List - Live Data */}
                        {(() => {
                            const filteredJobRoles = jobRoleDeptFilter === 'ALL'
                                ? jobRoles
                                : jobRoles.filter((r: any) => r.department === jobRoleDeptFilter);

                            return (
                                <>
                                    {jobRolesViewMode === 'cards' ? (
                                        <div className="grid grid-cols-2 gap-3">
                                            {filteredJobRoles.length === 0 ? (
                                                <div className={`col-span-2 text-center py-8 ${muted}`}>
                                                    <Briefcase size={32} className="mx-auto mb-2 opacity-50" />
                                                    <p className="text-sm font-bold">Aucun rôle trouvé</p>
                                                    <p className="text-[10px]">{jobRoleDeptFilter !== 'ALL' ? 'Modifiez le filtre ou ajoutez un rôle' : 'Cliquez sur "Nouveau Rôle"'}</p>
                                                </div>
                                            ) : (
                                                filteredJobRoles.map((role: any) => (
                                                    <div key={role.id} className={`rounded-2xl border p-3 group ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'}`}>
                                                        <div className="flex items-start justify-between mb-2">
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'}`}>{role.code}</span>
                                                                    {role.responsibilityLevel && (
                                                                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${role.responsibilityLevel === 'EXECUTIVE' ? 'bg-purple-500/20 text-purple-400' :
                                                                            role.responsibilityLevel === 'COMPANY' ? 'bg-blue-500/20 text-blue-400' :
                                                                                role.responsibilityLevel === 'DEPT' ? 'bg-green-500/20 text-green-400' :
                                                                                    'bg-slate-500/20 text-slate-400'
                                                                            }`}>
                                                                            {role.responsibilityLevel}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <h3 className="font-bold text-sm mt-1">{role.name}</h3>
                                                                <p className={`text-[10px] ${muted}`}>{role.department}</p>
                                                            </div>
                                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                                                                <button title="Edit role" onClick={() => openModal('JOBROLE', role)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                                <button title="Delete role" onClick={() => handleDelete(role.id, 'JOBROLE')} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                            </div>
                                                        </div>
                                                        <div className={`flex items-center gap-3 text-[10px] ${muted} mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                                            <span className="flex items-center gap-1">
                                                                <Users size={10} /> <span className="font-bold text-white">{role._count?.agents || 0}</span> agents
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <BookOpen size={10} /> <span className="font-bold text-amber-400">{role.requirements?.length || 0}</span> formations
                                                            </span>
                                                            {role.approvalLevel > 0 && (
                                                                <span className="flex items-center gap-1">
                                                                    <Shield size={10} /> <span className="font-bold text-indigo-400">Lvl {role.approvalLevel}</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    ) : (
                                        /* List View */
                                        <div className={`rounded-xl border overflow-hidden ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                            <table className="w-full">
                                                <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                                    <tr>
                                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Code</th>
                                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Nom du Rôle</th>
                                                        <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Département</th>
                                                        <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Agents</th>
                                                        <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Formations</th>
                                                        <th className="px-3 py-2 text-right text-[9px] font-black uppercase">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                                    {filteredJobRoles.map((role: any) => (
                                                        <tr key={role.id} className="group hover:bg-slate-800/30 transition">
                                                            <td className="px-3 py-2">
                                                                <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'}`}>{role.code}</span>
                                                            </td>
                                                            <td className="px-3 py-2 font-bold text-sm">{role.name}</td>
                                                            <td className="px-3 py-2 text-[10px]">{role.department}</td>
                                                            <td className="px-3 py-2 text-center">
                                                                <span className="font-bold text-purple-400">{role._count?.agents || 0}</span>
                                                            </td>
                                                            <td className="px-3 py-2 text-center">
                                                                <span className="font-bold text-amber-400">{role.requirements?.length || 0}</span>
                                                            </td>
                                                            <td className="px-3 py-2 text-right">
                                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                                                                    <button title="Edit" onClick={() => openModal('JOBROLE', role)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                                    <button title="Delete" onClick={() => handleDelete(role.id, 'JOBROLE')} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {/* Link to Skills Matrix */}
                                    <div className={`mt-4 p-3 rounded-xl flex items-center justify-between ${theme === 'dark' ? 'bg-indigo-500/10 border border-indigo-500/30' : 'bg-indigo-50 border border-indigo-200'}`}>
                                        <div>
                                            <p className="font-black text-xs">Voir les GAP dans la Skills Matrix</p>
                                            <p className={`text-[10px] ${muted}`}>Les rôles définissent quelles formations sont obligatoires</p>
                                        </div>
                                        <a href="/skills-planning" className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black flex items-center gap-2 hover:bg-indigo-700 transition shadow-lg">
                                            <TrendingUp size={14} /> Skills Matrix
                                        </a>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                )}

                {/* ═══ TAB: CATALOGUE ═══ */}
                {
                    activeTab === 'CATALOGUE' && (
                        <div className={`rounded-3xl border p-4 ${card}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-black text-sm">{t.modules}</h2>
                                <div className="flex items-center gap-2">
                                    {/* Category Filter */}
                                    <select
                                        value={catalogueCategoryFilter}
                                        onChange={e => setCatalogueCategoryFilter(e.target.value)}
                                        className={`px-2 py-1.5 rounded-xl border text-[10px] ${input}`}
                                    >
                                        <option value="ALL">Toutes les catégories</option>
                                        <option value="ONBOARDING">Onboarding</option>
                                        <option value="HSE">HSE</option>
                                        <option value="VME">VME</option>
                                        <option value="TECHNICAL">Technique</option>
                                        <option value="COMPUTER">Informatique</option>
                                        <option value="DEVELOPMENT">Développement</option>
                                    </select>
                                    {/* View Toggle */}
                                    <div className={`flex rounded-xl p-0.5 ${input}`}>
                                        <button onClick={() => setCatalogueViewMode('cards')} className={`p-1.5 rounded-lg transition ${catalogueViewMode === 'cards' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Icônes">
                                            <LayoutGrid size={12} />
                                        </button>
                                        <button onClick={() => setCatalogueViewMode('list')} className={`p-1.5 rounded-lg transition ${catalogueViewMode === 'list' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Liste">
                                            <List size={12} />
                                        </button>
                                    </div>
                                    <button onClick={() => openModal('MODULE')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                        <Plus size={12} /> {t.addNew}
                                    </button>
                                </div>
                            </div>

                            {(() => {
                                const filteredModules = catalogueCategoryFilter === 'ALL'
                                    ? modules
                                    : modules.filter(m => m.category === catalogueCategoryFilter);
                                return catalogueViewMode === 'cards' ? (
                                    <div className="grid grid-cols-3 gap-3">
                                        {filteredModules.map(mod => {
                                            const catColor = CATEGORY_COLORS[mod.category] || CATEGORY_COLORS.HSE;
                                            return (
                                                <div key={mod.id} className={`rounded-2xl border p-3 group ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-200 hover:border-slate-300'} transition-all`}>
                                                    <div className="flex items-start justify-between mb-2">
                                                        <div>
                                                            <span className={`text-[10px] font-mono font-black px-1.5 py-0.5 rounded ${catColor.bg} ${catColor.text}`}>{mod.code}</span>
                                                            <h3 className="font-bold text-sm mt-1">{mod.title}</h3>
                                                        </div>
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                                            <button title="Modifier module" onClick={() => openModal('MODULE', mod)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                            <button title="Supprimer module" onClick={() => handleDelete(mod.id, 'MODULE')} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                        </div>
                                                    </div>
                                                    <div className={`flex items-center gap-3 text-[10px] ${muted}`}>
                                                        <span className="flex items-center gap-1"><Clock size={10} /> {mod.durationHours}h</span>
                                                        <span className="flex items-center gap-1"><DollarSign size={10} /> ${mod.costPerSession}</span>
                                                        <span>{mod.validityMonths > 0 ? `${mod.validityMonths}m` : '∞'}</span>
                                                    </div>
                                                    {/* New: Capacity & Trainers info */}
                                                    <div className={`flex items-center gap-3 text-[10px] mt-2 ${muted}`}>
                                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400">
                                                            <Users size={10} /> Max {mod.maxCapacity || 20}
                                                        </span>
                                                        <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400">
                                                            <GraduationCap size={10} /> {mod.trainerCount || 0} formateur{(mod.trainerCount || 0) !== 1 ? 's' : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    /* List View */
                                    <div className={`rounded-xl border overflow-hidden ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                        <table className="w-full">
                                            <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Code</th>
                                                    <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Titre</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Catégorie</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Durée</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Validité</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Capacité</th>
                                                    <th className="px-3 py-2 text-right text-[9px] font-black uppercase">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                                {filteredModules.map(mod => {
                                                    const catColor = CATEGORY_COLORS[mod.category] || CATEGORY_COLORS.HSE;
                                                    return (
                                                        <tr key={mod.id} className="group hover:bg-slate-800/30 transition">
                                                            <td className="px-3 py-2">
                                                                <span className={`text-[9px] font-mono font-black px-1.5 py-0.5 rounded ${catColor.bg} ${catColor.text}`}>{mod.code}</span>
                                                            </td>
                                                            <td className="px-3 py-2 font-bold text-sm">{mod.title}</td>
                                                            <td className="px-3 py-2 text-center text-[10px]">{mod.category}</td>
                                                            <td className="px-3 py-2 text-center text-[10px]">{mod.durationHours}h</td>
                                                            <td className="px-3 py-2 text-center text-[10px]">{mod.validityMonths > 0 ? `${mod.validityMonths}m` : '∞'}</td>
                                                            <td className="px-3 py-2 text-center">
                                                                <span className="font-bold text-purple-400">{mod.maxCapacity || 20}</span>
                                                            </td>
                                                            <td className="px-3 py-2 text-right">
                                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                                                                    <button title="Edit" onClick={() => openModal('MODULE', mod)} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                                    <button title="Delete" onClick={() => handleDelete(mod.id, 'MODULE')} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })()}
                        </div>
                    )
                }

                {/* ═══ TAB: POLICY ═══ */}
                {
                    activeTab === 'POLICY' && (
                        <div className={`rounded-3xl border p-6 ${card}`}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="font-black text-sm flex items-center gap-2">
                                    <Settings2 size={18} className="text-indigo-400" />
                                    Politiques de Formation - Définissez vos règles
                                </h2>
                                <button onClick={() => openModal('POLICY')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                    <Plus size={12} /> Nouvelle Règle
                                </button>
                            </div>

                            {/* 3-Section Layout */}
                            <div className="space-y-6">

                                {/* ═══ SECTION 1: RÈGLES DE RECYCLAGE ═══ */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                    <h3 className="font-black text-sm flex items-center gap-2 text-green-400 mb-3">
                                        <RefreshCw size={14} />
                                        Règles de Recyclage
                                    </h3>
                                    <p className={`text-[10px] ${muted} mb-4`}>Définissez la fréquence de renouvellement des formations</p>

                                    <div className="grid grid-cols-3 gap-2">
                                        {policyRules.filter((r: any) => r.type === 'ROUTINE' || r.type === 'VALIDITY').length === 0 ? (
                                            <div className={`col-span-3 text-center py-4 ${muted}`}>
                                                <RefreshCw size={20} className="mx-auto mb-2 opacity-50" />
                                                <p className="text-[10px]">Aucune règle de recyclage</p>
                                            </div>
                                        ) : (
                                            policyRules.filter((r: any) => r.type === 'ROUTINE' || r.type === 'VALIDITY').map((rule: any) => {
                                                const config = typeof rule.config === 'string' ? JSON.parse(rule.config || '{}') : (rule.config || {});
                                                return (
                                                    <div key={rule.id} className={`rounded-xl p-3 group ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'} border ${rule.isActive ? 'border-green-500/30' : 'border-slate-600/30'}`}>
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-green-500/20 text-green-400">{rule.code}</span>
                                                            <button
                                                                onClick={() => {
                                                                    togglePolicyRule(rule.id, !rule.isActive);
                                                                    setPolicyRules(prev => prev.map(p => p.id === rule.id ? { ...p, isActive: !p.isActive } : p));
                                                                }}
                                                                className={`w-8 h-4 rounded-full transition ${rule.isActive ? 'bg-green-500' : 'bg-slate-600'} relative`}
                                                            >
                                                                <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition ${rule.isActive ? 'left-4' : 'left-0.5'}`} />
                                                            </button>
                                                        </div>
                                                        <p className="font-bold text-xs mb-1">{rule.name}</p>
                                                        <p className={`text-[9px] ${muted}`}>
                                                            {config.frequency === 'ANNUAL' ? 'Annuel' : config.frequency === 'BIANNUAL' ? 'Semestriel' : config.frequency || '12 mois'}
                                                            {config.alertDays ? ` • Alerte ${config.alertDays}j avant` : ''}
                                                        </p>
                                                        <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition">
                                                            <button onClick={() => openModal('POLICY', rule)} className={`p-1 rounded ${input}`}><Edit size={10} /></button>
                                                            <button onClick={() => handleDelete(rule.id, 'POLICY')} className="p-1 rounded bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>

                                {/* ═══ SECTION 2: OBLIGATIONS PAR POSTE ═══ */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                    <h3 className="font-black text-sm flex items-center gap-2 text-blue-400 mb-3">
                                        <Briefcase size={14} />
                                        Obligations par Poste (JobRole)
                                    </h3>
                                    <p className={`text-[10px] ${muted} mb-4`}>Formations obligatoires selon le poste occupé</p>

                                    <div className="space-y-2">
                                        {jobRoles.slice(0, 8).map((role: any) => {
                                            // Find policies linked to this role
                                            const rolePolicy = policyRules.find((r: any) => {
                                                const config = typeof r.config === 'string' ? JSON.parse(r.config || '{}') : (r.config || {});
                                                return config.jobRoleId === role.id;
                                            });
                                            const linkedModules = rolePolicy ? (typeof rolePolicy.config === 'string' ? JSON.parse(rolePolicy.config || '{}') : (rolePolicy.config || {})).modules || [] : [];

                                            return (
                                                <div key={role.id} className={`flex items-center justify-between p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400">{role.code}</span>
                                                        <span className="font-bold text-xs">{role.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {linkedModules.length > 0 ? (
                                                            <span className={`text-[9px] px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold`}>
                                                                {linkedModules.length} formations
                                                            </span>
                                                        ) : (
                                                            <span className={`text-[9px] ${muted}`}>Non configuré</span>
                                                        )}
                                                        <button
                                                            onClick={() => openModal('POLICY', { type: 'JOBROLE', targetId: role.id, targetName: role.name })}
                                                            className={`p-1 rounded ${input}`}
                                                            title="Configurer"
                                                        >
                                                            <Settings2 size={10} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {jobRoles.length > 8 && (
                                            <p className={`text-center text-[10px] ${muted} mt-2`}>+ {jobRoles.length - 8} autres postes</p>
                                        )}
                                    </div>
                                </div>

                                {/* ═══ SECTION 3: FORMATIONS ONBOARDING OBLIGATOIRES ═══ */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/30' : 'bg-purple-50 border-purple-200'}`}>
                                    <h3 className="font-black text-sm flex items-center gap-2 text-purple-400 mb-3">
                                        <UserCheck size={14} />
                                        Formations Onboarding Obligatoires
                                    </h3>
                                    <p className={`text-[10px] ${muted} mb-4`}>Formations automatiquement assignées aux nouveaux employés</p>

                                    <div className="grid grid-cols-4 gap-2">
                                        {modules.filter(m => m.category === 'ONBOARDING').length === 0 ? (
                                            <div className={`col-span-4 text-center py-4 ${muted}`}>
                                                <BookOpen size={20} className="mx-auto mb-2 opacity-50" />
                                                <p className="text-[10px]">Aucun module Onboarding dans le catalogue</p>
                                            </div>
                                        ) : (
                                            modules.filter(m => m.category === 'ONBOARDING').map((mod: any) => {
                                                const isObligatory = policyRules.some((r: any) => {
                                                    const config = typeof r.config === 'string' ? JSON.parse(r.config || '{}') : (r.config || {});
                                                    return r.type === 'ONBOARDING' && (config.modules || []).includes(mod.id);
                                                });
                                                return (
                                                    <div
                                                        key={mod.id}
                                                        className={`rounded-xl p-3 cursor-pointer transition ${isObligatory
                                                            ? 'bg-purple-500/20 border border-purple-500/50'
                                                            : `${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50' : 'bg-white hover:bg-slate-50'} border border-transparent`
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400">{mod.code}</span>
                                                            {isObligatory && <CheckCircle size={12} className="text-purple-400" />}
                                                        </div>
                                                        <p className="font-bold text-[10px] truncate">{mod.title}</p>
                                                        <p className={`text-[9px] ${muted}`}>{mod.durationHours}h</p>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Quick Action */}
                                    <div className={`mt-4 flex items-center gap-3 p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                        <AlertCircle size={14} className="text-purple-400" />
                                        <p className={`text-[10px] ${muted} flex-1`}>
                                            Les formations onboarding sont automatiquement assignées lors de la création d'un nouvel employé
                                        </p>
                                        <button
                                            onClick={() => openModal('POLICY', { type: 'ONBOARDING' })}
                                            className="px-3 py-1.5 bg-purple-600 text-white rounded-xl text-[9px] font-black"
                                        >
                                            Configurer
                                        </button>
                                    </div>
                                </div>

                                {/* ═══ SECTION 4: PARAMÈTRES GLOBAUX ═══ */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                                    <h3 className="font-black text-sm flex items-center gap-2 text-amber-400 mb-3">
                                        <AlertCircle size={14} />
                                        Paramètres d'Alerte Globaux
                                    </h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className={`rounded-xl p-3 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                            <p className={`text-[10px] uppercase font-black ${muted}`}>Alerte par défaut</p>
                                            <p className="font-bold text-lg text-amber-400">30 <span className="text-xs">jours</span></p>
                                            <p className={`text-[9px] ${muted}`}>avant expiration</p>
                                        </div>
                                        <div className={`rounded-xl p-3 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                            <p className={`text-[10px] uppercase font-black ${muted}`}>Action non-conformité</p>
                                            <p className="font-bold text-sm text-amber-400">Dashboard Alert</p>
                                            <p className={`text-[9px] ${muted}`}>Pas de blocage</p>
                                        </div>
                                        <div className={`rounded-xl p-3 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                            <p className={`text-[10px] uppercase font-black ${muted}`}>Notifications</p>
                                            <p className="font-bold text-sm text-amber-400">Manager + RH</p>
                                            <p className={`text-[9px] ${muted}`}>Email automatique</p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    )
                }

                {/* ═══ TAB: TRAINERS ═══ */}
                {
                    activeTab === 'TRAINERS' && (
                        <div className={`rounded-3xl border p-4 ${card}`}>
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="font-black text-sm flex items-center gap-2">
                                    <GraduationCap size={16} className="text-cyan-400" />
                                    {t.trainers}
                                </h2>
                                <div className="flex items-center gap-2">
                                    {/* Type Filter */}
                                    <select
                                        value={trainersTypeFilter}
                                        onChange={e => setTrainersTypeFilter(e.target.value)}
                                        className={`px-2 py-1.5 rounded-xl border text-[10px] ${input}`}
                                    >
                                        <option value="ALL">Tous les types</option>
                                        <option value="INTERNE">Internes</option>
                                        <option value="EXTERNE">Externes</option>
                                    </select>
                                    {/* View Toggle */}
                                    <div className={`flex rounded-xl p-0.5 ${input}`}>
                                        <button onClick={() => setTrainersViewMode('cards')} className={`p-1.5 rounded-lg transition ${trainersViewMode === 'cards' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Icônes">
                                            <LayoutGrid size={12} />
                                        </button>
                                        <button onClick={() => setTrainersViewMode('list')} className={`p-1.5 rounded-lg transition ${trainersViewMode === 'list' ? 'bg-indigo-600 text-white' : muted}`} title="Vue Liste">
                                            <List size={12} />
                                        </button>
                                    </div>
                                    <button onClick={() => openModal('TRAINER')} className="px-3 py-1.5 bg-indigo-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1">
                                        <Plus size={12} /> {t.addNew}
                                    </button>
                                </div>
                            </div>
                            {(() => {
                                const filteredTrainers = trainersTypeFilter === 'ALL'
                                    ? trainers
                                    : trainers.filter(t => t.type === trainersTypeFilter);
                                return trainersViewMode === 'cards' ? (
                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                                        {filteredTrainers.map(trainer => (
                                            <div
                                                key={trainer.id}
                                                onClick={() => setSelectedTrainer(trainer)}
                                                className={`rounded-2xl border p-4 group cursor-pointer ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700 hover:border-cyan-500/50' : 'bg-white border-slate-200 hover:border-cyan-300'} transition-all`}
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                            {trainer.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <span className="font-bold text-sm block">{trainer.name}</span>
                                                            <span className={`text-[10px] ${muted}`}>{trainer.specialty}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span className={`text-[8px] px-2 py-0.5 rounded-lg ${trainer.type === 'INTERNAL' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                            {trainer.type === 'INTERNAL' ? 'Interne' : 'Externe'}
                                                        </span>
                                                        <span className={`text-[9px] ${muted}`}>
                                                            {trainer._count?.sessions || 0} sessions
                                                        </span>
                                                    </div>
                                                </div>
                                                {/* Qualifications badges */}
                                                {trainer.qualifications && trainer.qualifications.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mb-3">
                                                        {trainer.qualifications.slice(0, 4).map((q: any) => (
                                                            <span key={q.id} className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                                                                {q.trainingModule?.code || 'Module'}
                                                            </span>
                                                        ))}
                                                        {trainer.qualifications.length > 4 && (
                                                            <span className={`text-[8px] px-1.5 py-0.5 rounded ${muted}`}>+{trainer.qualifications.length - 4}</span>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                                                    <button
                                                        title={trainer.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
                                                        onClick={async (e) => {
                                                            e.stopPropagation();
                                                            const newStatus = trainer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                                                            await updateTrainer(trainer.id, { status: newStatus });
                                                            showToast(`Formateur ${newStatus === 'ACTIVE' ? 'activé' : 'désactivé'}`, 'success');
                                                            refreshData();
                                                        }}
                                                        className={`p-1.5 rounded-lg ${trainer.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'}`}
                                                    >
                                                        <Power size={12} />
                                                    </button>
                                                    <button title="Modifier formateur" onClick={(e) => { e.stopPropagation(); openModal('TRAINER', trainer); }} className={`p-1.5 rounded-lg ${input}`}><Edit size={12} /></button>
                                                    <button title="Supprimer formateur" onClick={(e) => { e.stopPropagation(); handleDelete(trainer.id, 'TRAINER'); }} className="p-1.5 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={12} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    /* List View */
                                    <div className={`rounded-xl border overflow-hidden ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                        <table className="w-full">
                                            <thead className={theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}>
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Nom</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Type</th>
                                                    <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Organisation</th>
                                                    <th className="px-3 py-2 text-left text-[9px] font-black uppercase">Certification</th>
                                                    <th className="px-3 py-2 text-center text-[9px] font-black uppercase">Sessions</th>
                                                    <th className="px-3 py-2 text-right text-[9px] font-black uppercase">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800' : 'divide-slate-100'}`}>
                                                {filteredTrainers.map(trainer => (
                                                    <tr key={trainer.id} onClick={() => setSelectedTrainer(trainer)} className="group hover:bg-slate-800/30 transition cursor-pointer">
                                                        <td className="px-3 py-2 font-bold text-sm">{trainer.name}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <span className={`text-[8px] px-2 py-0.5 rounded-lg ${trainer.type === 'INTERNAL' || trainer.type === 'INTERNE' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                                {trainer.type === 'INTERNAL' || trainer.type === 'INTERNE' ? 'Interne' : 'Externe'}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2 text-[10px]">{trainer.organization || '-'}</td>
                                                        <td className="px-3 py-2 text-[10px]">{trainer.certification || trainer.specialty}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <span className="font-bold text-cyan-400">{trainer._count?.sessions || 0}</span>
                                                        </td>
                                                        <td className="px-3 py-2 text-right">
                                                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                                                                <button
                                                                    title={trainer.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
                                                                    onClick={async (e) => {
                                                                        e.stopPropagation();
                                                                        const newStatus = trainer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                                                                        await updateTrainer(trainer.id, { status: newStatus });
                                                                        showToast(`Formateur ${newStatus === 'ACTIVE' ? 'activé' : 'désactivé'}`, 'success');
                                                                        refreshData();
                                                                    }}
                                                                    className={`p-1 rounded-lg ${trainer.status === 'ACTIVE' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'}`}
                                                                >
                                                                    <Power size={10} />
                                                                </button>
                                                                <button title="Edit" onClick={(e) => { e.stopPropagation(); openModal('TRAINER', trainer); }} className={`p-1 rounded-lg ${input}`}><Edit size={10} /></button>
                                                                <button title="Delete" onClick={(e) => { e.stopPropagation(); handleDelete(trainer.id, 'TRAINER'); }} className="p-1 rounded-lg bg-red-500/10 text-red-500"><Trash2 size={10} /></button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            })()}
                        </div>
                    )
                }

                {/* ═══ TAB: ARCHIVES ═══ */}
                {
                    activeTab === 'ARCHIVES' && (() => {
                        // Archive filters state (inline for simplicity)
                        const [archiveFilter, setArchiveFilter] = useState({
                            entityType: 'ALL',
                            action: 'ALL',
                            dateRange: '30', // days
                            search: ''
                        });
                        const [showExportModal, setShowExportModal] = useState(false);
                        const [exportConfig, setExportConfig] = useState({
                            format: 'JSON',
                            entityTypes: ['Agent', 'Company', 'TrainingModule', 'Trainer', 'PolicyRule'],
                            actions: ['CREATE', 'UPDATE', 'DELETE'],
                            dateFrom: '',
                            dateTo: '',
                            includeDetails: true
                        });

                        // Filter logs
                        const filteredLogs = auditLogs.filter((log: any) => {
                            if (archiveFilter.entityType !== 'ALL' && log.entityType !== archiveFilter.entityType) return false;
                            if (archiveFilter.action !== 'ALL' && log.action !== archiveFilter.action) return false;
                            if (archiveFilter.search && !JSON.stringify(log).toLowerCase().includes(archiveFilter.search.toLowerCase())) return false;
                            return true;
                        });

                        // Group logs by month for archive cards
                        const groupedByMonth = auditLogs.reduce((acc: any, log: any) => {
                            const date = new Date(log.createdAt);
                            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                            if (!acc[key]) acc[key] = { count: 0, label: date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) };
                            acc[key].count++;
                            return acc;
                        }, {});

                        // Calculate yearly stats
                        const thisYear = new Date().getFullYear();
                        const yearlyStats = auditLogs.reduce((acc: any, log: any) => {
                            const year = new Date(log.createdAt).getFullYear();
                            if (!acc[year]) acc[year] = 0;
                            acc[year]++;
                            return acc;
                        }, {});

                        return (
                            <div className={`rounded-3xl border p-6 ${card}`}>
                                {/* Header with Actions */}
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className="font-black text-sm flex items-center gap-2">
                                        <Database size={18} className="text-amber-400" />
                                        Journal d'Activités & Archives
                                    </h2>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={async () => {
                                                const logs = await getAuditLogs({ limit: 500 });
                                                setAuditLogs(logs);
                                                const inactive = await getInactiveAgents();
                                                setInactiveAgents(inactive);
                                                showToast('Archives rafraîchies', 'success');
                                            }}
                                            className={`px-3 py-1.5 rounded-3xl text-[9px] font-black flex items-center gap-1 ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}
                                        >
                                            <RefreshCw size={12} /> Rafraîchir
                                        </button>
                                        <button
                                            onClick={() => setShowExportModal(true)}
                                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-3xl text-[9px] font-black flex items-center gap-1"
                                        >
                                            <Save size={12} /> Export Intelligent
                                        </button>
                                    </div>
                                </div>

                                {/* Stats Dashboard */}
                                <div className="grid grid-cols-5 gap-3 mb-6">
                                    <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Total Logs</p>
                                        <p className="text-2xl font-black text-indigo-400">{archiveStats?.totalLogs?.toLocaleString() || auditLogs.length}</p>
                                        <p className={`text-[9px] ${muted}`}>Toutes périodes</p>
                                    </div>
                                    <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-green-500/10 to-emerald-500/5 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Ce mois</p>
                                        <p className="text-2xl font-black text-green-400">
                                            {auditLogs.filter((l: any) => new Date(l.createdAt).getMonth() === new Date().getMonth()).length}
                                        </p>
                                        <p className={`text-[9px] ${muted}`}>{new Date().toLocaleDateString('fr-FR', { month: 'long' })}</p>
                                    </div>
                                    <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Cette année</p>
                                        <p className="text-2xl font-black text-amber-400">{yearlyStats[thisYear] || 0}</p>
                                        <p className={`text-[9px] ${muted}`}>{thisYear}</p>
                                    </div>
                                    <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Sessions</p>
                                        <p className="text-2xl font-black text-cyan-400">{archiveStats?.completedSessions || 0}</p>
                                        <p className={`text-[9px] ${muted}`}>Formations terminées</p>
                                    </div>
                                    <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-gradient-to-br from-slate-500/10 to-slate-500/5 border-slate-500/30' : 'bg-slate-50 border-slate-200'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Inactifs</p>
                                        <p className="text-2xl font-black text-slate-400">{archiveStats?.inactiveAgents || inactiveAgents.length}</p>
                                        <p className={`text-[9px] ${muted}`}>Agents archivés</p>
                                    </div>
                                </div>

                                {/* Filters Bar */}
                                <div className={`flex items-center gap-3 p-3 rounded-2xl mb-4 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                    <Search size={14} className={muted} />
                                    <input
                                        type="text"
                                        placeholder="Rechercher dans les logs..."
                                        className={`flex-1 bg-transparent border-none outline-none text-xs ${theme === 'dark' ? 'placeholder-slate-500' : 'placeholder-slate-400'}`}
                                        value={archiveFilter.search}
                                        onChange={e => setArchiveFilter({ ...archiveFilter, search: e.target.value })}
                                    />
                                    <select
                                        className={`px-2 py-1 rounded-lg text-[10px] font-bold ${input}`}
                                        value={archiveFilter.entityType}
                                        onChange={e => setArchiveFilter({ ...archiveFilter, entityType: e.target.value })}
                                    >
                                        <option value="ALL">Tous les types</option>
                                        <option value="Agent">👤 Agent</option>
                                        <option value="Company">🏢 Company</option>
                                        <option value="TrainingModule">📚 Module</option>
                                        <option value="Trainer">🎓 Trainer</option>
                                        <option value="PolicyRule">⚙️ Policy</option>
                                        <option value="JobRole">💼 JobRole</option>
                                    </select>
                                    <select
                                        className={`px-2 py-1 rounded-lg text-[10px] font-bold ${input}`}
                                        value={archiveFilter.action}
                                        onChange={e => setArchiveFilter({ ...archiveFilter, action: e.target.value })}
                                    >
                                        <option value="ALL">Toutes les actions</option>
                                        <option value="CREATE">✅ CREATE</option>
                                        <option value="UPDATE">📝 UPDATE</option>
                                        <option value="DELETE">🗑️ DELETE</option>
                                    </select>
                                </div>

                                {/* Two Column Layout: Journal + Monthly Archives */}
                                <div className="grid grid-cols-3 gap-4">
                                    {/* Main Journal */}
                                    <div className={`col-span-2 rounded-2xl border p-4 ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-200'}`}>
                                        <h3 className="font-black text-sm mb-3 flex items-center gap-2">
                                            <Archive size={14} className="text-indigo-400" />
                                            Journal en Temps Réel
                                            <span className={`text-[9px] px-2 py-0.5 rounded-full ${theme === 'dark' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                                                {filteredLogs.length} entrées
                                            </span>
                                        </h3>
                                        <div className="max-h-96 overflow-y-auto space-y-2">
                                            {filteredLogs.length === 0 ? (
                                                <div className={`text-center py-8 ${muted}`}>
                                                    <Archive size={32} className="mx-auto mb-2 opacity-50" />
                                                    <p className="text-sm font-bold">Aucun log trouvé</p>
                                                    <p className="text-[10px]">Cliquez sur "Rafraîchir" pour charger</p>
                                                </div>
                                            ) : (
                                                filteredLogs.slice(0, 100).map((log: any) => (
                                                    <div key={log.id} className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-slate-900/50 hover:bg-slate-900' : 'bg-slate-50 hover:bg-slate-100'} transition group`}>
                                                        <div className="flex items-center justify-between mb-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${log.action === 'CREATE' ? 'bg-green-500/20 text-green-400' :
                                                                        log.action === 'UPDATE' ? 'bg-blue-500/20 text-blue-400' :
                                                                            log.action === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                                                                                'bg-slate-500/20 text-slate-400'
                                                                    }`}>{log.action}</span>
                                                                <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${log.entityType === 'Agent' ? 'bg-purple-500/20 text-purple-400' :
                                                                        log.entityType === 'Company' ? 'bg-blue-500/20 text-blue-400' :
                                                                            log.entityType === 'TrainingModule' ? 'bg-emerald-500/20 text-emerald-400' :
                                                                                'bg-amber-500/20 text-amber-400'
                                                                    }`}>{log.entityType}</span>
                                                                <span className="text-[10px] font-bold">{log.userName || 'Système'}</span>
                                                            </div>
                                                            <span className={`text-[9px] font-mono ${muted}`}>
                                                                {new Date(log.createdAt).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        {/* Details if available */}
                                                        {log.changes && (
                                                            <div className={`mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} text-[9px] font-mono opacity-0 group-hover:opacity-100 transition`}>
                                                                <pre className="whitespace-pre-wrap max-h-20 overflow-y-auto">{log.changes}</pre>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    {/* Monthly Archives Sidebar */}
                                    <div className="space-y-4">
                                        {/* Archives by Month */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                                            <h3 className="font-black text-sm text-amber-400 mb-3 flex items-center gap-2">
                                                <Archive size={14} /> Archives Mensuelles
                                            </h3>
                                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                                {Object.entries(groupedByMonth).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12).map(([key, data]: [string, any]) => (
                                                    <div key={key} className={`flex items-center justify-between p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                                        <span className="text-[10px] font-bold capitalize">{data.label}</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400`}>{data.count}</span>
                                                            <button className={`p-1 rounded ${input}`} title="Télécharger">
                                                                <Save size={10} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Yearly Stats */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-indigo-50 border-indigo-200'}`}>
                                            <h3 className="font-black text-sm text-indigo-400 mb-3 flex items-center gap-2">
                                                <TrendingUp size={14} /> Statistiques Annuelles
                                            </h3>
                                            <div className="space-y-2">
                                                {Object.entries(yearlyStats).sort((a, b) => Number(b[0]) - Number(a[0])).map(([year, count]: [string, any]) => (
                                                    <div key={year} className={`flex items-center justify-between p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                                        <span className="text-[10px] font-bold">{year}</span>
                                                        <span className={`text-[10px] px-2 py-0.5 rounded font-black bg-indigo-500/20 text-indigo-400`}>{count} logs</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Inactive Agents Card */}
                                        {inactiveAgents.length > 0 && (
                                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-slate-500/10 border-slate-500/30' : 'bg-slate-50 border-slate-200'}`}>
                                                <h3 className="font-black text-sm text-slate-400 mb-3 flex items-center gap-2">
                                                    <Users size={14} /> Agents Inactifs
                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-500/20">{inactiveAgents.length}</span>
                                                </h3>
                                                <div className="space-y-1 max-h-32 overflow-y-auto">
                                                    {inactiveAgents.slice(0, 5).map((agent: any) => (
                                                        <div key={agent.id} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-800/30">
                                                            <span className="text-[10px] font-bold">{agent.firstName} {agent.lastName}</span>
                                                            <span className={`text-[8px] px-1 py-0.5 rounded bg-orange-500/20 text-orange-400`}>{agent.status}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Export Modal */}
                                {showExportModal && (
                                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                                        <div className={`w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden ${theme === 'dark' ? 'bg-slate-900 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                                            <div className={`px-6 py-4 flex items-center justify-between border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                                        <Save size={20} className="text-emerald-400" />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-black">Export Intelligent</h3>
                                                        <p className={`text-[10px] ${muted}`}>Personnalisez votre export</p>
                                                    </div>
                                                </div>
                                                <button onClick={() => setShowExportModal(false)} className={`p-2 rounded-full ${input}`}><X size={16} /></button>
                                            </div>
                                            <div className="p-6 space-y-4">
                                                {/* Format */}
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Format d'export</label>
                                                    <div className="flex gap-2 mt-2">
                                                        {['JSON', 'CSV', 'Excel'].map(fmt => (
                                                            <button
                                                                key={fmt}
                                                                onClick={() => setExportConfig({ ...exportConfig, format: fmt })}
                                                                className={`px-4 py-2 rounded-xl text-[10px] font-black transition ${exportConfig.format === fmt
                                                                        ? 'bg-emerald-600 text-white'
                                                                        : `${theme === 'dark' ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'}`
                                                                    }`}
                                                            >
                                                                {fmt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                {/* Entity Types */}
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Types d'entités à inclure</label>
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        {['Agent', 'Company', 'TrainingModule', 'Trainer', 'PolicyRule', 'JobRole'].map(type => (
                                                            <label key={type} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-[10px] font-bold ${exportConfig.entityTypes.includes(type)
                                                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                                                                    : `${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} border border-transparent`
                                                                }`}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={exportConfig.entityTypes.includes(type)}
                                                                    onChange={e => {
                                                                        if (e.target.checked) {
                                                                            setExportConfig({ ...exportConfig, entityTypes: [...exportConfig.entityTypes, type] });
                                                                        } else {
                                                                            setExportConfig({ ...exportConfig, entityTypes: exportConfig.entityTypes.filter(t => t !== type) });
                                                                        }
                                                                    }}
                                                                    className="w-3 h-3"
                                                                />
                                                                {type}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                                {/* Actions */}
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Types d'actions</label>
                                                    <div className="flex gap-2 mt-2">
                                                        {['CREATE', 'UPDATE', 'DELETE'].map(action => (
                                                            <label key={action} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer text-[10px] font-bold ${exportConfig.actions.includes(action)
                                                                    ? action === 'CREATE' ? 'bg-green-500/20 text-green-400 border border-green-500/50' :
                                                                        action === 'UPDATE' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' :
                                                                            'bg-red-500/20 text-red-400 border border-red-500/50'
                                                                    : `${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} border border-transparent`
                                                                }`}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={exportConfig.actions.includes(action)}
                                                                    onChange={e => {
                                                                        if (e.target.checked) {
                                                                            setExportConfig({ ...exportConfig, actions: [...exportConfig.actions, action] });
                                                                        } else {
                                                                            setExportConfig({ ...exportConfig, actions: exportConfig.actions.filter(a => a !== action) });
                                                                        }
                                                                    }}
                                                                    className="w-3 h-3"
                                                                />
                                                                {action}
                                                            </label>
                                                        ))}
                                                    </div>
                                                </div>
                                                {/* Date Range */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Date début</label>
                                                        <input
                                                            type="date"
                                                            className={`w-full mt-1 px-3 py-2 rounded-xl border ${input}`}
                                                            value={exportConfig.dateFrom}
                                                            onChange={e => setExportConfig({ ...exportConfig, dateFrom: e.target.value })}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className={`text-[10px] font-black uppercase ${muted}`}>Date fin</label>
                                                        <input
                                                            type="date"
                                                            className={`w-full mt-1 px-3 py-2 rounded-xl border ${input}`}
                                                            value={exportConfig.dateTo}
                                                            onChange={e => setExportConfig({ ...exportConfig, dateTo: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                                {/* Include Details */}
                                                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30">
                                                    <div>
                                                        <p className="font-bold text-sm">Inclure les détails</p>
                                                        <p className={`text-[10px] ${muted}`}>Avant/Après pour UPDATE</p>
                                                    </div>
                                                    <button
                                                        onClick={() => setExportConfig({ ...exportConfig, includeDetails: !exportConfig.includeDetails })}
                                                        className={`relative w-12 h-6 rounded-full transition ${exportConfig.includeDetails ? 'bg-emerald-500' : 'bg-slate-600'}`}
                                                    >
                                                        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${exportConfig.includeDetails ? 'left-7' : 'left-1'}`} />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className={`px-6 py-4 flex justify-between items-center border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                                <p className={`text-[10px] ${muted}`}>
                                                    {filteredLogs.length} logs correspondants
                                                </p>
                                                <div className="flex gap-2">
                                                    <button onClick={() => setShowExportModal(false)} className={`px-4 py-2 rounded-xl text-[10px] font-black ${muted}`}>Annuler</button>
                                                    <button
                                                        onClick={() => {
                                                            // Generate export
                                                            const data = filteredLogs.filter((log: any) => {
                                                                if (!exportConfig.entityTypes.includes(log.entityType)) return false;
                                                                if (!exportConfig.actions.includes(log.action)) return false;
                                                                return true;
                                                            });
                                                            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                                                            const url = URL.createObjectURL(blob);
                                                            const a = document.createElement('a');
                                                            a.href = url;
                                                            a.download = `safeequip_audit_${new Date().toISOString().split('T')[0]}.${exportConfig.format.toLowerCase()}`;
                                                            a.click();
                                                            setShowExportModal(false);
                                                            showToast('Export téléchargé!', 'success');
                                                        }}
                                                        className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-black flex items-center gap-2"
                                                    >
                                                        <Save size={12} /> Exporter
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })()
                }
            </main >

            {/* ═══ MODAL ═══ */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className={`rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden ${card}`}>
                            <div className="px-6 py-4 flex justify-between items-center border-b border-slate-700/50">
                                <h3 className="font-black text-lg">{currentItem.id ? 'Modifier' : 'Ajouter'} {editingType}</h3>
                                <button onClick={() => setIsModalOpen(false)} className={`p-2 rounded-full ${input}`}><X size={16} /></button>
                            </div>

                            <div className="p-6 space-y-4">
                                {editingType === 'COMPANY' && (
                                    <>
                                        {/* Nom de l'entreprise */}
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Nom de l'Entreprise</label>
                                            <input
                                                className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                value={currentItem.name || ''}
                                                onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })}
                                                placeholder="Ex: EPS Contractors"
                                            />
                                        </div>

                                        {/* Département de Rattachement */}
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Département de Rattachement</label>
                                            <select
                                                className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                value={currentItem.parentDepartmentId || ''}
                                                onChange={e => setCurrentItem({ ...currentItem, parentDepartmentId: e.target.value || null })}
                                                title="Sélectionner le département"
                                            >
                                                <option value="">-- Choisir un département --</option>
                                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                            </select>
                                        </div>

                                        {/* Capacité RH - TRÈS IMPORTANT */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-purple-500/10 border-purple-500/30' : 'bg-purple-50 border-purple-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-purple-400 flex items-center gap-2`}>
                                                <Users size={12} /> Capacité Ressources Humaines
                                            </label>
                                            <p className={`text-[9px] ${muted} mt-1`}>Nombre d'employés que ce contractor peut fournir</p>
                                            <input
                                                type="number"
                                                className={`w-full mt-2 px-4 py-3 rounded-2xl border ${input} text-xl font-black text-center`}
                                                value={currentItem.hrCapacity || 0}
                                                onChange={e => setCurrentItem({ ...currentItem, hrCapacity: Number(e.target.value) })}
                                                placeholder="0"
                                                min={0}
                                            />
                                        </div>

                                        {/* Contact */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Personne de Contact</label>
                                                <input
                                                    className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                    value={currentItem.contactPerson || ''}
                                                    onChange={e => setCurrentItem({ ...currentItem, contactPerson: e.target.value })}
                                                    placeholder="Nom du manager"
                                                />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Email</label>
                                                <input
                                                    type="email"
                                                    className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                    value={currentItem.email || ''}
                                                    onChange={e => setCurrentItem({ ...currentItem, email: e.target.value })}
                                                    placeholder="contact@entreprise.com"
                                                />
                                            </div>
                                        </div>

                                        {/* Sous-Départements & Équipes - pour traçabilité AssetForce */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                            <div className="flex items-center justify-between mb-3">
                                                <label className={`text-[10px] font-black uppercase text-cyan-400 flex items-center gap-2`}>
                                                    <Building2 size={12} /> Structure Organisationnelle
                                                </label>
                                            </div>
                                            <p className={`text-[9px] ${muted} mb-4`}>Déclarez les sous-départements et équipes pour la traçabilité AssetForce</p>

                                            {/* Sous-Départements dynamiques */}
                                            <div className="mb-4">
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className={`text-[9px] font-black uppercase ${muted}`}>Sous-Départements</span>
                                                    <button type="button" onClick={() => setCurrentItem({ ...currentItem, subDepartments: [...(currentItem.subDepartments || []), { name: '', responsable: '' }] })} className="px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded-lg text-[9px] font-black flex items-center gap-1 hover:bg-cyan-500/30">
                                                        <Plus size={10} /> Ajouter
                                                    </button>
                                                </div>
                                                {(currentItem.subDepartments || []).length === 0 ? (
                                                    <div className={`text-center py-3 rounded-xl border border-dashed ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                                                        <p className={`text-[9px] ${muted}`}>Aucun sous-département. Cliquez + Ajouter</p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {(currentItem.subDepartments || []).map((dept: any, idx: number) => (
                                                            <div key={idx} className={`flex items-center gap-2 p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
                                                                <span className="text-[9px] font-bold text-cyan-400 w-6">{idx + 1}.</span>
                                                                <input className={`flex-1 px-2 py-1.5 rounded-lg border text-[10px] ${input}`} value={dept.name || ''} onChange={e => { const u = [...(currentItem.subDepartments || [])]; u[idx] = { ...u[idx], name: e.target.value }; setCurrentItem({ ...currentItem, subDepartments: u }); }} placeholder="Nom du sous-département" />
                                                                <input className={`w-28 px-2 py-1.5 rounded-lg border text-[10px] ${input}`} value={dept.responsable || ''} onChange={e => { const u = [...(currentItem.subDepartments || [])]; u[idx] = { ...u[idx], responsable: e.target.value }; setCurrentItem({ ...currentItem, subDepartments: u }); }} placeholder="Responsable" />
                                                                <button type="button" onClick={() => setCurrentItem({ ...currentItem, subDepartments: (currentItem.subDepartments || []).filter((_: any, i: number) => i !== idx) })} className="p-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"><Trash2 size={10} /></button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Équipes dynamiques */}
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className={`text-[9px] font-black uppercase ${muted}`}>Équipes</span>
                                                    <button type="button" onClick={() => setCurrentItem({ ...currentItem, teamsList: [...(currentItem.teamsList || []), { name: '', shift: 'JOUR', effectif: 0 }] })} className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-[9px] font-black flex items-center gap-1 hover:bg-purple-500/30">
                                                        <Plus size={10} /> Ajouter
                                                    </button>
                                                </div>
                                                {(currentItem.teamsList || []).length === 0 ? (
                                                    <div className={`text-center py-3 rounded-xl border border-dashed ${theme === 'dark' ? 'border-slate-600' : 'border-slate-300'}`}>
                                                        <p className={`text-[9px] ${muted}`}>Aucune équipe. Cliquez + Ajouter</p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {(currentItem.teamsList || []).map((team: any, idx: number) => (
                                                            <div key={idx} className={`flex items-center gap-2 p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
                                                                <span className="text-[9px] font-bold text-purple-400 w-6">{idx + 1}.</span>
                                                                <input className={`flex-1 px-2 py-1.5 rounded-lg border text-[10px] ${input}`} value={team.name || ''} onChange={e => { const u = [...(currentItem.teamsList || [])]; u[idx] = { ...u[idx], name: e.target.value }; setCurrentItem({ ...currentItem, teamsList: u }); }} placeholder="Nom de l'équipe" />
                                                                <select className={`w-20 px-1 py-1.5 rounded-lg border text-[10px] ${input}`} value={team.shift || 'JOUR'} onChange={e => { const u = [...(currentItem.teamsList || [])]; u[idx] = { ...u[idx], shift: e.target.value }; setCurrentItem({ ...currentItem, teamsList: u }); }} title="Shift">
                                                                    <option value="JOUR">Jour</option>
                                                                    <option value="NUIT">Nuit</option>
                                                                    <option value="MIXTE">Mixte</option>
                                                                </select>
                                                                <input type="number" className={`w-14 px-1 py-1.5 rounded-lg border text-[10px] text-center ${input}`} value={team.effectif || 0} onChange={e => { const u = [...(currentItem.teamsList || [])]; u[idx] = { ...u[idx], effectif: Number(e.target.value) }; setCurrentItem({ ...currentItem, teamsList: u }); }} placeholder="Eff." min={0} />
                                                                <button type="button" onClick={() => setCurrentItem({ ...currentItem, teamsList: (currentItem.teamsList || []).filter((_: any, i: number) => i !== idx) })} className="p-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"><Trash2 size={10} /></button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}



                                {editingType === 'DEPT' && (
                                    <>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.name || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Manager</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.manager || ''} onChange={e => setCurrentItem({ ...currentItem, manager: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Budget ($)</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.budget || 0} onChange={e => setCurrentItem({ ...currentItem, budget: Number(e.target.value) })} />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {editingType === 'PERSON' && (
                                    <>
                                        {/* Identité */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-purple-500/10 border-purple-500/30' : 'bg-purple-50 border-purple-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-purple-400 flex items-center gap-2 mb-3`}>
                                                <Users size={12} /> Identité
                                            </label>
                                            <div className="grid grid-cols-2 gap-4 mb-3">
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Prénom</label>
                                                    <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.firstName || ''} onChange={e => setCurrentItem({ ...currentItem, firstName: e.target.value })} placeholder="Jean" />
                                                </div>
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                                    <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.lastName || ''} onChange={e => setCurrentItem({ ...currentItem, lastName: e.target.value })} placeholder="Kalubi" />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Matricule</label>
                                                    <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} font-mono uppercase`} value={currentItem.matricule || ''} onChange={e => setCurrentItem({ ...currentItem, matricule: e.target.value })} placeholder="EMP-001" />
                                                </div>
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Date d'Embauche</label>
                                                    <input type="date" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.hireDate || ''} onChange={e => setCurrentItem({ ...currentItem, hireDate: e.target.value })} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Contact */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-blue-400 flex items-center gap-2 mb-3`}>
                                                <Mail size={12} /> Contact
                                            </label>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Email</label>
                                                    <input type="email" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.email || ''} onChange={e => setCurrentItem({ ...currentItem, email: e.target.value })} placeholder="jean.kalubi@company.cd" />
                                                </div>
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Téléphone</label>
                                                    <input type="tel" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.phone || ''} onChange={e => setCurrentItem({ ...currentItem, phone: e.target.value })} placeholder="+243 XXX XXX XXX" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Affectation */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-cyan-400 flex items-center gap-2 mb-3`}>
                                                <Building2 size={12} /> Affectation & Traçabilité
                                            </label>
                                            <div className="grid grid-cols-2 gap-4 mb-3">
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Entreprise</label>
                                                    <select title="Sélectionner l'entreprise" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.companyId || ''} onChange={e => setCurrentItem({ ...currentItem, companyId: e.target.value })}>
                                                        <option value="">-- Choisir --</option>
                                                        {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Département</label>
                                                    <select title="Sélectionner le département" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.deptId || ''} onChange={e => setCurrentItem({ ...currentItem, deptId: e.target.value })}>
                                                        <option value="">-- Choisir --</option>
                                                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Section / Équipe</label>
                                                    <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.teamName || currentItem.team?.name || ''} onChange={e => setCurrentItem({ ...currentItem, teamName: e.target.value })} placeholder="Ex: Équipe Alpha, Shift Jour" readOnly />
                                                </div>
                                                <div>
                                                    <label className={`text-[10px] font-black uppercase ${muted}`}>Job Role</label>
                                                    <select title="Sélectionner le poste" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.jobRoleId || ''} onChange={e => setCurrentItem({ ...currentItem, jobRoleId: e.target.value || null })}>
                                                        <option value="">-- Aucun --</option>
                                                        {jobRoles.map(r => (
                                                            <option key={r.id} value={r.id}>{r.code} - {r.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Hiérarchie & Statut */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Manager (Reports To)</label>
                                                <select title="Sélectionner le manager" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.managerId || ''} onChange={e => setCurrentItem({ ...currentItem, managerId: e.target.value || null })}>
                                                    <option value="">-- Aucun (Top Level) --</option>
                                                    {people.filter(p => p.id !== currentItem.id).map(p => (
                                                        <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.matricule})</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Statut</label>
                                                <select title="Sélectionner le statut" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.status || 'ACTIVE'} onChange={e => setCurrentItem({ ...currentItem, status: e.target.value })}>
                                                    <option value="ACTIVE">✅ Actif</option>
                                                    <option value="INACTIVE">⏸️ Inactif</option>
                                                    <option value="ON_LEAVE">🏖️ En congé</option>
                                                    <option value="TERMINATED">❌ Terminé</option>
                                                </select>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {editingType === 'JOBROLE' && (
                                    <>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Code</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} font-mono uppercase`} value={currentItem.code || ''} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} placeholder="OPR-001" />
                                            </div>
                                            <div className="col-span-2">
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Nom du Rôle</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.name || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })} placeholder="Pan Filter Operator" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Département</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.department || ''} onChange={e => setCurrentItem({ ...currentItem, department: e.target.value })} placeholder="COBALT PROCESS" />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Section</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.section || ''} onChange={e => setCurrentItem({ ...currentItem, section: e.target.value })} placeholder="FILTRATION" />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Niveau de Responsabilité</label>
                                                <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.responsibilityLevel || 'TEAM'} onChange={e => setCurrentItem({ ...currentItem, responsibilityLevel: e.target.value })}>
                                                    <option value="TEAM">TEAM (Équipe)</option>
                                                    <option value="DEPT">DEPT (Département)</option>
                                                    <option value="COMPANY">COMPANY (Entreprise)</option>
                                                    <option value="EXECUTIVE">EXECUTIVE (Direction)</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Niveau d'Approbation (0-5)</label>
                                                <input type="number" min="0" max="5" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.approvalLevel || 0} onChange={e => setCurrentItem({ ...currentItem, approvalLevel: Number(e.target.value) })} />
                                            </div>
                                        </div>
                                        <div className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-amber-50 border border-amber-200'}`}>
                                            <p className={`text-[10px] ${muted} flex items-center gap-2`}>
                                                <AlertCircle size={12} className="text-amber-400" />
                                                Les formations requises seront configurées après création du rôle.
                                            </p>
                                        </div>
                                    </>
                                )}

                                {editingType === 'MODULE' && (
                                    <>
                                        <div className="grid grid-cols-4 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Code</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} font-mono uppercase`} value={currentItem.code || ''} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} />
                                            </div>
                                            <div className="col-span-3">
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Titre</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.title || ''} onChange={e => setCurrentItem({ ...currentItem, title: e.target.value })} />
                                            </div>
                                        </div>
                                        {/* Category */}
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Catégorie</label>
                                            <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.category || 'HSE'} onChange={e => setCurrentItem({ ...currentItem, category: e.target.value })}>
                                                <option value="ONBOARDING">🎓 Onboarding</option>
                                                <option value="HSE">🛡️ HSE (Health Safety Environment)</option>
                                                <option value="VME">🚧 VME (Véhicules & Matériels)</option>
                                                <option value="TECHNICAL">⚙️ Technical</option>
                                                <option value="COMPUTER">💻 Computer / IT</option>
                                                <option value="DEVELOPMENT">📈 Development</option>
                                            </select>
                                        </div>
                                        <div className="grid grid-cols-4 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Durée (h)</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.durationHours || ''} onChange={e => setCurrentItem({ ...currentItem, durationHours: Number(e.target.value) })} />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Validité (mois)</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.validityMonths || ''} onChange={e => setCurrentItem({ ...currentItem, validityMonths: Number(e.target.value) })} />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Coût ($)</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.costPerSession || ''} onChange={e => setCurrentItem({ ...currentItem, costPerSession: Number(e.target.value) })} />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Capacité Max</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.maxCapacity || 20} onChange={e => setCurrentItem({ ...currentItem, maxCapacity: Number(e.target.value) })} placeholder="20" />
                                            </div>
                                        </div>
                                    </>
                                )}

                                {editingType === 'TRAINER' && (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Prénom</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.firstName || ''} onChange={e => setCurrentItem({ ...currentItem, firstName: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Nom</label>
                                                <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.lastName || ''} onChange={e => setCurrentItem({ ...currentItem, lastName: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Type</label>
                                                <select className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.type || 'INTERNAL'} onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}>
                                                    <option value="INTERNAL">🏢 Interne</option>
                                                    <option value="EXTERNAL">🌐 Externe</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Heures Max/Semaine</label>
                                                <input type="number" className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.maxHoursPerWeek || 40} onChange={e => setCurrentItem({ ...currentItem, maxHoursPerWeek: Number(e.target.value) })} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Organisation</label>
                                            <input className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`} value={currentItem.organization || ''} onChange={e => setCurrentItem({ ...currentItem, organization: e.target.value })} placeholder="Nom de l'organisation" />
                                        </div>

                                        {/* Spécialités Multi-Select (basé sur catégories de cours) */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-amber-400 flex items-center gap-2`}>
                                                <Briefcase size={12} /> Spécialités (Catégories de cours)
                                            </label>
                                            <p className={`text-[9px] ${muted} mt-1 mb-3`}>Sélectionnez les domaines d'expertise du formateur</p>
                                            <div className="flex flex-wrap gap-2">
                                                {['HSE', 'VME', 'TECHNICAL', 'COMPUTER', 'DEVELOPMENT', 'ONBOARDING'].map(cat => (
                                                    <label key={cat} className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition ${(currentItem.specializations || []).includes(cat)
                                                        ? 'bg-amber-500/30 border border-amber-500/50 text-amber-300'
                                                        : `${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50' : 'bg-white hover:bg-slate-50'} border border-transparent`
                                                        }`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={(currentItem.specializations || []).includes(cat)}
                                                            onChange={e => {
                                                                const specs = currentItem.specializations || [];
                                                                if (e.target.checked) {
                                                                    setCurrentItem({ ...currentItem, specializations: [...specs, cat] });
                                                                } else {
                                                                    setCurrentItem({
                                                                        ...currentItem, specializations: specs.filter((s: string) => s !== cat), linkedModuleIds: (currentItem.linkedModuleIds || []).filter((id: string) => {
                                                                            const mod = modules.find(m => m.id === id);
                                                                            return mod && (currentItem.specializations || []).filter((sp: string) => sp !== cat).includes(mod.category);
                                                                        })
                                                                    });
                                                                }
                                                            }}
                                                            className="w-4 h-4 rounded text-amber-500"
                                                        />
                                                        <span className="text-xs font-bold">{cat === 'COMPUTER' ? 'Informatique' : cat === 'TECHNICAL' ? 'Technique' : cat === 'DEVELOPMENT' ? 'Développement' : cat}</span>
                                                    </label>
                                                ))}
                                            </div>
                                            {(currentItem.specializations || []).length > 0 && (
                                                <p className={`text-[10px] mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} text-amber-400 font-bold`}>
                                                    {(currentItem.specializations || []).length} spécialité(s) sélectionnée(s)
                                                </p>
                                            )}
                                        </div>

                                        {/* Certifications Multi-Select */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-emerald-50 border-emerald-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-emerald-400 flex items-center gap-2`}>
                                                <Award size={12} /> Certifications
                                            </label>
                                            <p className={`text-[9px] ${muted} mt-1 mb-3`}>Sélectionnez les certifications du formateur</p>
                                            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                                                {[
                                                    'VME Level 1', 'VME Level 2', 'VME Level 3',
                                                    'NEBOSH IGC', 'IOSH Managing Safely', 'First Aid Instructor',
                                                    'ISO 45001 Lead Auditor', 'ISO 14001 Lead Auditor',
                                                    'Microsoft Certified Trainer', 'SAP Certified Trainer',
                                                    'PMP Trainer', 'Agile/Scrum Master',
                                                    'Heavy Equipment Instructor', 'Electrical Safety Trainer',
                                                    'Explosives Handler Trainer', 'Emergency Response Instructor'
                                                ].map(cert => (
                                                    <label key={cert} className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer transition ${(currentItem.certifications || []).includes(cert)
                                                        ? 'bg-emerald-500/30 border border-emerald-500/50 text-emerald-300'
                                                        : `${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50' : 'bg-white hover:bg-slate-50'} border border-transparent`
                                                        }`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={(currentItem.certifications || []).includes(cert)}
                                                            onChange={e => {
                                                                const certs = currentItem.certifications || [];
                                                                if (e.target.checked) {
                                                                    setCurrentItem({ ...currentItem, certifications: [...certs, cert] });
                                                                } else {
                                                                    setCurrentItem({ ...currentItem, certifications: certs.filter((c: string) => c !== cert) });
                                                                }
                                                            }}
                                                            className="w-4 h-4 rounded text-emerald-500"
                                                        />
                                                        <span className="text-[10px] font-bold truncate">{cert}</span>
                                                    </label>
                                                ))}
                                            </div>
                                            {(currentItem.certifications || []).length > 0 && (
                                                <p className={`text-[10px] mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} text-emerald-400 font-bold`}>
                                                    {(currentItem.certifications || []).length} certification(s) sélectionnée(s)
                                                </p>
                                            )}
                                        </div>

                                        {/* Cours Internes Liés - Filtré par Spécialités */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-cyan-400 flex items-center gap-2`}>
                                                <BookOpen size={12} /> Cours Internes Liés (définit la capacité)
                                            </label>
                                            <p className={`text-[9px] ${muted} mt-1 mb-3`}>
                                                {(currentItem.specializations || []).length === 0
                                                    ? '⚠️ Sélectionnez d\'abord des spécialités pour voir les cours disponibles'
                                                    : 'Cours disponibles selon vos spécialités sélectionnées'}
                                            </p>
                                            {(currentItem.specializations || []).length === 0 ? (
                                                <div className={`text-center py-4 ${muted}`}>
                                                    <AlertCircle size={24} className="mx-auto mb-2 opacity-50" />
                                                    <p className="text-[10px]">Aucune spécialité sélectionnée</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                                        {modules
                                                            .filter(mod => (currentItem.specializations || []).includes(mod.category))
                                                            .map(mod => (
                                                                <label key={mod.id} className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer transition ${(currentItem.linkedModuleIds || []).includes(mod.id)
                                                                    ? 'bg-cyan-500/20 border border-cyan-500/50'
                                                                    : `${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50' : 'bg-white hover:bg-slate-50'} border border-transparent`
                                                                    }`}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={(currentItem.linkedModuleIds || []).includes(mod.id)}
                                                                        onChange={e => {
                                                                            const ids = currentItem.linkedModuleIds || [];
                                                                            if (e.target.checked) {
                                                                                setCurrentItem({ ...currentItem, linkedModuleIds: [...ids, mod.id] });
                                                                            } else {
                                                                                setCurrentItem({ ...currentItem, linkedModuleIds: ids.filter((id: string) => id !== mod.id) });
                                                                            }
                                                                        }}
                                                                        className="w-4 h-4 rounded text-cyan-500"
                                                                    />
                                                                    <span className={`text-[8px] font-mono font-black px-1 py-0.5 rounded ${mod.category === 'HSE' ? 'bg-red-500/20 text-red-400' :
                                                                        mod.category === 'VME' ? 'bg-orange-500/20 text-orange-400' :
                                                                            mod.category === 'COMPUTER' ? 'bg-purple-500/20 text-purple-400' :
                                                                                mod.category === 'TECHNICAL' ? 'bg-blue-500/20 text-blue-400' :
                                                                                    'bg-cyan-500/20 text-cyan-400'
                                                                        }`}>{mod.code}</span>
                                                                    <span className="text-[10px] truncate flex-1">{mod.title}</span>
                                                                </label>
                                                            ))}
                                                    </div>
                                                    {(currentItem.linkedModuleIds || []).length > 0 && (
                                                        <p className={`text-[10px] mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} text-cyan-400 font-bold`}>
                                                            {(currentItem.linkedModuleIds || []).length} cours sélectionnés
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </>
                                )}

                                {/* ═══ POLICY FORM ═══ */}
                                {editingType === 'POLICY' && (
                                    <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Type de Règle</label>
                                                <select
                                                    className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                    value={currentItem.type || 'ROUTINE'}
                                                    onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}
                                                >
                                                    <option value="ROUTINE">🔄 Recyclage périodique</option>
                                                    <option value="VALIDITY">📅 Validité certification</option>
                                                    <option value="JOBROLE">👔 Obligation par poste</option>
                                                    <option value="ONBOARDING">👤 Formation d'intégration</option>
                                                    <option value="NOTIFICATION">🔔 Notification</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className={`text-[10px] font-black uppercase ${muted}`}>Code Unique</label>
                                                <input
                                                    className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                    value={currentItem.code || ''}
                                                    onChange={e => setCurrentItem({ ...currentItem, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })}
                                                    placeholder="RECYCLE_HSE_ANNUAL"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Nom de la Règle</label>
                                            <input
                                                className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input}`}
                                                value={currentItem.name || ''}
                                                onChange={e => setCurrentItem({ ...currentItem, name: e.target.value })}
                                                placeholder="Recyclage annuel HSE"
                                            />
                                        </div>
                                        <div>
                                            <label className={`text-[10px] font-black uppercase ${muted}`}>Description</label>
                                            <textarea
                                                className={`w-full mt-1 px-4 py-3 rounded-2xl border ${input} h-20 resize-none`}
                                                value={currentItem.description || ''}
                                                onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                                                placeholder="Description de la règle..."
                                            />
                                        </div>

                                        {/* Configuration selon le type */}
                                        {(currentItem.type === 'ROUTINE' || currentItem.type === 'VALIDITY' || !currentItem.type) && (
                                            <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'}`}>
                                                <label className={`text-[10px] font-black uppercase text-green-400 flex items-center gap-2 mb-3`}>
                                                    <RefreshCw size={12} /> Configuration Recyclage
                                                </label>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className={`text-[10px] font-black ${muted}`}>Fréquence</label>
                                                        <select
                                                            className={`w-full mt-1 px-4 py-2 rounded-xl border ${input}`}
                                                            value={currentItem.frequency || 'ANNUAL'}
                                                            onChange={e => setCurrentItem({ ...currentItem, frequency: e.target.value })}
                                                        >
                                                            <option value="QUARTERLY">Trimestriel (3 mois)</option>
                                                            <option value="BIANNUAL">Semestriel (6 mois)</option>
                                                            <option value="ANNUAL">Annuel (12 mois)</option>
                                                            <option value="BIENNIAL">Bisannuel (24 mois)</option>
                                                            <option value="TRIENNIAL">Triennal (36 mois)</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className={`text-[10px] font-black ${muted}`}>Alerte (jours avant)</label>
                                                        <input
                                                            type="number"
                                                            className={`w-full mt-1 px-4 py-2 rounded-xl border ${input}`}
                                                            value={currentItem.alertDays || 30}
                                                            onChange={e => setCurrentItem({ ...currentItem, alertDays: Number(e.target.value) })}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Sélection des modules liés */}
                                        <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                            <label className={`text-[10px] font-black uppercase text-cyan-400 flex items-center gap-2`}>
                                                <BookOpen size={12} /> Modules Concernés
                                            </label>
                                            <p className={`text-[9px] ${muted} mt-1 mb-3`}>Sélectionnez les formations concernées par cette règle</p>
                                            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                                {modules.slice(0, 30).map((mod: any) => (
                                                    <label key={mod.id} className={`flex items-center gap-2 p-2 rounded-xl cursor-pointer transition ${(currentItem.linkedModules || []).includes(mod.id)
                                                        ? 'bg-cyan-500/20 border border-cyan-500/50'
                                                        : `${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-700/50' : 'bg-white hover:bg-slate-50'} border border-transparent`
                                                        }`}>
                                                        <input
                                                            type="checkbox"
                                                            checked={(currentItem.linkedModules || []).includes(mod.id)}
                                                            onChange={e => {
                                                                const ids = currentItem.linkedModules || [];
                                                                if (e.target.checked) {
                                                                    setCurrentItem({ ...currentItem, linkedModules: [...ids, mod.id] });
                                                                } else {
                                                                    setCurrentItem({ ...currentItem, linkedModules: ids.filter((id: string) => id !== mod.id) });
                                                                }
                                                            }}
                                                            className="w-4 h-4 rounded text-cyan-500"
                                                        />
                                                        <span className={`text-[8px] font-mono font-black px-1 py-0.5 rounded ${CATEGORY_COLORS[mod.category]?.bg || 'bg-slate-500/20'} ${CATEGORY_COLORS[mod.category]?.text || 'text-slate-400'}`}>{mod.code}</span>
                                                        <span className="text-[10px] truncate flex-1">{mod.title}</span>
                                                    </label>
                                                ))}
                                            </div>
                                            {(currentItem.linkedModules || []).length > 0 && (
                                                <p className={`text-[10px] mt-2 pt-2 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} text-cyan-400 font-bold`}>
                                                    {(currentItem.linkedModules || []).length} module(s) sélectionné(s)
                                                </p>
                                            )}
                                        </div>

                                        {/* Toggle Actif */}
                                        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/30">
                                            <div>
                                                <p className="font-bold text-sm">Règle Active</p>
                                                <p className={`text-[10px] ${muted}`}>Activer cette règle immédiatement</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setCurrentItem({ ...currentItem, isActive: !currentItem.isActive })}
                                                className={`relative w-12 h-6 rounded-full transition ${currentItem.isActive !== false ? 'bg-green-500' : 'bg-slate-600'}`}
                                            >
                                                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${currentItem.isActive !== false ? 'left-7' : 'left-1'}`} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="px-6 py-4 bg-slate-800/30 flex justify-end gap-3 border-t border-slate-700/50">
                                <button onClick={() => setIsModalOpen(false)} className={`px-6 py-2 rounded-2xl text-[10px] font-black ${muted}`}>{t.cancel}</button>
                                <button onClick={() => handleSave(currentItem)} className="px-6 py-2 bg-indigo-600 text-white rounded-2xl text-[10px] font-black">{t.save}</button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ═══ IMPORT MODAL ═══ */}
            {
                isImportModalOpen && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className={`w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden ${theme === 'dark' ? 'bg-slate-900 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                            <div className={`px-6 py-4 flex items-center justify-between border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                        <Database size={20} className="text-emerald-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-lg">Importer des Données</h3>
                                        <p className={`text-[10px] ${muted}`}>Importez vos contractors depuis un fichier Excel</p>
                                    </div>
                                </div>
                                <button onClick={() => { setIsImportModalOpen(false); setImportFile(null); }} className={`p-2 rounded-full ${input}`}><X size={16} /></button>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Template Download */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-bold text-sm text-blue-400">1. Téléchargez le Template</p>
                                            <p className={`text-[10px] ${muted} mt-1`}>Téléchargez le modèle CSV avec les colonnes pour sous-départements et équipes</p>
                                        </div>
                                        <a
                                            href="/templates/import-contractors.csv"
                                            download="import-contractors-template.csv"
                                            className="px-4 py-2 bg-blue-500 text-white rounded-2xl text-[10px] font-black flex items-center gap-2 hover:bg-blue-600 transition"
                                        >
                                            <Database size={12} /> Template CSV
                                        </a>
                                    </div>
                                </div>

                                {/* File Upload */}
                                <div className={`rounded-2xl border-2 border-dashed p-8 text-center ${theme === 'dark' ? 'border-slate-600 hover:border-emerald-500/50' : 'border-slate-300 hover:border-emerald-400'} transition cursor-pointer`}>
                                    <input
                                        type="file"
                                        accept=".xlsx,.xls,.csv"
                                        onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                        className="hidden"
                                        id="import-file-input"
                                    />
                                    <label htmlFor="import-file-input" className="cursor-pointer block">
                                        <Database size={40} className={`mx-auto mb-4 ${importFile ? 'text-emerald-400' : muted}`} />
                                        {importFile ? (
                                            <div>
                                                <p className="font-bold text-emerald-400">{importFile.name}</p>
                                                <p className={`text-[10px] ${muted} mt-1`}>{(importFile.size / 1024).toFixed(1)} KB</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="font-bold text-sm">2. Déposez votre fichier ici</p>
                                                <p className={`text-[10px] ${muted} mt-1`}>Formats acceptés: .xlsx, .xls, .csv</p>
                                            </div>
                                        )}
                                    </label>
                                </div>

                                {/* Data Format Info */}
                                <div className={`rounded-2xl border p-4 ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                                    <p className="font-bold text-xs mb-2">Colonnes Attendues:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {['Nom', 'Dép.', 'Cap. RH', 'Contact', 'Email', 'Sous-Dép 1', 'Resp. 1', 'Sous-Dép 2', 'Resp. 2', 'Équipe', 'Shift', 'Effectif'].map(col => (
                                            <span key={col} className={`px-2 py-1 rounded-lg text-[9px] font-black ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
                                                {col}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-4 bg-slate-800/30 flex justify-end gap-3 border-t border-slate-700/50">
                                <button onClick={() => { setIsImportModalOpen(false); setImportFile(null); }} className={`px-6 py-2 rounded-2xl text-[10px] font-black ${muted}`}>Annuler</button>
                                <button
                                    onClick={() => {
                                        if (importFile) {
                                            showToast('Import en cours de développement - Fonctionnalité à venir!', 'success');
                                            setIsImportModalOpen(false);
                                            setImportFile(null);
                                        }
                                    }}
                                    disabled={!importFile || isImporting}
                                    className={`px-6 py-2 rounded-2xl text-[10px] font-black flex items-center gap-2 ${importFile ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
                                >
                                    {isImporting ? <Loader2 size={12} className="animate-spin" /> : <Database size={12} />}
                                    {isImporting ? 'Importation...' : 'Importer'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
            {/* ═══ TRAINER PROFILE MODAL ═══ */}
            {
                selectedTrainer && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className={`w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl ${theme === 'dark' ? 'bg-slate-900 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                            {/* Header */}
                            <div className={`p-6 ${theme === 'dark' ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-b border-slate-700' : 'bg-gradient-to-r from-cyan-100 to-purple-100 border-b border-slate-200'}`}>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black ${selectedTrainer.type === 'INTERNAL' || selectedTrainer.type === 'INTERNE' ? 'bg-blue-500/30 text-blue-400' : 'bg-purple-500/30 text-purple-400'}`}>
                                            {selectedTrainer.name?.charAt(0) || selectedTrainer.firstName?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black">{selectedTrainer.name || `${selectedTrainer.firstName} ${selectedTrainer.lastName}`}</h2>
                                            <p className={`text-sm ${muted}`}>{selectedTrainer.certification || selectedTrainer.specialty}</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <span className={`text-[10px] px-3 py-1 rounded-lg font-black ${selectedTrainer.type === 'INTERNAL' || selectedTrainer.type === 'INTERNE' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                    {selectedTrainer.type === 'INTERNAL' || selectedTrainer.type === 'INTERNE' ? '🏢 Interne' : '🌍 Externe'}
                                                </span>
                                                <span className={`text-[10px] px-3 py-1 rounded-lg font-black ${selectedTrainer.status === 'ACTIVE' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                    {selectedTrainer.status === 'ACTIVE' ? '✅ Actif' : '⏸️ Inactif'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedTrainer(null)}
                                        className={`p-2 rounded-xl hover:bg-slate-700/50 transition ${muted}`}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
                                {/* Info Grid */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Organisation</p>
                                        <p className="font-bold text-sm mt-1">{selectedTrainer.organization || '-'}</p>
                                    </div>
                                    <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Heures Max/Semaine</p>
                                        <p className="font-bold text-sm mt-1">{selectedTrainer.maxHoursPerWeek || 40}h</p>
                                    </div>
                                    <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Sessions Dispensées</p>
                                        <p className="font-bold text-lg mt-1 text-cyan-400">{selectedTrainer._count?.sessions || 0}</p>
                                    </div>
                                    <div className={`rounded-2xl p-4 ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                        <p className={`text-[10px] uppercase font-black ${muted}`}>Matricule</p>
                                        <p className="font-bold text-sm font-mono mt-1">{selectedTrainer.matricule || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Specializations */}
                                {selectedTrainer.specializations && selectedTrainer.specializations.length > 0 && (
                                    <div>
                                        <h3 className="font-black text-sm mb-3 flex items-center gap-2">
                                            <Briefcase size={14} className="text-amber-400" />
                                            Spécialisations
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTrainer.specializations.map((spec: string, idx: number) => (
                                                <span key={idx} className={`px-3 py-1.5 rounded-xl text-[10px] font-black ${spec === 'VME' ? 'bg-orange-500/20 text-orange-400' :
                                                    spec === 'HSE' ? 'bg-red-500/20 text-red-400' :
                                                        spec === 'TECHNICAL' ? 'bg-blue-500/20 text-blue-400' :
                                                            spec === 'COMPUTER' ? 'bg-purple-500/20 text-purple-400' :
                                                                spec === 'DEVELOPMENT' ? 'bg-pink-500/20 text-pink-400' :
                                                                    'bg-slate-500/20 text-slate-400'
                                                    }`}>
                                                    {spec}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Qualifications */}
                                {selectedTrainer.qualifications && selectedTrainer.qualifications.length > 0 && (
                                    <div>
                                        <h3 className="font-black text-sm mb-3 flex items-center gap-2">
                                            <GraduationCap size={14} className="text-emerald-400" />
                                            Qualifications ({selectedTrainer.qualifications.length})
                                        </h3>
                                        <div className="grid grid-cols-2 gap-2">
                                            {selectedTrainer.qualifications.map((q: any) => (
                                                <div key={q.id} className={`rounded-xl p-3 border ${theme === 'dark' ? 'bg-slate-800/30 border-slate-700' : 'bg-white border-slate-200'}`}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                                                            {q.trainingModule?.code || 'MOD'}
                                                        </span>
                                                        <span className="font-bold text-xs flex-1 truncate">{q.trainingModule?.title || 'Module'}</span>
                                                    </div>
                                                    {q.certifiedAt && (
                                                        <p className={`text-[9px] mt-1 ${muted}`}>
                                                            Certifié: {new Date(q.certifiedAt).toLocaleDateString('fr-FR')}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Cours Internes Liés (Capacité de formation) */}
                                {selectedTrainer.qualifications && selectedTrainer.qualifications.length > 0 ? (
                                    <div className={`rounded-2xl p-4 border ${theme === 'dark' ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-cyan-50 border-cyan-200'}`}>
                                        <h3 className="font-black text-sm mb-3 flex items-center gap-2 text-cyan-400">
                                            <BookOpen size={14} />
                                            Cours Internes Liés ({selectedTrainer.qualifications.length})
                                        </h3>
                                        <p className={`text-[10px] mb-3 ${muted}`}>
                                            Ce formateur peut dispenser les cours suivants:
                                        </p>
                                        <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                                            {selectedTrainer.qualifications.map((q: any) => (
                                                <div key={q.id} className={`flex items-center justify-between p-2 rounded-xl ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white'}`}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400">
                                                            {q.trainingModule?.code || 'MOD'}
                                                        </span>
                                                        <span className="font-bold text-xs">{q.trainingModule?.title || 'Module'}</span>
                                                    </div>
                                                    <span className={`text-[9px] px-2 py-0.5 rounded-lg bg-green-500/20 text-green-400 font-bold`}>
                                                        {q.trainingModule?.durationHours || '?'}h
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className={`mt-3 pt-3 border-t ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
                                            <div className="flex items-center justify-between">
                                                <span className={`text-[10px] ${muted}`}>Capacité réelle:</span>
                                                <span className="font-black text-cyan-400">
                                                    {selectedTrainer.qualifications.length} cours • {selectedTrainer.maxHoursPerWeek || 40}h/semaine
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={`rounded-2xl p-4 border ${theme === 'dark' ? 'bg-orange-500/10 border-orange-500/30' : 'bg-orange-50 border-orange-200'}`}>
                                        <h3 className="font-black text-sm mb-2 flex items-center gap-2 text-orange-400">
                                            <AlertCircle size={14} />
                                            Aucun cours lié
                                        </h3>
                                        <p className={`text-[10px] ${muted}`}>
                                            Ce formateur n'a pas encore de qualifications assignées. Ajoutez des cours pour définir sa capacité de formation.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className={`px-6 py-4 flex justify-end gap-3 border-t ${theme === 'dark' ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
                                <button
                                    onClick={() => { openModal('TRAINER', selectedTrainer); setSelectedTrainer(null); }}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black flex items-center gap-2 ${input}`}
                                >
                                    <Edit size={12} /> Modifier
                                </button>
                                <button
                                    onClick={() => setSelectedTrainer(null)}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-[10px] font-black"
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ═══ TOAST NOTIFICATION ═══ */}
            {
                toast && (
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast(null)}
                    />
                )
            }
        </div >
    );
}

// ═══════════════════════════════════════════════════════════════════════
// KPI CARD COMPONENT
// ═══════════════════════════════════════════════════════════════════════
function KpiCard({ label, value, icon: Icon, color, theme }: { label: string; value: string; icon: any; color: string; theme: 'dark' | 'light' }) {
    const colorClasses: Record<string, string> = {
        blue: 'from-blue-500 to-indigo-600', green: 'from-green-500 to-emerald-600',
        orange: 'from-orange-500 to-amber-600', purple: 'from-purple-500 to-violet-600',
        cyan: 'from-cyan-500 to-teal-600'
    };

    return (
        <div className={`p-4 rounded-3xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
                    <Icon className="text-white" size={18} />
                </div>
                <div>
                    <p className={`text-[9px] font-black uppercase ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
                    <p className={`text-xl font-black font-mono ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{value}</p>
                </div>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════
// CAPACITY GAUGE COMPONENT - Declared vs Current Agents
// ═══════════════════════════════════════════════════════════════════════
function CapacityGauge({ declared, current, theme }: { declared: number; current: number; theme: 'dark' | 'light' }) {
    const percentage = declared > 0 ? Math.min((current / declared) * 100, 100) : 0;
    const remaining = Math.max(declared - current, 0);
    const isOverCapacity = current > declared;
    const isNearLimit = percentage >= 80 && percentage < 100;

    // Color based on capacity status
    const getBarColor = () => {
        if (isOverCapacity) return 'from-red-500 to-red-600';
        if (isNearLimit) return 'from-orange-500 to-amber-500';
        return 'from-green-500 to-emerald-500';
    };

    const getStatusText = () => {
        if (isOverCapacity) return `+${current - declared} excédent`;
        if (remaining === 0) return 'Capacité atteinte';
        return `${remaining} disponibles`;
    };

    return (
        <div className={`p-4 rounded-3xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getBarColor()} flex items-center justify-center shadow-lg`}>
                    <Users className="text-white" size={18} />
                </div>
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                        <p className={`text-[9px] font-black uppercase ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                            Capacité Agents
                        </p>
                        <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-lg ${isOverCapacity
                            ? 'bg-red-500/20 text-red-400'
                            : isNearLimit
                                ? 'bg-orange-500/20 text-orange-400'
                                : 'bg-green-500/20 text-green-400'
                            }`}>
                            {getStatusText()}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`text-lg font-black font-mono ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                            {current}
                        </span>
                        <span className={`text-xs ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                            / {declared}
                        </span>
                    </div>
                    {/* Progress Bar */}
                    <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                        <div
                            className={`h-full rounded-full bg-gradient-to-r ${getBarColor()} transition-all duration-500`}
                            style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

