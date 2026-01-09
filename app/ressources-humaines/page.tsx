"use client";

import React, { useState, useRef } from 'react';
import { Database, Building2, Users, BookOpen, GraduationCap, UploadCloud, Plus, Search, Edit, Trash2, CheckCircle, X, Shield, Lock, Key, Eye, UserCheck, UserX, Link, Briefcase, Clock, Calendar, MapPin, Tag, DollarSign, PieChart, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';

// --- LOCAL TYPES (previously from skills-matrix/data) ---
type ModuleCategory = 'HSE_MANDATORY' | 'HIGH_RISK' | 'PROCESS_OPS' | 'MAINTENANCE_OPS' | 'IT_SYSTEMS';
type AppUserRole = 'SUPER_ADMIN' | 'ADMIN' | 'DATA_CLERK' | 'VIEWER' | 'TRAINER' | 'SUPERVISOR';
interface AppUser { id: string; name: string; email: string; role: AppUserRole; status: 'ACTIVE' | 'BLOCKED'; companyId: string; avatarColor: string; }
interface DepartmentData { id: string; name: string; manager: string; budget: number; }
interface JobRole { id: string; title: string; type: 'INTERNAL' | 'CONTRACTOR'; description?: string; }
interface ModuleData { id: string; code: string; title: string; category: ModuleCategory; durationHours: number; validityMonths: number; costPerSession: number; prerequisites?: string[]; defaultFrequency?: RecurrenceType; }

// Mock data from Master Data
const MOCK_DEPTS: DepartmentData[] = [
    { id: 'd1', name: 'Process Operations', manager: 'J. Kabongo', budget: 80000 },
    { id: 'd2', name: 'Maintenance', manager: 'P. Lunda', budget: 60000 },
    { id: 'd3', name: 'HSE', manager: 'M. Tshibangu', budget: 40000 },
];
const MOCK_ROLES: JobRole[] = [
    { id: 'r1', title: 'Process Operator', type: 'INTERNAL' },
    { id: 'r2', title: 'Shift Supervisor', type: 'INTERNAL' },
    { id: 'r3', title: 'HSE Officer', type: 'INTERNAL' },
    { id: 'r4', title: 'Contractor Operator', type: 'CONTRACTOR' },
];
const MOCK_MODULES: ModuleData[] = [
    { id: 'm1', code: 'IND-001', title: 'General Site Induction', category: 'HSE_MANDATORY', durationHours: 8, validityMonths: 12, costPerSession: 50 },
    { id: 'm2', code: 'FAT-001', title: 'Fatigue Management', category: 'HSE_MANDATORY', durationHours: 4, validityMonths: 24, costPerSession: 75 },
    { id: 'm3', code: 'EQ-001', title: 'Forklift Operation', category: 'HIGH_RISK', durationHours: 16, validityMonths: 12, costPerSession: 200 },
];
const MOCK_APP_USERS: AppUser[] = [
    { id: 'u1', name: 'Admin User', email: 'admin@mmg.com', role: 'ADMIN', status: 'ACTIVE', companyId: 'c1', avatarColor: 'bg-blue-500' },
    { id: 'u2', name: 'Trainer User', email: 'trainer@mmg.com', role: 'TRAINER', status: 'ACTIVE', companyId: 'c1', avatarColor: 'bg-green-500' },
];
const PERMISSIONS_MATRIX: Record<string, string[]> = {
    'SUPER_ADMIN': ['all'],
    'ADMIN': ['read', 'write', 'delete'],
    'TRAINER': ['read', 'write'],
    'VIEWER': ['read'],
};

// --- 1. TYPES DE DONNÉES ---
type EntityType = 'INTERNAL' | 'CONTRACTOR';
type PersonStatus = 'ACTIVE' | 'INACTIVE' | 'LEAVE';
type TrainerType = 'INTERNAL' | 'EXTERNAL';
type LocationType = 'CLASSROOM' | 'FIELD' | 'VIRTUAL';
// Recurrence pour le planning
export type RecurrenceType = 'ON_DEMAND' | 'DAILY' | 'WEEKLY_MON' | 'WEEKLY_TUE_THU' | 'WEEKLY_FRI' | 'MONTHLY';

// Org
interface Company { id: string; name: string; type: EntityType; contactPerson?: string; email?: string; reportingDeptId?: string; }
interface Department { id: string; name: string; companyId: string; manager: string; budget: number; }
// People
interface JobRole { id: string; title: string; type: EntityType; description?: string; }
interface Person { id: string; matricule: string; firstName: string; lastName: string; roleId: string; deptId: string; companyId: string; status: PersonStatus; email?: string; hireDate?: string; contractEndDate?: string; isCDI?: boolean; }
// Catalog
interface Module { id: string; code: string; title: string; category: ModuleCategory; durationHours: number; validityMonths: number; costPerSession: number; prerequisites?: string[]; defaultFrequency?: RecurrenceType; }
// Resources
interface Trainer { id: string; name: string; type: TrainerType; specialty: string; }
interface Location { id: string; name: string; type: LocationType; capacity: number; }

// --- 2. DONNÉES INITIALES ---
const INITIAL_COMPANIES: Company[] = [
    { id: 'c1', name: 'MMG Kinsevere', type: 'INTERNAL', contactPerson: 'HR Director', email: 'hr@mmg.com' },
    { id: 'c2', name: 'EPS', type: 'CONTRACTOR', contactPerson: 'John Doe', email: 'j.doe@eps.com', reportingDeptId: 'd2' },
    { id: 'c3', name: 'NB Mining', type: 'CONTRACTOR', contactPerson: 'Alice Smith', email: 'contact@nb.com', reportingDeptId: 'd3' },
];
// Mapping MOCK pour Departments avec Budget
const INITIAL_DEPTS: Department[] = MOCK_DEPTS.map(d => ({ ...d, companyId: 'c1', budget: d.budget || 50000 }));
const INITIAL_ROLES: JobRole[] = MOCK_ROLES;
const INITIAL_MODULES: Module[] = MOCK_MODULES;
const INITIAL_PEOPLE: Person[] = [
    { id: 'p1', matricule: 'MMG-001', firstName: 'Jean', lastName: 'Kabeya', roleId: 'r1', deptId: 'd1', companyId: 'c1', status: 'ACTIVE', email: 'jean.k@mmg.com', hireDate: '2020-01-15' },
    { id: 'p2', matricule: 'EPS-450', firstName: 'Michel', lastName: 'Dubois', roleId: 'r6', deptId: 'd2', companyId: 'c2', status: 'ACTIVE', hireDate: '2023-06-01', contractEndDate: '2024-06-01' },
    { id: 'p3', matricule: 'MMG-102', firstName: 'Sarah', lastName: 'Connor', roleId: 'r3', deptId: 'd1', companyId: 'c1', status: 'LEAVE', email: 's.connor@mmg.com', hireDate: '2019-03-10' },
];
const INITIAL_TRAINERS: Trainer[] = [
    { id: 't1', name: 'Patrick Mukendi', type: 'INTERNAL', specialty: 'HSE & Induction' },
    { id: 't2', name: 'Bureau Veritas', type: 'EXTERNAL', specialty: 'Rigging & Lifting' },
    { id: 't3', name: 'Marie Tshibangu', type: 'INTERNAL', specialty: 'Process Technical' },
];
const INITIAL_LOCATIONS: Location[] = [
    { id: 'l1', name: 'Salle Formation A', type: 'CLASSROOM', capacity: 20 },
    { id: 'l2', name: 'Salle Formation B', type: 'CLASSROOM', capacity: 12 },
    { id: 'l3', name: 'Terrain Incendie', type: 'FIELD', capacity: 30 },
];

export default function MasterDataPage() {

    // Navigation & View Modes
    const [activeTab, setActiveTab] = useState<'ORG' | 'PEOPLE' | 'CATALOG' | 'RESOURCES' | 'USERS'>('ORG');
    const [peopleSubTab, setPeopleSubTab] = useState<'AGENTS' | 'ROLES'>('AGENTS');
    const [resourceSubTab, setResourceSubTab] = useState<'TRAINERS' | 'LOCATIONS'>('TRAINERS');
    const [userViewMode, setUserViewMode] = useState<'GRID' | 'LIST'>('LIST');

    // Data States
    const [companies, setCompanies] = useState(INITIAL_COMPANIES);
    const [departments, setDepartments] = useState(INITIAL_DEPTS);
    const [roles, setRoles] = useState(INITIAL_ROLES);
    const [people, setPeople] = useState(INITIAL_PEOPLE);
    const [modules, setModules] = useState(INITIAL_MODULES);
    const [trainers, setTrainers] = useState(INITIAL_TRAINERS);
    const [locations, setLocations] = useState(INITIAL_LOCATIONS);
    const [appUsers, setAppUsers] = useState<AppUser[]>(MOCK_APP_USERS);

    // UI States
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingType, setEditingType] = useState<string | null>(null);
    const [currentItem, setCurrentItem] = useState<any>(null);

    // --- LOGIC: IMPORT & HELPERS ---
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [importContext, setImportContext] = useState<string>('');

    const triggerImport = (context: string) => {
        setImportContext(context);
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            alert(`📂 Import simulé : ${file.name} (Contexte: ${importContext})`);
            event.target.value = '';
        }
    };

    const getTenureLabel = (start?: string, end?: string) => {
        if (!start) return '-';
        const startDate = new Date(start);
        const endDate = end ? new Date(end) : new Date();
        const diffMonths = (endDate.getFullYear() - startDate.getFullYear()) * 12 + (endDate.getMonth() - startDate.getMonth());
        const years = Math.floor(diffMonths / 12);
        const months = diffMonths % 12;
        if (years === 0 && months === 0) return "< 1 mois";
        return `${years > 0 ? `${years} an${years > 1 ? 's' : ''}` : ''} ${months > 0 ? `${months} mois` : ''}`;
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getCatColor = (cat: string) => {
        if (cat === 'HSE_MANDATORY') return 'bg-red-100 text-red-700';
        if (cat === 'HIGH_RISK') return 'bg-orange-100 text-orange-700';
        if (cat === 'PROCESS_OPS') return 'bg-blue-100 text-blue-700';
        if (cat === 'MAINTENANCE_OPS') return 'bg-cyan-100 text-cyan-700';
        if (cat === 'IT_SYSTEMS') return 'bg-purple-100 text-purple-700';
        return 'bg-slate-100 text-slate-700';
    }

    // --- CRUD ---
    const handleSave = (data: any) => {
        const update = (list: any[], setList: Function) => {
            if (data.id && list.find(i => i.id === data.id)) setList(list.map(i => i.id === data.id ? data : i));
            else setList([...list, { ...data, id: Date.now().toString() }]);
        };
        if (editingType === 'COMPANY') update(companies, setCompanies);
        if (editingType === 'DEPT') update(departments, setDepartments);
        if (editingType === 'ROLE') update(roles, setRoles);
        if (editingType === 'PERSON') update(people, setPeople);
        if (editingType === 'MODULE') update(modules, setModules);
        if (editingType === 'TRAINER') update(trainers, setTrainers);
        if (editingType === 'LOCATION') update(locations, setLocations);
        if (editingType === 'USER') update(appUsers, setAppUsers);
        setIsModalOpen(false);
    };

    const handleDelete = (id: string, type: string) => {
        if (!confirm("Suppression irréversible. Continuer ?")) return;
        if (type === 'COMPANY') setCompanies(companies.filter(c => c.id !== id));
        if (type === 'DEPT') setDepartments(departments.filter(d => d.id !== id));
        if (type === 'ROLE') setRoles(roles.filter(r => r.id !== id));
        if (type === 'PERSON') setPeople(people.filter(p => p.id !== id));
        if (type === 'MODULE') setModules(modules.filter(m => m.id !== id));
        if (type === 'TRAINER') setTrainers(trainers.filter(t => t.id !== id));
        if (type === 'LOCATION') setLocations(locations.filter(l => l.id !== id));
        if (type === 'USER') setAppUsers(appUsers.filter(u => u.id !== id));
    };

    const openModal = (type: string, item?: any) => {
        setEditingType(type);
        setCurrentItem(item || {});
        setIsModalOpen(true);
    };

    // --- RENDER ---
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">

            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".xlsx, .xls, .csv" />

            {/* HEADER */}
            <div className="bg-white border-b px-8 py-5 shadow-sm sticky top-0 z-30">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3"><Users className="text-blue-600" /> Ressources Humaines</h1>
                        <p className="text-slate-500 text-sm mt-1">Gestion RH centralisée : Organisation, Personnel, Catalogue & Accès.</p>
                    </div>
                    <button onClick={() => triggerImport('GLOBAL')} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium transition shadow-lg shadow-slate-200">
                        <UploadCloud size={18} /> Import Massif
                    </button>
                </div>
                <div className="flex gap-6 mt-8 overflow-x-auto no-scrollbar">
                    <TabButton id="ORG" label="Organisation" icon={Building2} active={activeTab} onClick={setActiveTab} />
                    <TabButton id="PEOPLE" label="Capital Humain" icon={Users} active={activeTab} onClick={setActiveTab} />
                    <TabButton id="CATALOG" label="Catalogue" icon={BookOpen} active={activeTab} onClick={setActiveTab} />
                    <TabButton id="RESOURCES" label="Ressources" icon={GraduationCap} active={activeTab} onClick={setActiveTab} />
                    <TabButton id="USERS" label="Admin & Accès" icon={Shield} active={activeTab} onClick={setActiveTab} />
                </div>
            </div>

            <div className="flex-1 p-8 max-w-7xl mx-auto w-full">

                {/* === TAB 1: ORG === */}
                {activeTab === 'ORG' && (
                    <div className="space-y-8 animate-in fade-in duration-300">

                        {/* DASHBOARD ORGANISATION */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <StatCard
                                title="Total Sociétés"
                                value={companies.length.toString()}
                                subtitle={`${companies.filter(c => c.type === 'CONTRACTOR').length} Sous-Traitants`}
                                icon={Building2} color="blue"
                            />
                            <StatCard
                                title="Budget Formation Global"
                                value={`${(departments.reduce((sum, d) => sum + d.budget, 0) / 1000).toFixed(0)} k$`}
                                subtitle="Cumul annuel validé"
                                icon={DollarSign} color="green"
                            />
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                                <div className="text-xs font-bold text-slate-400 uppercase mb-2">Répartition Entités</div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-blue-500" style={{ width: `${(companies.filter(c => c.type === 'INTERNAL').length / companies.length) * 100}%` }}></div>
                                    <div className="h-full bg-orange-500" style={{ width: `${(companies.filter(c => c.type === 'CONTRACTOR').length / companies.length) * 100}%` }}></div>
                                </div>
                                <div className="flex justify-between mt-2 text-xs">
                                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Interne</span>
                                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Contractants</span>
                                </div>
                            </div>
                        </div>

                        {/* TABLE SOCIETES */}
                        <SectionHeader title="Sociétés & Entités" description="Structure juridique." onAdd={() => openModal('COMPANY')} onImport={() => triggerImport('COMPANIES')} onConnect={() => alert("API SAP...")} />
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase"><tr><th className="p-4">Nom</th><th className="p-4">Type</th><th className="p-4">Contact</th><th className="p-4">Actions</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {companies.map(c => {
                                        const parentDept = c.reportingDeptId ? departments.find(d => d.id === c.reportingDeptId) : null;
                                        return (
                                            <tr key={c.id} className="hover:bg-slate-50 transition">
                                                <td className="p-4">
                                                    <div className="font-bold text-slate-800">{c.name}</div>
                                                    {c.type === 'CONTRACTOR' ? (
                                                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><span className="w-1 h-1 rounded-full bg-slate-300"></span> Report to: {parentDept ? <span className="font-bold text-blue-600">{parentDept.name}</span> : <span className="text-red-400 italic">Non assigné</span>}</div>
                                                    ) : <div className="text-[10px] text-slate-400 mt-1 italic">Entité Principale</div>}
                                                </td>
                                                <td className="p-4"><Badge type={c.type}>{c.type}</Badge></td>
                                                <td className="p-4 text-slate-500">{c.email || '-'}</td>
                                                <td className="p-4"><ActionButtons onEdit={() => openModal('COMPANY', c)} onDelete={() => handleDelete(c.id, 'COMPANY')} /></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* TABLE DEPARTEMENTS */}
                        <SectionHeader title="Départements" description="Centres de coûts et budgets." onAdd={() => openModal('DEPT')} onImport={() => triggerImport('DEPARTMENTS')} onConnect={() => alert("API Finance...")} />
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase"><tr><th className="p-4">Nom</th><th className="p-4">Manager</th><th className="p-4">Budget Annuel</th><th className="p-4">Actions</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {departments.map(d => (
                                        <tr key={d.id}>
                                            <td className="p-4 font-bold text-slate-800">{d.name}</td>
                                            <td className="p-4 text-slate-600">{d.manager}</td>
                                            <td className="p-4"><div className="flex items-center gap-2"><span className="bg-green-50 text-green-700 px-3 py-1 rounded-md font-bold font-mono border border-green-200">{d.budget.toLocaleString()} $</span></div></td>
                                            <td className="p-4"><ActionButtons onEdit={() => openModal('DEPT', d)} onDelete={() => handleDelete(d.id, 'DEPT')} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* === TAB 2: PEOPLE === */}
                {activeTab === 'PEOPLE' && (
                    <div className="space-y-6 animate-in fade-in duration-300">

                        {/* DASHBOARD PEOPLE */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
                            <StatCard title="Effectif Total" value={people.length.toString()} subtitle="Agents enregistrés" icon={Users} color="purple" />
                            <StatCard title="Actifs" value={people.filter(p => p.status === 'ACTIVE').length.toString()} subtitle="Sur site actuellement" icon={UserCheck} color="green" />
                            <StatCard title="Contractors" value={people.filter(p => { const c = companies.find(x => x.id === p.companyId); return c?.type === 'CONTRACTOR' }).length.toString()} subtitle="Sous-traitance" icon={Briefcase} color="orange" />
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                                <div className="text-xs font-bold text-slate-400 uppercase mb-2">Santé RH</div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-600">Départs (Inactifs)</span>
                                    <span className="font-bold text-red-600">{people.filter(p => p.status === 'INACTIVE').length}</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2"><div className="h-full bg-red-500 rounded-full" style={{ width: `${(people.filter(p => p.status === 'INACTIVE').length / people.length) * 100}%` }}></div></div>
                            </div>
                        </div>

                        <div className="flex justify-between items-end mt-4">
                            <div className="flex gap-2 bg-slate-100 p-1 rounded-lg w-fit"><SubTab id="AGENTS" label="Liste des Agents" active={peopleSubTab} onClick={setPeopleSubTab} /><SubTab id="ROLES" label="Référentiel Rôles" active={peopleSubTab} onClick={setPeopleSubTab} /></div>
                        </div>

                        {peopleSubTab === 'AGENTS' && (
                            <>
                                <SectionHeader title="Base Agents" description="Verifiez les matricules et dates." onAdd={() => openModal('PERSON')} onImport={() => triggerImport('AGENTS')} onConnect={() => alert("API SIRH...")} />

                                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-slate-500 font-semibold uppercase"><tr><th className="p-4">Agent / Matricule</th><th className="p-4">Poste & Rôle</th><th className="p-4">Affiliation</th><th className="p-4">Contrat & Durée</th><th className="p-4">Statut</th><th className="p-4 text-right">Actions</th></tr></thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {people.filter(p => p.lastName.toLowerCase().includes(searchTerm.toLowerCase())).map(p => {
                                                const r = roles.find(x => x.id === p.roleId); const d = departments.find(x => x.id === p.deptId); const c = companies.find(x => x.id === p.companyId);
                                                const isExpiringSoon = p.contractEndDate && new Date(p.contractEndDate) < new Date(new Date().setDate(new Date().getDate() + 30));
                                                return (
                                                    <tr key={p.id} className="hover:bg-slate-50 transition">
                                                        <td className="p-4"><div className="font-bold text-slate-800">{p.firstName} {p.lastName}</div><div className="flex items-center gap-2 mt-1"><span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 border border-slate-200">{p.matricule}</span></div></td>
                                                        <td className="p-4"><div className="font-medium text-slate-700">{r?.title || 'Non défini'}</div><div className="text-xs text-slate-400 mt-0.5">{r?.type === 'INTERNAL' ? 'Staff' : 'Contractor'}</div></td>
                                                        <td className="p-4"><div className="text-xs"><div className="font-bold text-slate-700 flex items-center gap-1"><Building2 size={10} /> {c?.name}</div><div className="text-slate-500 ml-3.5 border-l-2 border-slate-200 pl-2 mt-1">{d?.name}</div></div></td>
                                                        <td className="p-4"><div className="flex flex-col"><span className="font-bold text-slate-700 text-xs bg-slate-100 px-2 py-1 rounded w-fit mb-1 flex items-center gap-1"><Clock size={12} className="text-slate-400" /> {getTenureLabel(p.hireDate, p.contractEndDate)}</span><div className="text-[10px] text-slate-400"><div>Du: <span className="text-slate-600">{formatDate(p.hireDate) || '?'}</span></div>{p.contractEndDate ? <div className={isExpiringSoon ? "text-red-600 font-bold" : ""}>Au: {formatDate(p.contractEndDate)}</div> : <div>Au: <span className="italic">Indéterminé (CDI)</span></div>}</div></div></td>
                                                        <td className="p-4"><span className={`px-2 py-1 rounded-full text-[10px] font-bold border flex items-center gap-1 w-fit ${p.status === 'ACTIVE' ? 'bg-green-50 text-green-700 border-green-100' : p.status === 'INACTIVE' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>{p.status === 'ACTIVE' ? <CheckCircle size={10} /> : p.status === 'INACTIVE' ? <UserX size={10} /> : <Clock size={10} />}{p.status}</span></td>
                                                        <td className="p-4 text-right"><ActionButtons onEdit={() => openModal('PERSON', p)} onDelete={() => handleDelete(p.id, 'PERSON')} /></td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                        {peopleSubTab === 'ROLES' && (
                            <>
                                <SectionHeader title="Référentiel Postes" description="Standardisation." onAdd={() => openModal('ROLE')} onImport={() => triggerImport('ROLES')} />
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{roles.map(r => (<div key={r.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex justify-between items-start group"><div className="flex gap-3"><div className={`p-2.5 rounded-lg h-fit ${r.type === 'INTERNAL' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}><Briefcase size={18} /></div><div><div className="font-bold text-slate-800 text-sm">{r.title}</div><div className="text-[10px] font-bold uppercase text-slate-400 mt-1">{r.type}</div></div></div><button onClick={() => openModal('ROLE', r)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-600 transition"><Edit size={16} /></button></div>))}<button onClick={() => openModal('ROLE')} className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-4 text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition font-bold gap-2 min-h-[80px]"><Plus size={20} /> Nouveau Rôle</button></div>
                            </>
                        )}
                    </div>
                )}

                {/* === TAB 3: CATALOG === */}
                {activeTab === 'CATALOG' && (
                    <div className="space-y-6 animate-in fade-in duration-300">

                        {/* DASHBOARD CATALOGUE */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
                            <StatCard title="Catalogue" value={modules.length.toString()} subtitle="Modules actifs" icon={BookOpen} color="indigo" />
                            <StatCard title="HSE Critique" value={modules.filter(m => m.category === 'HSE_MANDATORY').length.toString()} subtitle="Modules obligatoires" icon={AlertCircle} color="red" />
                            <div className="col-span-2 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center">
                                <div className="text-xs font-bold text-slate-400 uppercase mb-3">Répartition par Filière</div>
                                <div className="flex gap-2 h-16 items-end">
                                    {['HSE_MANDATORY', 'HIGH_RISK', 'PROCESS_OPS', 'MAINTENANCE_OPS', 'IT_SYSTEMS'].map(cat => {
                                        const count = modules.filter(m => m.category === cat).length;
                                        const height = count > 0 ? (count / modules.length) * 100 : 5;
                                        return (
                                            <div key={cat} className="flex-1 flex flex-col items-center gap-1 group">
                                                <div className={`w-full rounded-t-sm transition-all duration-500 ${getCatColor(cat).replace('text-', 'bg-').replace('100', '400')}`} style={{ height: `${height}%` }}></div>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase truncate w-full text-center">{cat.split('_')[0]}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>

                        <SectionHeader title="Catalogue de Formation" description="Compétences, durées et planning." onAdd={() => openModal('MODULE')} onImport={() => triggerImport('CATALOG')} onConnect={() => alert("Connexion LMS...")} />

                        {/* LEGENDES */}
                        <div className="flex flex-wrap items-center gap-4 mb-3 px-1 text-xs text-slate-500 bg-slate-50/50 p-2 rounded-lg border border-slate-100 w-fit">
                            <span className="font-bold uppercase text-[10px] text-slate-400">Filières :</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> HSE</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span> High Risk</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Process</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Maint.</span>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500 font-semibold uppercase"><tr><th className="p-4">Code / Module</th><th className="p-4">Catégorie</th><th className="p-4">Logistique</th><th className="p-4">Validité & Pré-requis</th><th className="p-4 text-right">Actions</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {modules.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.code.toLowerCase().includes(searchTerm.toLowerCase())).map(m => {
                                        const prereqNames = m.prerequisites?.map(pid => modules.find(mod => mod.id === pid)?.code).join(', ');
                                        return (
                                            <tr key={m.id} className="hover:bg-slate-50 transition">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg font-mono text-xs font-bold w-12 text-center shrink-0 ${m.category === 'HSE_MANDATORY' ? 'bg-red-50 text-red-700 border border-red-100' : m.category === 'PROCESS_OPS' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}>{m.code.split('-')[0]}</div>
                                                        <div><div className="font-bold text-slate-800">{m.title}</div><div className="text-xs text-slate-400 font-mono">{m.code}</div></div>
                                                    </div>
                                                </td>
                                                <td className="p-4"><span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${getCatColor(m.category)}`}>{m.category.replace('_', ' ')}</span></td>
                                                <td className="p-4"><div className="flex flex-col gap-1 text-xs text-slate-600"><span className="flex items-center gap-1.5"><Clock size={12} className="text-slate-400" /> {m.durationHours}h</span><span className="flex items-center gap-1.5"><DollarSign size={12} className="text-slate-400" /> {m.costPerSession} $</span>{m.defaultFrequency && (<span className="flex items-center gap-1.5 text-purple-600 font-bold mt-1 bg-purple-50 px-1.5 py-0.5 rounded w-fit border border-purple-100 text-[10px]"><Calendar size={10} /> {m.defaultFrequency}</span>)}</div></td>
                                                <td className="p-4"><div className="flex flex-col gap-1 text-xs"><span className={`flex items-center gap-1.5 font-bold ${m.validityMonths > 0 ? 'text-slate-700' : 'text-green-600'}`}><Calendar size={12} className="text-slate-400" /> {m.validityMonths > 0 ? `${m.validityMonths} mois` : 'Permanente'}</span>{prereqNames && (<span className="flex items-center gap-1 text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded w-fit mt-1 border border-orange-100" title={`Requiert: ${prereqNames}`}><Link size={10} /> Req: {prereqNames}</span>)}</div></td>
                                                <td className="p-4 text-right"><ActionButtons onEdit={() => openModal('MODULE', m)} onDelete={() => handleDelete(m.id, 'MODULE')} /></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* === TAB 4: RESOURCES === */}
                {activeTab === 'RESOURCES' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex gap-2 bg-slate-100 p-1 rounded-lg w-fit"><SubTab id="TRAINERS" label="Formateurs" active={resourceSubTab} onClick={setResourceSubTab} /><SubTab id="LOCATIONS" label="Lieux & Salles" active={resourceSubTab} onClick={setResourceSubTab} /></div>
                        {resourceSubTab === 'TRAINERS' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{trainers.map(t => (<div key={t.id} className="bg-white p-5 rounded-xl border shadow-sm flex items-start justify-between group"><div className="flex gap-4"><div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${t.type === 'INTERNAL' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>{t.name.charAt(0)}</div><div><div className="font-bold text-slate-800 text-lg">{t.name}</div><div className="text-xs font-bold uppercase text-slate-400 mb-1">{t.type === 'INTERNAL' ? 'Interne' : 'Consultant'}</div><div className="text-sm text-slate-600 flex items-center gap-1"><Tag size={14} /> {t.specialty}</div></div></div><div className="opacity-0 group-hover:opacity-100"><ActionButtons onEdit={() => openModal('TRAINER', t)} onDelete={() => handleDelete(t.id, 'TRAINER')} /></div></div>))}<button onClick={() => openModal('TRAINER')} className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-4 text-slate-400 hover:border-blue-400 hover:text-blue-500 transition font-bold gap-2 min-h-[120px]"><Plus size={24} /> Ajouter Formateur</button></div>
                        )}
                        {resourceSubTab === 'LOCATIONS' && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{locations.map(l => (<div key={l.id} className="bg-white p-5 rounded-xl border shadow-sm flex items-start justify-between group"><div><div className="flex items-center gap-2 mb-1"><MapPin size={18} className="text-slate-400" /><span className="font-bold text-slate-800 text-lg">{l.name}</span></div><div className="flex gap-2 mt-2"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold">{l.type}</span><span className="bg-green-50 text-green-700 px-2 py-1 rounded text-xs font-bold">{l.capacity} places</span></div></div><div className="opacity-0 group-hover:opacity-100"><ActionButtons onEdit={() => openModal('LOCATION', l)} onDelete={() => handleDelete(l.id, 'LOCATION')} /></div></div>))}<button onClick={() => openModal('LOCATION')} className="border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-4 text-slate-400 hover:border-blue-400 hover:text-blue-500 transition font-bold gap-2 min-h-[100px]"><Plus size={24} /> Ajouter Lieu</button></div>
                        )}
                    </div>
                )}

                {/* === TAB 5: USERS (Simplified for Space) === */}
                {activeTab === 'USERS' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200"><div><h2 className="text-lg font-bold text-slate-800">Gestion des Accès</h2><p className="text-sm text-slate-500">Contrôle des utilisateurs.</p></div><div className="flex items-center gap-4"><div className="bg-white border rounded-lg p-1 flex"><button onClick={() => setUserViewMode('LIST')} className={`p-2 rounded ${userViewMode === 'LIST' ? 'bg-slate-100 text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}><Briefcase size={18} /></button><button onClick={() => setUserViewMode('GRID')} className={`p-2 rounded ${userViewMode === 'GRID' ? 'bg-slate-100 text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}><Users size={18} /></button></div><AddButton onClick={() => openModal('USER')} label="Nouvel Utilisateur" /></div></div>
                        {userViewMode === 'LIST' && (
                            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"><table className="w-full text-sm text-left"><thead className="bg-slate-50 text-slate-500 font-semibold uppercase"><tr><th className="p-4">Utilisateur</th><th className="p-4">Rôle</th><th className="p-4">Statut</th><th className="p-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{appUsers.map(u => (<tr key={u.id} className="hover:bg-slate-50"><td className="p-4 font-bold">{u.name}</td><td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs">{u.role}</span></td><td className="p-4">{u.status === 'ACTIVE' ? <span className="text-green-600 flex items-center gap-1"><CheckCircle size={12} /> Actif</span> : 'Bloqué'}</td><td className="p-4 text-right"><ActionButtons onEdit={() => openModal('USER', u)} onDelete={() => handleDelete(u.id, 'USER')} /></td></tr>))}</tbody></table></div>
                        )}
                        {userViewMode === 'GRID' && (
                            <div className="grid grid-cols-4 gap-4">{appUsers.map(u => (<div key={u.id} className="bg-white p-4 rounded-xl border shadow-sm text-center"><div className={`w-12 h-12 mx-auto rounded-full ${u.avatarColor} text-white flex items-center justify-center font-bold mb-2`}>{u.name.charAt(0)}</div><div className="font-bold">{u.name}</div><div className="text-xs text-slate-500 mb-2">{u.role}</div></div>))}</div>
                        )}
                    </div>
                )}

            </div>

            {/* --- MODAL UNIVERSEL --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in duration-200">
                        <div className="bg-slate-800 px-6 py-4 flex justify-between items-center text-white">
                            <h3 className="font-bold flex items-center gap-2">{currentItem.id ? <Edit size={18} /> : <Plus size={18} />} {currentItem.id ? 'Modifier' : 'Ajouter'} {editingType}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/20 p-1 rounded transition"><X size={20} /></button>
                        </div>
                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">

                            {editingType === 'MODULE' && (
                                <>
                                    <div className="grid grid-cols-4 gap-3"><div className="col-span-1"><label className="lbl">Code</label><input className="inp font-mono uppercase" value={currentItem.code || ''} onChange={e => setCurrentItem({ ...currentItem, code: e.target.value })} /></div><div className="col-span-3"><label className="lbl">Titre</label><input className="inp" value={currentItem.title || ''} onChange={e => setCurrentItem({ ...currentItem, title: e.target.value })} /></div></div>
                                    <div className="bg-slate-50 p-3 rounded border border-slate-200"><p className="text-[10px] font-bold text-slate-400 uppercase border-b border-slate-200 pb-1 mb-2">Logistique & Planning</p><div className="grid grid-cols-2 gap-3 mb-3"><div><label className="lbl">Durée (h)</label><input type="number" className="inp" value={currentItem.durationHours || ''} onChange={e => setCurrentItem({ ...currentItem, durationHours: Number(e.target.value) })} /></div><div><label className="lbl">Fréquence</label><select className="inp border-purple-200 text-purple-700" value={currentItem.defaultFrequency || 'ON_DEMAND'} onChange={e => setCurrentItem({ ...currentItem, defaultFrequency: e.target.value })}><option value="ON_DEMAND">Sur Demande</option><option value="WEEKLY_MON">Chaque Lundi</option><option value="MONTHLY">Mensuel</option></select></div></div><div className="grid grid-cols-2 gap-3"><div><label className="lbl">Validité (Mois)</label><input type="number" className="inp" placeholder="0 = Perm." value={currentItem.validityMonths || ''} onChange={e => setCurrentItem({ ...currentItem, validityMonths: Number(e.target.value) })} /></div><div><label className="lbl">Coût ($)</label><input type="number" className="inp" value={currentItem.costPerSession || ''} onChange={e => setCurrentItem({ ...currentItem, costPerSession: Number(e.target.value) })} /></div></div></div>
                                    <div className="grid grid-cols-2 gap-4"><div><label className="lbl">Catégorie</label><select className="inp" value={currentItem.category || 'HSE_MANDATORY'} onChange={e => setCurrentItem({ ...currentItem, category: e.target.value })}><option value="HSE_MANDATORY">HSE</option><option value="HIGH_RISK">High Risk</option><option value="PROCESS_OPS">Process</option></select></div><div><label className="lbl flex items-center gap-1 text-orange-700"><Link size={12} /> Pré-requis</label><select className="inp border-orange-200" value={currentItem.prerequisites?.[0] || ''} onChange={e => { const val = e.target.value; setCurrentItem({ ...currentItem, prerequisites: val ? [val] : [] }); }}><option value="">Aucun</option>{modules.filter(m => m.id !== currentItem.id).map(m => (<option key={m.id} value={m.id}>{m.code}</option>))}</select></div></div>
                                </>
                            )}

                            {editingType === 'PERSON' && (
                                <>
                                    <div className="grid grid-cols-2 gap-4"><div><label className="lbl">Prénom</label><input className="inp" value={currentItem.firstName || ''} onChange={e => setCurrentItem({ ...currentItem, firstName: e.target.value })} /></div><div><label className="lbl">Nom</label><input className="inp" value={currentItem.lastName || ''} onChange={e => setCurrentItem({ ...currentItem, lastName: e.target.value })} /></div></div>
                                    <div><label className="lbl">Matricule</label><input className="inp font-mono uppercase" value={currentItem.matricule || ''} onChange={e => setCurrentItem({ ...currentItem, matricule: e.target.value })} /></div>
                                    <div className="bg-slate-50 p-3 rounded border border-slate-200"><div className="flex justify-between mb-2"><label className="lbl">Période d'emploi</label>{(currentItem.hireDate) && (<span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-bold">{getTenureLabel(currentItem.hireDate, currentItem.contractEndDate)}</span>)}</div><div className="grid grid-cols-2 gap-4"><div><label className="text-[10px] text-slate-500 uppercase block mb-1">Embauche</label><input type="date" className="inp" value={currentItem.hireDate || ''} onChange={e => setCurrentItem({ ...currentItem, hireDate: e.target.value })} /></div><div className="relative"><label className="text-[10px] text-slate-500 uppercase block mb-1">Fin Contrat</label><input type="date" className={`inp ${!currentItem.contractEndDate ? 'bg-slate-100 cursor-not-allowed' : ''}`} disabled={currentItem.isCDI} value={currentItem.contractEndDate || ''} onChange={e => { const d = e.target.value; const s = d && d < new Date().toISOString().split('T')[0] ? 'INACTIVE' : 'ACTIVE'; setCurrentItem({ ...currentItem, contractEndDate: d, status: s }); }} /><div className="flex items-center gap-2 mt-2"><input type="checkbox" id="cdi" className="w-3 h-3" checked={currentItem.isCDI} onChange={(e) => setCurrentItem({ ...currentItem, isCDI: e.target.checked, contractEndDate: e.target.checked ? '' : currentItem.contractEndDate })} /><label htmlFor="cdi" className="text-xs text-slate-600">CDI (Indéterminé)</label></div></div></div></div>
                                    <div className="grid grid-cols-2 gap-4 mt-2"><div><label className="lbl">Société</label><select className="inp" value={currentItem.companyId || ''} onChange={e => setCurrentItem({ ...currentItem, companyId: e.target.value })}><option value="">-- Choisir --</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label className="lbl">Statut</label><select className="inp" value={currentItem.status || 'ACTIVE'} onChange={e => setCurrentItem({ ...currentItem, status: e.target.value })}><option value="ACTIVE">Actif</option><option value="INACTIVE">Inactif</option></select></div></div>
                                    <div className="grid grid-cols-2 gap-4"><div><label className="lbl">Dept</label><select className="inp" value={currentItem.deptId || ''} onChange={e => setCurrentItem({ ...currentItem, deptId: e.target.value })}><option value="">-- Choisir --</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div><div><label className="lbl">Role</label><select className="inp" value={currentItem.roleId || ''} onChange={e => setCurrentItem({ ...currentItem, roleId: e.target.value })}><option value="">-- Choisir --</option>{roles.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}</select></div></div>
                                </>
                            )}

                            {/* FALLBACK POUR COMPAGNIE, DEPT, ROLE, USER... */}
                            {!['MODULE', 'PERSON'].includes(editingType || '') && (
                                <div><label className="lbl">Nom / Titre</label><input className="inp" value={currentItem.name || currentItem.title || ''} onChange={e => setCurrentItem({ ...currentItem, name: e.target.value, title: e.target.value })} />
                                    {editingType === 'COMPANY' && (<div><label className="lbl mt-2">Type</label><select className="inp" value={currentItem.type || 'INTERNAL'} onChange={e => setCurrentItem({ ...currentItem, type: e.target.value })}><option value="INTERNAL">Interne</option><option value="CONTRACTOR">Contractant</option></select></div>)}
                                    {editingType === 'DEPT' && (<div><label className="lbl mt-2 text-green-700">Budget ($)</label><input type="number" className="inp font-bold text-green-700" value={currentItem.budget || ''} onChange={e => setCurrentItem({ ...currentItem, budget: Number(e.target.value) })} /></div>)}
                                </div>
                            )}

                        </div>
                        <div className="p-4 bg-slate-50 flex justify-end gap-3 border-t"><button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded font-medium">Annuler</button><button onClick={() => handleSave(currentItem)} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-bold shadow-md flex items-center gap-2"><CheckCircle size={18} /> Enregistrer</button></div>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- PETITS COMPOSANTS VISUELS (WIDGETS) ---

const StatCard = ({ title, value, subtitle, icon: Icon, color }: any) => {
    const colors: any = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        green: "bg-green-50 text-green-600 border-green-100",
        orange: "bg-orange-50 text-orange-600 border-orange-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100",
        red: "bg-red-50 text-red-600 border-red-100",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    };
    return (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</p>
                <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
                <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
            </div>
            <div className={`p-3 rounded-lg border ${colors[color] || colors.blue}`}>
                <Icon size={24} />
            </div>
        </div>
    );
};

const Badge = ({ children, type }: any) => (<span className={`px-2 py-1 rounded text-xs font-bold ${type === 'INTERNAL' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>{children}</span>);
const ActionButtons = ({ onEdit, onDelete }: any) => (<div className="flex justify-end gap-2"><button onClick={onEdit} className="p-1 text-slate-400 hover:text-blue-600"><Edit size={16} /></button><button onClick={onDelete} className="p-1 text-slate-400 hover:text-red-600"><Trash2 size={16} /></button></div>);
const TabButton = ({ id, label, icon: Icon, active, onClick }: any) => (<button onClick={() => onClick(id)} className={`flex items-center gap-2 px-6 py-3 border-b-2 transition-all duration-200 whitespace-nowrap ${active === id ? 'border-blue-600 text-blue-600 font-bold bg-blue-50/50' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}><Icon size={18} /> {label}</button>);
const SubTab = ({ id, label, active, onClick }: any) => (<button onClick={() => onClick(id)} className={`px-4 py-2 text-sm font-bold rounded-md transition ${active === id ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>{label}</button>);
const SearchBox = ({ value, onChange, placeholder }: any) => (<div className="relative w-96"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input type="text" placeholder={placeholder} className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:outline-blue-500" value={value} onChange={e => onChange(e.target.value)} /></div>);
const AddButton = ({ onClick, label }: any) => (<button onClick={onClick} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 shadow"><Plus size={18} /> {label}</button>);

const SectionHeader = ({ title, description, onAdd, onImport, onConnect }: any) => (
    <div className="flex justify-between items-end mb-4 mt-2">
        <div><h2 className="text-lg font-bold text-slate-800">{title}</h2><p className="text-sm text-slate-500">{description}</p></div>
        <div className="flex gap-2">
            {onConnect && (<button onClick={onConnect} className="text-xs flex items-center gap-2 text-purple-700 bg-purple-50 hover:bg-purple-100 px-3 py-2 rounded-lg transition font-bold border border-purple-200"><Link size={14} /> Connecter</button>)}
            {onImport && (<button onClick={onImport} className="text-xs flex items-center gap-2 text-slate-600 bg-white hover:bg-slate-50 px-3 py-2 rounded-lg transition font-bold border border-slate-300 shadow-sm"><UploadCloud size={14} /> Importer</button>)}
            <button onClick={onAdd} className="text-xs flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg transition font-bold shadow-md"><Plus size={14} /> Ajouter</button>
        </div>
    </div>
);
// Styles CSS Utils
const lblClass = "block text-xs font-bold text-slate-500 uppercase mb-1"; const inpClass = "w-full border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm";