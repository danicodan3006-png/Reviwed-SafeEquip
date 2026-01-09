"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    AlertTriangle, Plus, X, ChevronDown, Search, Filter, CheckCircle, Clock, Activity,
    FileText, User, MapPin, Building2, Calendar, Save, Trash2, Edit2, Eye,
    AlertOctagon, ShieldCheck, ArrowRight, Camera, Zap, Sun, Moon, IdCard
} from 'lucide-react';

// Hook pour obtenir l'utilisateur et son companyId
function useCurrentUser() {
    const [user, setUser] = useState<any>(null);
    const [companyId, setCompanyId] = useState<string | null>(null);
    const [companyName, setCompanyName] = useState<string>('');

    useEffect(() => {
        const session = localStorage.getItem('safeequip_session');
        if (session) {
            const userData = JSON.parse(session);
            setUser(userData);

            const SUPER_ADMIN_EMAIL = 'dank@opticampustech.com';
            if (userData.email === SUPER_ADMIN_EMAIL) {
                const override = localStorage.getItem('safeequip_admin_override_company');
                setCompanyId(override || userData.companyId);
            } else {
                setCompanyId(userData.companyId);
            }
            setCompanyName(userData.companyName || '');
        }
    }, []);

    return { user, companyId, companyName };
}

// Master Data - Agents (pour Lookup)
const MASTER_AGENTS = [
    { id: 'ag1', name: 'Jean Mutombo', matricule: 'MMG-001', department: 'Operations', companyId: 'c1' },
    { id: 'ag2', name: 'Marie Kabongo', matricule: 'MMG-002', department: 'Maintenance', companyId: 'c1' },
    { id: 'ag3', name: 'Pierre Kasongo', matricule: 'MMG-003', department: 'Logistics', companyId: 'c1' },
    { id: 'ag4', name: 'Sophie Mwamba', matricule: 'MMG-004', department: 'HSE', companyId: 'c1' },
    { id: 'ag5', name: 'Paul Tshimanga', matricule: 'MMG-005', department: 'Production', companyId: 'c1' },
    { id: 'ag6', name: 'Alice Kamoa', matricule: 'KAM-001', department: 'Mining', companyId: 'c4' },
    { id: 'ag7', name: 'Bob Katanga', matricule: 'KAM-002', department: 'Processing', companyId: 'c4' },
];

// Master Data - Lieux (pour Lookup)
const MASTER_LOCATIONS = [
    { id: 'loc1', name: 'Zone A - Extraction', type: 'Mine', companyId: 'c1' },
    { id: 'loc2', name: 'Atelier Mécanique', type: 'Workshop', companyId: 'c1' },
    { id: 'loc3', name: 'Fuel Station', type: 'Infrastructure', companyId: 'c1' },
    { id: 'loc4', name: 'Parking Principal', type: 'Infrastructure', companyId: 'c1' },
    { id: 'loc5', name: 'Cantine', type: 'Services', companyId: 'c1' },
    { id: 'loc6', name: 'Administration', type: 'Office', companyId: 'c1' },
    { id: 'loc7', name: 'Mine Pit - Kamoa', type: 'Mine', companyId: 'c4' },
    { id: 'loc8', name: 'Usine de Traitement', type: 'Processing', companyId: 'c4' },
];

// Master Data - Départements (pour Lookup)
const MASTER_DEPARTMENTS = [
    { id: 'dep1', name: 'Operations', companyId: 'c1' },
    { id: 'dep2', name: 'Maintenance', companyId: 'c1' },
    { id: 'dep3', name: 'Logistics', companyId: 'c1' },
    { id: 'dep4', name: 'HSE', companyId: 'c1' },
    { id: 'dep5', name: 'Production', companyId: 'c1' },
    { id: 'dep6', name: 'Mining', companyId: 'c4' },
    { id: 'dep7', name: 'Processing', companyId: 'c4' },
];

// Types d'incidents
const INCIDENT_TYPES = [
    { value: 'Near Miss', label: 'Near Miss (Presque accident)', color: 'blue' },
    { value: 'First Aid', label: 'First Aid (Premiers soins)', color: 'yellow' },
    { value: 'Incident', label: 'Incident (Sans blessure)', color: 'orange' },
    { value: 'Accident', label: 'Accident (Avec blessure)', color: 'red' },
    { value: 'Environmental', label: 'Environmental (Environnement)', color: 'green' },
];

const SEVERITY_LEVELS = [
    { value: 'low', label: 'Bas', color: 'yellow' },
    { value: 'medium', label: 'Moyen', color: 'orange' },
    { value: 'high', label: 'Élevé', color: 'red' },
    { value: 'critical', label: 'Critique', color: 'red' },
];

const URGENCY_LEVELS = [
    { value: 'none', label: 'Pas de re-formation requise' },
    { value: 'low', label: 'Re-formation recommandée (30 jours)' },
    { value: 'medium', label: 'Re-formation requise (7 jours)' },
    { value: 'high', label: 'Re-formation immédiate (24h)' },
];

// Mock Equipment Types with required permits
const EQUIPMENT_TYPES = [
    { id: 'eq1', name: 'Chariot Élévateur', permitType: 'Forklift' },
    { id: 'eq2', name: 'Grue', permitType: 'Crane' },
    { id: 'eq3', name: 'Véhicule Léger', permitType: 'LightVehicle' },
    { id: 'eq4', name: 'Échafaudage', permitType: 'WorkAtHeight' },
    { id: 'eq5', name: 'Espace Confiné', permitType: 'ConfinedSpace' },
];

// Mock Agent Permits (for validation)
const AGENT_PERMITS: Record<string, string[]> = {
    'ag1': ['LightVehicle', 'Forklift'],
    'ag2': ['LightVehicle'],
    'ag3': ['LightVehicle', 'Crane'],
    'ag4': ['WorkAtHeight', 'ConfinedSpace'],
    'ag5': ['Forklift'],
    'ag6': ['LightVehicle'],
    'ag7': ['Crane', 'Forklift'],
};

// Initial mock incidents
const INITIAL_INCIDENTS = [
    { id: 'inc-1', type: 'Near Miss', description: 'Chute d\'objet évitée zone stockage', severity: 'low', status: 'closed', date: '2026-01-02', time: '08:30', locationId: 'loc1', agentId: 'ag1', departmentId: 'dep1', reportedBy: 'Sophie Mwamba', immediateActions: 'Zone sécurisée, inspection effectuée', companyId: 'c1' },
    { id: 'inc-2', type: 'First Aid', description: 'Coupure légère lors manipulation', severity: 'medium', status: 'open', date: '2026-01-01', time: '14:15', locationId: 'loc2', agentId: 'ag2', departmentId: 'dep2', reportedBy: 'Jean Mutombo', immediateActions: 'Premiers soins administrés', companyId: 'c1' },
    { id: 'inc-3', type: 'Incident', description: 'Déversement mineur carburant', severity: 'high', status: 'investigating', date: '2025-12-30', time: '16:45', locationId: 'loc3', agentId: 'ag3', departmentId: 'dep3', reportedBy: 'Pierre Kasongo', immediateActions: 'Kit absorbant déployé, zone isolée', companyId: 'c1' },
    { id: 'inc-4', type: 'Near Miss', description: 'Véhicule sans ceinture détecté', severity: 'medium', status: 'closed', date: '2025-12-28', time: '09:00', locationId: 'loc4', agentId: 'ag4', departmentId: 'dep4', reportedBy: 'Sophie Mwamba', immediateActions: 'Rappel immédiat effectué', companyId: 'c1' },
    { id: 'inc-5', type: 'Accident', description: 'Glissade avec entorse légère', severity: 'high', status: 'closed', date: '2025-12-25', time: '12:30', locationId: 'loc5', agentId: 'ag5', departmentId: 'dep5', reportedBy: 'Marie Kabongo', immediateActions: 'Évacuation vers infirmerie', companyId: 'c1' },
    { id: 'inc-6', type: 'Near Miss', description: 'Équipement défectueux signalé', severity: 'low', status: 'open', date: '2026-01-02', time: '10:00', locationId: 'loc8', agentId: 'ag6', departmentId: 'dep6', reportedBy: 'Alice Kamoa', immediateActions: 'Équipement mis hors service', companyId: 'c4' },
];

// Corrective Actions
const INITIAL_ACTIONS = [
    { id: 'act-1', incidentId: 'inc-2', description: 'Réviser procédure manipulation outils', assignee: 'Chef Atelier', dueDate: '2026-01-10', status: 'pending', priority: 'high', companyId: 'c1' },
    { id: 'act-2', incidentId: 'inc-3', description: 'Installer bac de rétention supplémentaire', assignee: 'Maintenance', dueDate: '2026-01-15', status: 'in_progress', priority: 'high', companyId: 'c1' },
    { id: 'act-3', incidentId: 'inc-3', description: 'Former équipe sur procédure déversement', assignee: 'HSE Manager', dueDate: '2026-01-20', status: 'pending', priority: 'medium', companyId: 'c1' },
    { id: 'act-4', incidentId: 'inc-4', description: 'Rappel sécurité véhicule à tout le personnel', assignee: 'RH', dueDate: '2026-01-05', status: 'completed', priority: 'low', companyId: 'c1' },
];

export default function HSEIncidentsPage() {
    const { user, companyId, companyName } = useCurrentUser();

    // State
    const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
    const [actions, setActions] = useState(INITIAL_ACTIONS);
    const [showModal, setShowModal] = useState(false);
    const [showActionsModal, setShowActionsModal] = useState(false);
    const [editingIncident, setEditingIncident] = useState<any>(null);
    const [selectedIncident, setSelectedIncident] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterType, setFilterType] = useState('all');

    // Form state
    const [formData, setFormData] = useState({
        type: '',
        description: '',
        severity: 'low',
        date: new Date().toISOString().split('T')[0],
        time: '',
        locationId: '',
        agentId: '',
        departmentId: '',
        equipmentId: '',
        retrainingUrgency: 'none',
        hasPhoto: false,
        reportedBy: user?.name || '',
        immediateActions: ''
    });

    // Permit validation alert
    const [permitAlert, setPermitAlert] = useState<{ show: boolean; message: string }>({ show: false, message: '' });

    // New action form
    const [newAction, setNewAction] = useState({
        description: '',
        assignee: '',
        dueDate: '',
        priority: 'medium'
    });

    // Filtrer par companyId (Multi-Tenancy)
    const filteredAgents = MASTER_AGENTS.filter(a => a.companyId === companyId);
    const filteredLocations = MASTER_LOCATIONS.filter(l => l.companyId === companyId);
    const filteredDepartments = MASTER_DEPARTMENTS.filter(d => d.companyId === companyId);

    const companyIncidents = incidents.filter(i => i.companyId === companyId);
    const companyActions = actions.filter(a => a.companyId === companyId);

    // Appliquer filtres de recherche
    const displayedIncidents = companyIncidents.filter(incident => {
        const matchesSearch = incident.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            MASTER_AGENTS.find(a => a.id === incident.agentId)?.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || incident.status === filterStatus;
        const matchesType = filterType === 'all' || incident.type === filterType;
        return matchesSearch && matchesStatus && matchesType;
    });

    // Helpers
    const getAgentName = (agentId: string) => MASTER_AGENTS.find(a => a.id === agentId)?.name || 'N/A';
    const getLocationName = (locationId: string) => MASTER_LOCATIONS.find(l => l.id === locationId)?.name || 'N/A';
    const getDepartmentName = (deptId: string) => MASTER_DEPARTMENTS.find(d => d.id === deptId)?.name || 'N/A';

    // Check permit validity when agent and equipment are selected
    const checkPermitValidity = (agentId: string, equipmentId: string) => {
        if (!agentId || !equipmentId) {
            setPermitAlert({ show: false, message: '' });
            return;
        }
        const equipment = EQUIPMENT_TYPES.find(e => e.id === equipmentId);
        const agentPermits = AGENT_PERMITS[agentId] || [];
        if (equipment && !agentPermits.includes(equipment.permitType)) {
            const agentName = MASTER_AGENTS.find(a => a.id === agentId)?.name;
            setPermitAlert({
                show: true,
                message: `ALERTE: ${agentName} n'a pas de permis valide pour "${equipment.name}". Re-formation requise!`
            });
        } else {
            setPermitAlert({ show: false, message: '' });
        }
    };

    // Open modal for new incident
    const openNewIncident = () => {
        setEditingIncident(null);
        setPermitAlert({ show: false, message: '' });
        setFormData({
            type: '',
            description: '',
            severity: 'low',
            date: new Date().toISOString().split('T')[0],
            time: new Date().toTimeString().slice(0, 5),
            locationId: '',
            agentId: '',
            departmentId: '',
            equipmentId: '',
            retrainingUrgency: 'none',
            hasPhoto: false,
            reportedBy: user?.name || '',
            immediateActions: ''
        });
        setShowModal(true);
    };

    // Save incident
    const saveIncident = () => {
        if (!formData.type || !formData.description || !formData.locationId || !formData.agentId) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        if (editingIncident) {
            setIncidents(incidents.map(i =>
                i.id === editingIncident.id
                    ? { ...i, ...formData }
                    : i
            ));
        } else {
            const newIncident = {
                id: `inc-${Date.now()}`,
                ...formData,
                status: 'open',
                companyId: companyId || 'c1'
            };
            setIncidents([newIncident, ...incidents]);
        }

        setShowModal(false);
    };

    // Delete incident
    const deleteIncident = (id: string) => {
        if (confirm('Supprimer cet incident ?')) {
            setIncidents(incidents.filter(i => i.id !== id));
            setActions(actions.filter(a => a.incidentId !== id));
        }
    };

    // Open actions modal
    const openActionsModal = (incident: any) => {
        setSelectedIncident(incident);
        setNewAction({ description: '', assignee: '', dueDate: '', priority: 'medium' });
        setShowActionsModal(true);
    };

    // Add corrective action
    const addAction = () => {
        if (!newAction.description || !newAction.assignee || !newAction.dueDate) {
            alert('Veuillez remplir tous les champs.');
            return;
        }

        const action = {
            id: `act-${Date.now()}`,
            incidentId: selectedIncident.id,
            ...newAction,
            status: 'pending',
            companyId: companyId || 'c1'
        };
        setActions([...actions, action]);
        setNewAction({ description: '', assignee: '', dueDate: '', priority: 'medium' });
    };

    // Update action status
    const updateActionStatus = (actionId: string, status: string) => {
        setActions(actions.map(a => a.id === actionId ? { ...a, status } : a));
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            {/* HEADER */}
            <header className="mb-8 flex justify-between items-start">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-2xl shadow-lg">
                        <AlertTriangle className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800 tracking-tight">Rapport d'Incidents</h1>
                        <p className="text-sm text-slate-400 font-bold">Gestion et suivi des incidents HSE</p>
                    </div>
                </div>
                <button
                    onClick={openNewIncident}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all"
                >
                    <Plus size={18} /> Signaler Incident
                </button>
            </header>

            {/* FILTERS */}
            <section className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 mb-8">
                <div className="flex flex-wrap gap-4 items-center">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher incidents..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-orange-500"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                        <select
                            value={filterStatus}
                            onChange={e => setFilterStatus(e.target.value)}
                            className="appearance-none px-5 py-3 pr-10 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none"
                        >
                            <option value="all">Tous Statuts</option>
                            <option value="open">Ouvert</option>
                            <option value="investigating">Investigation</option>
                            <option value="closed">Clôturé</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>

                    {/* Type Filter */}
                    <div className="relative">
                        <select
                            value={filterType}
                            onChange={e => setFilterType(e.target.value)}
                            className="appearance-none px-5 py-3 pr-10 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none"
                        >
                            <option value="all">Tous Types</option>
                            {INCIDENT_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.value}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                </div>
            </section>

            {/* INCIDENTS TABLE */}
            <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-black text-slate-800">Liste des Incidents</h2>
                        <p className="text-sm text-slate-400">{displayedIncidents.length} incident(s) trouvé(s)</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type / Sévérité</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Agent</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Lieu</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</th>
                                <th className="text-right px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedIncidents.map((incident, idx) => {
                                const incidentActions = companyActions.filter(a => a.incidentId === incident.id);
                                const pendingActions = incidentActions.filter(a => a.status !== 'completed').length;

                                return (
                                    <tr key={incident.id} className={`border-b border-slate-50 hover:bg-slate-50/50 transition ${idx === displayedIncidents.length - 1 ? 'border-none' : ''}`}>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col gap-1">
                                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full inline-block w-fit ${incident.type === 'Near Miss' ? 'bg-blue-100 text-blue-600' :
                                                    incident.type === 'First Aid' ? 'bg-yellow-100 text-yellow-700' :
                                                        incident.type === 'Incident' ? 'bg-orange-100 text-orange-600' :
                                                            incident.type === 'Environmental' ? 'bg-green-100 text-green-600' :
                                                                'bg-red-100 text-red-600'
                                                    }`}>
                                                    {incident.type}
                                                </span>
                                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full inline-block w-fit ${incident.severity === 'low' ? 'bg-yellow-100 text-yellow-600' :
                                                    incident.severity === 'medium' ? 'bg-orange-100 text-orange-600' :
                                                        'bg-red-100 text-red-600'
                                                    }`}>
                                                    {incident.severity === 'low' ? 'Bas' : incident.severity === 'medium' ? 'Moyen' : 'Élevé'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="font-bold text-slate-800 text-sm max-w-xs truncate">{incident.description}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <User size={14} className="text-slate-400" />
                                                <span className="font-bold text-slate-600 text-sm">{getAgentName(incident.agentId)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2">
                                                <MapPin size={14} className="text-slate-400" />
                                                <span className="font-bold text-slate-600 text-sm">{getLocationName(incident.locationId)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="text-sm font-bold text-slate-600">{incident.date}</p>
                                            <p className="text-[10px] text-slate-400">{incident.time}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full ${incident.status === 'closed' ? 'bg-green-100 text-green-600' :
                                                incident.status === 'investigating' ? 'bg-purple-100 text-purple-600' :
                                                    'bg-slate-100 text-slate-600'
                                                }`}>
                                                {incident.status === 'closed' ? 'Clôturé' : incident.status === 'investigating' ? 'Investigation' : 'Ouvert'}
                                            </span>
                                            {pendingActions > 0 && (
                                                <p className="text-[10px] text-orange-500 font-bold mt-1">
                                                    {pendingActions} action(s) en cours
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => openActionsModal(incident)}
                                                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
                                                    title="Actions Correctives"
                                                >
                                                    <Activity size={16} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setEditingIncident(incident);
                                                        setFormData({
                                                            type: incident.type,
                                                            description: incident.description,
                                                            severity: incident.severity,
                                                            date: incident.date,
                                                            time: incident.time,
                                                            locationId: incident.locationId,
                                                            agentId: incident.agentId,
                                                            departmentId: incident.departmentId,
                                                            equipmentId: incident.equipmentId || '',
                                                            retrainingUrgency: incident.retrainingUrgency || 'none',
                                                            hasPhoto: incident.hasPhoto || false,
                                                            reportedBy: incident.reportedBy,
                                                            immediateActions: incident.immediateActions
                                                        });
                                                        setShowModal(true);
                                                    }}
                                                    className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
                                                    title="Modifier"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => deleteIncident(incident.id)}
                                                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    {displayedIncidents.length === 0 && (
                        <div className="p-12 text-center">
                            <ShieldCheck className="mx-auto text-green-400 mb-4" size={48} />
                            <p className="text-lg font-black text-slate-600 mb-2">Aucun incident</p>
                            <p className="text-sm text-slate-400">Cliquez sur "Signaler Incident" pour créer un nouveau rapport</p>
                        </div>
                    )}
                </div>
            </section>

            {/* MODAL: Incident Form */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden my-8">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-orange-500 to-red-600 text-white">
                            <div className="flex items-center gap-3">
                                <AlertTriangle size={24} />
                                <h3 className="text-xl font-black">
                                    {editingIncident ? 'Modifier Incident' : 'Signaler un Incident'}
                                </h3>
                            </div>
                            <button onClick={() => setShowModal(false)} className="text-white/70 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                            {/* Type & Severity */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type d'Incident *</label>
                                    <div className="relative">
                                        <select
                                            value={formData.type}
                                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {INCIDENT_TYPES.map(t => (
                                                <option key={t.value} value={t.value}>{t.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sévérité</label>
                                    <div className="relative">
                                        <select
                                            value={formData.severity}
                                            onChange={e => setFormData({ ...formData, severity: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                        >
                                            {SEVERITY_LEVELS.map(s => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description *</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Décrivez l'incident en détail..."
                                    rows={3}
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none resize-none focus:ring-2 focus:ring-orange-500"
                                />
                            </div>

                            {/* Date & Time */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date *</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Heure</label>
                                    <input
                                        type="time"
                                        value={formData.time}
                                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none"
                                    />
                                </div>
                            </div>

                            {/* Agent & Location (Lookups) */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                        <User size={10} /> Agent Concerné *
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.agentId}
                                            onChange={e => setFormData({ ...formData, agentId: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {filteredAgents.map(a => (
                                                <option key={a.id} value={a.id}>{a.name} ({a.matricule})</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                        <MapPin size={10} /> Lieu *
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={formData.locationId}
                                            onChange={e => setFormData({ ...formData, locationId: e.target.value })}
                                            className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                        >
                                            <option value="">-- Sélectionner --</option>
                                            {filteredLocations.map(l => (
                                                <option key={l.id} value={l.id}>{l.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                    </div>
                                </div>
                            </div>

                            {/* Department */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                    <Building2 size={10} /> Département
                                </label>
                                <div className="relative">
                                    <select
                                        value={formData.departmentId}
                                        onChange={e => setFormData({ ...formData, departmentId: e.target.value })}
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none appearance-none"
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {filteredDepartments.map(d => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                </div>
                            </div>

                            {/* Immediate Actions */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions Immédiates Prises</label>
                                <textarea
                                    value={formData.immediateActions}
                                    onChange={e => setFormData({ ...formData, immediateActions: e.target.value })}
                                    placeholder="Décrivez les mesures prises immédiatement..."
                                    rows={2}
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl font-bold text-sm outline-none resize-none"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                onClick={saveIncident}
                                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl hover:-translate-y-1 transition-all"
                            >
                                <Save size={16} /> {editingIncident ? 'Mettre à jour' : 'Enregistrer Incident'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL: Corrective Actions */}
            {showActionsModal && selectedIncident && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden my-8">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black text-slate-800">Actions Correctives</h3>
                                <p className="text-sm text-slate-400 mt-1">{selectedIncident.description}</p>
                            </div>
                            <button onClick={() => setShowActionsModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                            {/* Actions List */}
                            <div className="space-y-3">
                                {companyActions.filter(a => a.incidentId === selectedIncident.id).length === 0 ? (
                                    <div className="text-center py-8 bg-slate-50 rounded-2xl">
                                        <Activity className="mx-auto text-slate-300 mb-3" size={32} />
                                        <p className="text-sm text-slate-400 font-bold">Aucune action corrective</p>
                                    </div>
                                ) : (
                                    companyActions.filter(a => a.incidentId === selectedIncident.id).map(action => {
                                        const isOverdue = action.status !== 'completed' && new Date(action.dueDate) < new Date();
                                        return (
                                            <div key={action.id} className="bg-slate-50 rounded-2xl p-4">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${action.priority === 'high' ? 'bg-red-100 text-red-600' :
                                                                action.priority === 'medium' ? 'bg-orange-100 text-orange-600' :
                                                                    'bg-slate-200 text-slate-600'
                                                                }`}>
                                                                {action.priority === 'high' ? 'Urgent' : action.priority === 'medium' ? 'Moyen' : 'Bas'}
                                                            </span>
                                                            {isOverdue && (
                                                                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-500 text-white">
                                                                    En retard
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="font-bold text-slate-800 text-sm">{action.description}</p>
                                                        <p className="text-[10px] text-slate-400 mt-1">
                                                            Assigné: {action.assignee} • Échéance: {action.dueDate}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <select
                                                            value={action.status}
                                                            onChange={e => updateActionStatus(action.id, e.target.value)}
                                                            className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-full border-none outline-none ${action.status === 'completed' ? 'bg-green-100 text-green-600' :
                                                                action.status === 'in_progress' ? 'bg-blue-100 text-blue-600' :
                                                                    'bg-slate-200 text-slate-600'
                                                                }`}
                                                        >
                                                            <option value="pending">En attente</option>
                                                            <option value="in_progress">En cours</option>
                                                            <option value="completed">Terminé</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Add New Action */}
                            <div className="border-t border-slate-100 pt-6">
                                <h4 className="text-sm font-black text-slate-800 mb-4">Ajouter une Action</h4>
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        value={newAction.description}
                                        onChange={e => setNewAction({ ...newAction, description: e.target.value })}
                                        placeholder="Description de l'action..."
                                        className="w-full px-5 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none"
                                    />
                                    <div className="grid grid-cols-3 gap-4">
                                        <input
                                            type="text"
                                            value={newAction.assignee}
                                            onChange={e => setNewAction({ ...newAction, assignee: e.target.value })}
                                            placeholder="Assigné à..."
                                            className="px-5 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none"
                                        />
                                        <input
                                            type="date"
                                            value={newAction.dueDate}
                                            onChange={e => setNewAction({ ...newAction, dueDate: e.target.value })}
                                            className="px-5 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none"
                                        />
                                        <select
                                            value={newAction.priority}
                                            onChange={e => setNewAction({ ...newAction, priority: e.target.value })}
                                            className="px-5 py-3 bg-slate-50 border-none rounded-xl font-bold text-sm outline-none appearance-none"
                                        >
                                            <option value="low">Priorité: Bas</option>
                                            <option value="medium">Priorité: Moyen</option>
                                            <option value="high">Priorité: Urgent</option>
                                        </select>
                                    </div>
                                    <button
                                        onClick={addAction}
                                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 transition"
                                    >
                                        <Plus size={16} /> Ajouter Action
                                    </button>
                                </div>
                            </div>

                            {/* Update Incident Status */}
                            {selectedIncident.status !== 'closed' && (
                                <div className="border-t border-slate-100 pt-6">
                                    <button
                                        onClick={() => {
                                            setIncidents(incidents.map(i =>
                                                i.id === selectedIncident.id ? { ...i, status: 'closed' } : i
                                            ));
                                            setShowActionsModal(false);
                                        }}
                                        className="w-full py-3 bg-green-600 text-white rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-700 transition"
                                    >
                                        <CheckCircle size={16} /> Clôturer cet Incident
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
