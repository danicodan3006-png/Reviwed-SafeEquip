"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
    Truck, Plus, X, ChevronDown, Search, CheckCircle, Clock, AlertTriangle,
    FileText, User, MapPin, Calendar, Save, Trash2, Edit2, Eye, Shield,
    Gauge, Ban, RotateCcw, TrendingUp, AlertOctagon, Timer,
    Building2, Car, XCircle, ArrowRight, Filter, BarChart3, ClipboardCheck,
    Bell, Wrench, RefreshCw
} from 'lucide-react';
import { useTenant } from '@/lib/TenantProvider';
import {
    getVMEEquipment, getInspectionAlerts, getInspectionStats,
    createVMEEquipment, createVMEInspection, updateEquipmentStatus,
    type VMEEquipmentWithInspections, type InspectionAlert
} from '@/lib/actions/vme';

// ═══════════════════════════════════════════════════════════════
// TYPES & CONSTANTS
// ═══════════════════════════════════════════════════════════════

interface VMEIncident {
    id: string;
    type: string;
    driverMatricule: string;
    driverName: string;
    vehiclePlate: string;
    department: string;
    sector: string;
    location: string;
    severity: string;
    speedRecorded?: number;
    speedLimit?: number;
    description: string;
    sanction: string;
    confiscationDays?: number;
    confiscationStart?: string;
    confiscationEnd?: string;
    reinstated: boolean;
    companyId: string;
    reportedAt: string;
}

// Types d'infractions VME
const VME_INCIDENT_TYPES = [
    { value: 'SPEEDING', label: 'Excès de vitesse', icon: '⚡', color: 'red' },
    { value: 'NO_SEATBELT', label: 'Sans ceinture', icon: '🚫', color: 'orange' },
    { value: 'PERMIT_EXPIRED', label: 'Permis expiré', icon: '📛', color: 'red' },
    { value: 'RECKLESS_DRIVING', label: 'Conduite dangereuse', icon: '💀', color: 'red' },
    { value: 'PRE_CHECK_FAILED', label: 'Pré-check non effectué', icon: '📋', color: 'amber' },
    { value: 'PHONE_USE', label: 'Téléphone au volant', icon: '📱', color: 'orange' },
    { value: 'ALCOHOL', label: 'Alcool/Drogues', icon: '🍺', color: 'red' },
    { value: 'UNAUTHORIZED_ZONE', label: 'Zone non autorisée', icon: '⛔', color: 'purple' },
];

const SEVERITY_LEVELS = [
    { value: 'low', label: 'Bas', color: 'bg-yellow-500/20 text-yellow-400', days: 0 },
    { value: 'medium', label: 'Moyen', color: 'bg-orange-500/20 text-orange-400', days: 3 },
    { value: 'high', label: 'Élevé', color: 'bg-red-500/20 text-red-400', days: 7 },
    { value: 'critical', label: 'Critique', color: 'bg-red-600/30 text-red-300', days: 30 },
];

const SANCTION_TYPES = [
    { value: 'WARNING', label: 'Avertissement', days: 0, color: 'bg-yellow-500/20 text-yellow-400' },
    { value: 'CONFISCATION_3D', label: 'Confiscation 3 jours', days: 3, color: 'bg-orange-500/20 text-orange-400' },
    { value: 'CONFISCATION_7D', label: 'Confiscation 7 jours', days: 7, color: 'bg-red-500/20 text-red-400' },
    { value: 'CONFISCATION_30D', label: 'Confiscation 30 jours', days: 30, color: 'bg-red-600/30 text-red-300' },
    { value: 'TERMINATION', label: 'Renvoi', days: -1, color: 'bg-slate-700 text-slate-300' },
];

const DEPARTMENTS = [
    { id: 'dep1', name: 'Operations', color: 'blue' },
    { id: 'dep2', name: 'Maintenance', color: 'amber' },
    { id: 'dep3', name: 'Logistics', color: 'green' },
    { id: 'dep4', name: 'HSE', color: 'red' },
    { id: 'dep5', name: 'Production', color: 'purple' },
    { id: 'dep6', name: 'Mining', color: 'cyan' },
];

const SECTORS = [
    'Zone A - Extraction',
    'Zone B - Processing',
    'Zone C - Stockage',
    'Parking Principal',
    'Atelier Mécanique',
    'Fuel Station',
    'Administration',
    'Route Principale',
];

// Equipment Types for VME
const VME_EQUIPMENT_TYPES = [
    { value: 'TRUCK', label: 'Camion', icon: '🚛' },
    { value: 'LOADER', label: 'Chargeuse', icon: '🚜' },
    { value: 'EXCAVATOR', label: 'Excavatrice', icon: '⚙️' },
    { value: 'GRADER', label: 'Niveleuse', icon: '🔧' },
    { value: 'BUS', label: 'Bus', icon: '🚌' },
    { value: 'UTILITY', label: 'Utilitaire', icon: '🚗' },
    { value: 'FORKLIFT', label: 'Chariot élévateur', icon: '📦' },
    { value: 'CRANE', label: 'Grue', icon: '🏗️' },
];

// Demo Data
const DEMO_INCIDENTS: VMEIncident[] = [
    {
        id: 'vme-1',
        type: 'SPEEDING',
        driverMatricule: 'MMG-001',
        driverName: 'Jean Mutombo',
        vehiclePlate: 'KIN-4521-AB',
        department: 'Operations',
        sector: 'Route Principale',
        location: 'Km 12',
        severity: 'high',
        speedRecorded: 65,
        speedLimit: 40,
        description: 'Excès de vitesse de 62.5% - Détecté par radar',
        sanction: 'CONFISCATION_7D',
        confiscationDays: 7,
        confiscationStart: '2026-01-10',
        confiscationEnd: '2026-01-17',
        reinstated: false,
        companyId: 'c1',
        reportedAt: '2026-01-10T08:30:00Z'
    },
    {
        id: 'vme-2',
        type: 'NO_SEATBELT',
        driverMatricule: 'MMG-003',
        driverName: 'Pierre Kasongo',
        vehiclePlate: 'KIN-8834-CD',
        department: 'Logistics',
        sector: 'Parking Principal',
        location: 'Entrée site',
        severity: 'medium',
        description: 'Conducteur sans ceinture de sécurité',
        sanction: 'CONFISCATION_3D',
        confiscationDays: 3,
        confiscationStart: '2026-01-09',
        confiscationEnd: '2026-01-12',
        reinstated: true,
        companyId: 'c1',
        reportedAt: '2026-01-09T14:15:00Z'
    },
    {
        id: 'vme-3',
        type: 'PRE_CHECK_FAILED',
        driverMatricule: 'MMG-005',
        driverName: 'Paul Tshimanga',
        vehiclePlate: 'KIN-2210-EF',
        department: 'Production',
        sector: 'Zone A - Extraction',
        location: 'Fosse Nord',
        severity: 'low',
        description: 'Départ sans formulaire de pré-check complété',
        sanction: 'WARNING',
        confiscationDays: 0,
        reinstated: true,
        companyId: 'c1',
        reportedAt: '2026-01-08T06:45:00Z'
    },
    {
        id: 'vme-4',
        type: 'RECKLESS_DRIVING',
        driverMatricule: 'MMG-002',
        driverName: 'Marie Kabongo',
        vehiclePlate: 'KIN-1122-GH',
        department: 'Maintenance',
        sector: 'Atelier Mécanique',
        location: 'Zone de manœuvre',
        severity: 'critical',
        description: 'Manœuvre dangereuse avec piétons à proximité',
        sanction: 'CONFISCATION_30D',
        confiscationDays: 30,
        confiscationStart: '2026-01-05',
        confiscationEnd: '2026-02-04',
        reinstated: false,
        companyId: 'c1',
        reportedAt: '2026-01-05T16:20:00Z'
    },
    {
        id: 'vme-5',
        type: 'PERMIT_EXPIRED',
        driverMatricule: 'MMG-004',
        driverName: 'Sophie Mwamba',
        vehiclePlate: 'KIN-5567-IJ',
        department: 'HSE',
        sector: 'Administration',
        location: 'Parking VIP',
        severity: 'high',
        description: 'Permis de conduire expiré depuis 15 jours',
        sanction: 'CONFISCATION_7D',
        confiscationDays: 7,
        confiscationStart: '2026-01-07',
        confiscationEnd: '2026-01-14',
        reinstated: false,
        companyId: 'c1',
        reportedAt: '2026-01-07T11:00:00Z'
    },
];

export default function VMEPage() {
    const { currentTenant } = useTenant();
    const companyId = currentTenant?.id || null;

    // State
    const [activeTab, setActiveTab] = useState<'dashboard' | 'infractions' | 'confiscations' | 'risks' | 'inspections' | 'new'>('dashboard');
    const [incidents, setIncidents] = useState<VMEIncident[]>(DEMO_INCIDENTS);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [filterSeverity, setFilterSeverity] = useState('all');
    const [filterDepartment, setFilterDepartment] = useState('all');

    // Inspections State
    const [vmeEquipment, setVmeEquipment] = useState<VMEEquipmentWithInspections[]>([]);
    const [inspectionAlerts, setInspectionAlerts] = useState<InspectionAlert[]>([]);
    const [inspectionStats, setInspectionStats] = useState({ total: 0, valid: 0, dueSoon: 0, pending: 0, overdue: 0, suspended: 0, complianceRate: 100 });
    const [loadingEquipment, setLoadingEquipment] = useState(true);
    const [showEquipmentForm, setShowEquipmentForm] = useState(false);
    const [showInspectionForm, setShowInspectionForm] = useState(false);
    const [selectedEquipment, setSelectedEquipment] = useState<VMEEquipmentWithInspections | null>(null);

    // Equipment Form State
    const [equipmentFormData, setEquipmentFormData] = useState({
        plateNumber: '',
        type: 'TRUCK',
        brand: '',
        model: '',
        yearOfManufacture: '',
        department: '',
        currentDriver: '',
        nextInspectionDue: new Date().toISOString().split('T')[0],
    });

    // Inspection Form State
    const [inspectionFormData, setInspectionFormData] = useState({
        equipmentId: '',
        inspectionDate: new Date().toISOString().split('T')[0],
        inspector: '',
        inspectorOrg: '',
        result: 'PASSED',
        score: '',
        findings: '',
        certificateNumber: '',
    });

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        type: '',
        driverMatricule: '',
        driverName: '',
        vehiclePlate: '',
        department: '',
        sector: '',
        location: '',
        severity: 'low',
        speedRecorded: '',
        speedLimit: '',
        description: '',
        sanction: 'WARNING',
    });

    // Stats
    const stats = {
        totalIncidents: incidents.length,
        activeConfiscations: incidents.filter(i => !i.reinstated && i.confiscationDays && i.confiscationDays > 0).length,
        warnings: incidents.filter(i => i.sanction === 'WARNING').length,
        complianceRate: Math.round((1 - incidents.filter(i => i.severity === 'high' || i.severity === 'critical').length / Math.max(incidents.length, 1)) * 100),
    };

    // Risk by department
    const riskByDepartment = DEPARTMENTS.map(dept => {
        const deptIncidents = incidents.filter(i => i.department === dept.name);
        return {
            ...dept,
            count: deptIncidents.length,
            critical: deptIncidents.filter(i => i.severity === 'critical').length,
            high: deptIncidents.filter(i => i.severity === 'high').length,
        };
    }).sort((a, b) => b.count - a.count);

    // Filter incidents
    const filteredIncidents = incidents.filter(inc => {
        const matchesSearch = inc.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inc.driverMatricule.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inc.vehiclePlate.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || inc.type === filterType;
        const matchesSeverity = filterSeverity === 'all' || inc.severity === filterSeverity;
        const matchesDepartment = filterDepartment === 'all' || inc.department === filterDepartment;
        return matchesSearch && matchesType && matchesSeverity && matchesDepartment;
    });

    // Active confiscations
    const activeConfiscations = incidents.filter(i => !i.reinstated && i.confiscationDays && i.confiscationDays > 0);

    // Load VME Equipment and Alerts
    useEffect(() => {
        async function loadInspectionData() {
            try {
                setLoadingEquipment(true);
                const [equipment, alerts, stats] = await Promise.all([
                    getVMEEquipment(companyId),
                    getInspectionAlerts(companyId),
                    getInspectionStats(companyId)
                ]);
                setVmeEquipment(equipment);
                setInspectionAlerts(alerts);
                setInspectionStats(stats);
            } catch (error) {
                console.error('Error loading inspection data:', error);
            } finally {
                setLoadingEquipment(false);
            }
        }
        loadInspectionData();
    }, [companyId]);

    // Handle Equipment Form Submit
    const handleEquipmentSubmit = async () => {
        if (!equipmentFormData.plateNumber || !equipmentFormData.brand || !equipmentFormData.model || !equipmentFormData.department) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }
        const result = await createVMEEquipment({
            plateNumber: equipmentFormData.plateNumber,
            type: equipmentFormData.type,
            brand: equipmentFormData.brand,
            model: equipmentFormData.model,
            yearOfManufacture: equipmentFormData.yearOfManufacture ? parseInt(equipmentFormData.yearOfManufacture) : undefined,
            department: equipmentFormData.department,
            currentDriver: equipmentFormData.currentDriver || undefined,
            nextInspectionDue: new Date(equipmentFormData.nextInspectionDue),
            companyId: companyId || 'default',
        });
        if (result.success) {
            setShowEquipmentForm(false);
            // Refresh data
            const [equipment, alerts, stats] = await Promise.all([
                getVMEEquipment(companyId),
                getInspectionAlerts(companyId),
                getInspectionStats(companyId)
            ]);
            setVmeEquipment(equipment);
            setInspectionAlerts(alerts);
            setInspectionStats(stats);
            setEquipmentFormData({
                plateNumber: '', type: 'TRUCK', brand: '', model: '',
                yearOfManufacture: '', department: '', currentDriver: '',
                nextInspectionDue: new Date().toISOString().split('T')[0],
            });
        } else {
            alert(result.error);
        }
    };

    // Handle Inspection Form Submit
    const handleInspectionSubmit = async () => {
        if (!inspectionFormData.equipmentId || !inspectionFormData.inspector) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }
        const result = await createVMEInspection({
            equipmentId: inspectionFormData.equipmentId,
            inspectionDate: new Date(inspectionFormData.inspectionDate),
            inspector: inspectionFormData.inspector,
            inspectorOrg: inspectionFormData.inspectorOrg || undefined,
            result: inspectionFormData.result as 'PASSED' | 'FAILED' | 'CONDITIONAL',
            score: inspectionFormData.score ? parseFloat(inspectionFormData.score) : undefined,
            findings: inspectionFormData.findings || undefined,
            certificateNumber: inspectionFormData.certificateNumber || undefined,
        });
        if (result.success) {
            setShowInspectionForm(false);
            // Refresh data
            const [equipment, alerts, stats] = await Promise.all([
                getVMEEquipment(companyId),
                getInspectionAlerts(companyId),
                getInspectionStats(companyId)
            ]);
            setVmeEquipment(equipment);
            setInspectionAlerts(alerts);
            setInspectionStats(stats);
            setInspectionFormData({
                equipmentId: '', inspectionDate: new Date().toISOString().split('T')[0],
                inspector: '', inspectorOrg: '', result: 'PASSED',
                score: '', findings: '', certificateNumber: '',
            });
        } else {
            alert(result.error);
        }
    };

    // Get alert color classes
    const getAlertColor = (alertLevel: string) => {
        switch (alertLevel) {
            case 'OVERDUE': return { bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-400', badge: 'bg-red-500' };
            case 'J30': return { bg: 'bg-orange-500/20', border: 'border-orange-500/50', text: 'text-orange-400', badge: 'bg-orange-500' };
            case 'J90': return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/50', text: 'text-yellow-400', badge: 'bg-yellow-500' };
            default: return { bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-400', badge: 'bg-green-500' };
        }
    };

    // Auto-suggest sanction based on severity
    const suggestSanction = (severity: string, type: string): string => {
        if (type === 'ALCOHOL' || type === 'RECKLESS_DRIVING' && severity === 'critical') return 'TERMINATION';
        if (severity === 'critical') return 'CONFISCATION_30D';
        if (severity === 'high') return 'CONFISCATION_7D';
        if (severity === 'medium') return 'CONFISCATION_3D';
        return 'WARNING';
    };

    // Handle form submit
    const handleSubmit = () => {
        if (!formData.type || !formData.driverMatricule || !formData.driverName || !formData.department) {
            alert('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        const sanctionInfo = SANCTION_TYPES.find(s => s.value === formData.sanction);
        const confiscationDays = sanctionInfo?.days || 0;
        const today = new Date();
        const endDate = new Date(today);
        endDate.setDate(endDate.getDate() + confiscationDays);

        const newIncident: VMEIncident = {
            id: `vme-${Date.now()}`,
            type: formData.type,
            driverMatricule: formData.driverMatricule,
            driverName: formData.driverName,
            vehiclePlate: formData.vehiclePlate,
            department: formData.department,
            sector: formData.sector,
            location: formData.location,
            severity: formData.severity,
            speedRecorded: formData.speedRecorded ? parseFloat(formData.speedRecorded) : undefined,
            speedLimit: formData.speedLimit ? parseFloat(formData.speedLimit) : undefined,
            description: formData.description,
            sanction: formData.sanction,
            confiscationDays: confiscationDays > 0 ? confiscationDays : undefined,
            confiscationStart: confiscationDays > 0 ? today.toISOString().split('T')[0] : undefined,
            confiscationEnd: confiscationDays > 0 ? endDate.toISOString().split('T')[0] : undefined,
            reinstated: confiscationDays <= 0,
            companyId: companyId || 'c1',
            reportedAt: new Date().toISOString(),
        };

        setIncidents([newIncident, ...incidents]);
        setShowForm(false);
        setFormData({
            type: '', driverMatricule: '', driverName: '', vehiclePlate: '',
            department: '', sector: '', location: '', severity: 'low',
            speedRecorded: '', speedLimit: '', description: '', sanction: 'WARNING',
        });
        setActiveTab('infractions');
    };

    // Reinstate permit
    const reinstatePermit = (id: string) => {
        setIncidents(incidents.map(i => i.id === id ? { ...i, reinstated: true } : i));
    };

    // Get days remaining for confiscation
    const getDaysRemaining = (endDate?: string): number => {
        if (!endDate) return 0;
        const end = new Date(endDate);
        const today = new Date();
        const diff = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return Math.max(0, diff);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
            {/* HEADER */}
            <header className="mb-8 flex justify-between items-start animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-3 rounded-2xl shadow-lg shadow-purple-500/20">
                        <Truck className="text-white" size={28} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">VME</h1>
                        <p className="text-sm text-slate-400 font-medium">Vehicles & Mobile Equipment - Gestion des risques</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="flex gap-3">
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl px-4 py-3 border border-slate-700/50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Infractions</p>
                        <p className="text-2xl font-black text-white">{stats.totalIncidents}</p>
                    </div>
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl px-4 py-3 border border-red-500/30">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confiscations</p>
                        <p className="text-2xl font-black text-red-400">{stats.activeConfiscations}</p>
                    </div>
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl px-4 py-3 border border-green-500/30">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Conformité</p>
                        <p className="text-2xl font-black text-green-400">{stats.complianceRate}%</p>
                    </div>
                </div>
            </header>

            {/* TABS */}
            <nav className="flex gap-2 mb-6 flex-wrap animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
                {[
                    { id: 'dashboard', label: 'Tableau de Bord', icon: BarChart3 },
                    { id: 'inspections', label: 'Inspections', icon: ClipboardCheck, badge: inspectionAlerts.length },
                    { id: 'infractions', label: 'Infractions', icon: AlertTriangle },
                    { id: 'confiscations', label: 'Permis Confisqués', icon: Ban },
                    { id: 'risks', label: 'Risques par Zone', icon: MapPin },
                    { id: 'new', label: 'Signaler', icon: Plus },
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            if (tab.id === 'new') {
                                setShowForm(true);
                            } else {
                                setActiveTab(tab.id as any);
                            }
                        }}
                        className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${activeTab === tab.id
                            ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/25'
                            : tab.id === 'new'
                                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30'
                                : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                        {(tab as any).badge > 0 && (
                            <span className="ml-1 px-2 py-0.5 bg-red-500 text-white text-[10px] font-black rounded-full animate-pulse">
                                {(tab as any).badge}
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-purple-500/20 p-3 rounded-xl">
                                    <AlertTriangle className="text-purple-400" size={24} />
                                </div>
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Ce mois</span>
                            </div>
                            <p className="text-3xl font-black text-white mb-1">{stats.totalIncidents}</p>
                            <p className="text-sm text-slate-400">Infractions totales</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-red-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-red-500/20 p-3 rounded-xl">
                                    <Ban className="text-red-400" size={24} />
                                </div>
                                <span className="text-[10px] font-bold text-red-400 uppercase animate-pulse">Actif</span>
                            </div>
                            <p className="text-3xl font-black text-red-400 mb-1">{stats.activeConfiscations}</p>
                            <p className="text-sm text-slate-400">Permis confisqués</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-yellow-500/20 p-3 rounded-xl">
                                    <AlertOctagon className="text-yellow-400" size={24} />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-yellow-400 mb-1">{stats.warnings}</p>
                            <p className="text-sm text-slate-400">Avertissements</p>
                        </div>

                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-green-500/20 p-3 rounded-xl">
                                    <Shield className="text-green-400" size={24} />
                                </div>
                            </div>
                            <p className="text-3xl font-black text-green-400 mb-1">{stats.complianceRate}%</p>
                            <p className="text-sm text-slate-400">Taux de conformité</p>
                        </div>
                    </div>

                    {/* Recent Infractions & Risk Zones */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Recent Infractions */}
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                                <h3 className="font-bold text-white">Dernières Infractions</h3>
                                <button onClick={() => setActiveTab('infractions')} className="text-purple-400 text-sm font-medium hover:text-purple-300 flex items-center gap-1">
                                    Voir tout <ArrowRight size={14} />
                                </button>
                            </div>
                            <div className="divide-y divide-slate-700/30">
                                {incidents.slice(0, 4).map(inc => {
                                    const typeInfo = VME_INCIDENT_TYPES.find(t => t.value === inc.type);
                                    const sevInfo = SEVERITY_LEVELS.find(s => s.value === inc.severity);
                                    return (
                                        <div key={inc.id} className="p-4 hover:bg-slate-700/20 transition">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{typeInfo?.icon}</span>
                                                <div className="flex-1">
                                                    <p className="font-bold text-white text-sm">{inc.driverName}</p>
                                                    <p className="text-xs text-slate-400">{typeInfo?.label} - {inc.sector}</p>
                                                </div>
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${sevInfo?.color}`}>
                                                    {sevInfo?.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Risk by Department */}
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                                <h3 className="font-bold text-white">Risques par Département</h3>
                                <button onClick={() => setActiveTab('risks')} className="text-purple-400 text-sm font-medium hover:text-purple-300 flex items-center gap-1">
                                    Détails <ArrowRight size={14} />
                                </button>
                            </div>
                            <div className="p-4 space-y-3">
                                {riskByDepartment.slice(0, 5).map(dept => (
                                    <div key={dept.id} className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl bg-${dept.color}-500/20 flex items-center justify-center`}>
                                            <Building2 className={`text-${dept.color}-400`} size={18} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="font-bold text-white text-sm">{dept.name}</p>
                                                <span className="text-xs text-slate-400">{dept.count} infractions</span>
                                            </div>
                                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${dept.critical > 0 ? 'bg-red-500' :
                                                        dept.high > 0 ? 'bg-orange-500' : 'bg-yellow-500'
                                                        }`}
                                                    style={{ width: `${Math.min((dept.count / Math.max(...riskByDepartment.map(d => d.count), 1)) * 100, 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* INFRACTIONS TAB */}
            {activeTab === 'infractions' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Filters */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-4 border border-slate-700/50 flex flex-wrap gap-4 items-center">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Rechercher conducteur, matricule, plaque..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-slate-700/50 border-none rounded-xl font-medium text-sm text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-purple-500/50"
                            />
                        </div>
                        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-4 py-3 bg-slate-700/50 rounded-xl text-white text-sm outline-none cursor-pointer">
                            <option value="all">Tous types</option>
                            {VME_INCIDENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                        <select value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} className="px-4 py-3 bg-slate-700/50 rounded-xl text-white text-sm outline-none cursor-pointer">
                            <option value="all">Toutes sévérités</option>
                            {SEVERITY_LEVELS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <select value={filterDepartment} onChange={e => setFilterDepartment(e.target.value)} className="px-4 py-3 bg-slate-700/50 rounded-xl text-white text-sm outline-none cursor-pointer">
                            <option value="all">Tous départements</option>
                            {DEPARTMENTS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                        </select>
                    </div>

                    {/* Incidents Table */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-slate-700/30">
                                <tr>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Conducteur</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Véhicule</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Département</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sévérité</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sanction</th>
                                    <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredIncidents.map((inc, idx) => {
                                    const typeInfo = VME_INCIDENT_TYPES.find(t => t.value === inc.type);
                                    const sevInfo = SEVERITY_LEVELS.find(s => s.value === inc.severity);
                                    const sanctionInfo = SANCTION_TYPES.find(s => s.value === inc.sanction);
                                    return (
                                        <tr key={inc.id} className={`border-b border-slate-700/30 hover:bg-slate-700/20 transition ${idx === filteredIncidents.length - 1 ? 'border-none' : ''}`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{typeInfo?.icon}</span>
                                                    <span className="font-medium text-white text-sm">{typeInfo?.label}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-white text-sm">{inc.driverName}</p>
                                                <p className="text-[10px] text-slate-400">{inc.driverMatricule}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-slate-300 text-sm">{inc.vehiclePlate}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-medium text-slate-300 text-sm">{inc.department}</p>
                                                <p className="text-[10px] text-slate-500">{inc.sector}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${sevInfo?.color}`}>
                                                    {sevInfo?.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${sanctionInfo?.color}`}>
                                                    {sanctionInfo?.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-slate-300">{new Date(inc.reportedAt).toLocaleDateString('fr-FR')}</p>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {filteredIncidents.length === 0 && (
                            <div className="p-12 text-center">
                                <CheckCircle className="mx-auto text-green-500 mb-4" size={48} />
                                <p className="text-lg font-bold text-slate-400">Aucune infraction</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* INSPECTIONS TAB */}
            {activeTab === 'inspections' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    {/* Inspection Alerts Banner */}
                    {inspectionAlerts.filter(a => a.alertLevel === 'OVERDUE').length > 0 && (
                        <div className="bg-gradient-to-r from-red-900/80 to-red-800/60 border border-red-500/50 rounded-2xl p-4 flex items-center gap-4 animate-pulse">
                            <div className="w-14 h-14 bg-red-500/30 rounded-xl flex items-center justify-center border border-red-400/50">
                                <AlertOctagon className="text-red-400" size={28} />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-black uppercase rounded">ACCÈS BLOQUÉ</span>
                                    <span className="text-red-400 text-xs font-bold">
                                        {inspectionAlerts.filter(a => a.alertLevel === 'OVERDUE').length} équipement(s) non conforme(s)
                                    </span>
                                </div>
                                <p className="text-sm text-slate-200">
                                    Ces équipements doivent être inspectés <strong>IMMÉDIATEMENT</strong> avant toute utilisation sur site.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowInspectionForm(true)}
                                className="px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-xl text-xs font-black text-red-400 hover:bg-red-500/30 transition"
                            >
                                ENREGISTRER INSPECTION
                            </button>
                        </div>
                    )}

                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-slate-700/50">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-blue-500/20 p-2 rounded-lg">
                                    <Truck className="text-blue-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-white">{inspectionStats.total}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Équipements</p>
                        </div>
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-green-500/30">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-green-500/20 p-2 rounded-lg">
                                    <CheckCircle className="text-green-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-green-400">{inspectionStats.valid}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Conformes</p>
                        </div>
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-yellow-500/30">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-yellow-500/20 p-2 rounded-lg">
                                    <Clock className="text-yellow-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-yellow-400">{inspectionStats.pending}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">J-90</p>
                        </div>
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-orange-500/30">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-orange-500/20 p-2 rounded-lg">
                                    <AlertTriangle className="text-orange-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-orange-400">{inspectionStats.dueSoon}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">J-30 Critique</p>
                        </div>
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-red-500/30">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-red-500/20 p-2 rounded-lg animate-pulse">
                                    <Ban className="text-red-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-red-400">{inspectionStats.overdue}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Expirés</p>
                        </div>
                        <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-5 border border-emerald-500/30">
                            <div className="flex items-center justify-between mb-3">
                                <div className="bg-emerald-500/20 p-2 rounded-lg">
                                    <Shield className="text-emerald-400" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-black text-emerald-400">{inspectionStats.complianceRate}%</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Conformité</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowEquipmentForm(true)}
                            className="px-5 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all"
                        >
                            <Plus size={18} />
                            Ajouter Équipement
                        </button>
                        <button
                            onClick={() => setShowInspectionForm(true)}
                            className="px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-green-500/25 hover:-translate-y-0.5 transition-all"
                        >
                            <ClipboardCheck size={18} />
                            Enregistrer Inspection
                        </button>
                    </div>

                    {/* Equipment List */}
                    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                            <h3 className="font-bold text-white">Flotte VME - État des Inspections</h3>
                            <span className="text-xs text-slate-400">{vmeEquipment.length} équipements</span>
                        </div>

                        {loadingEquipment ? (
                            <div className="p-12 text-center">
                                <RefreshCw className="mx-auto text-slate-500 animate-spin mb-4" size={32} />
                                <p className="text-slate-400">Chargement...</p>
                            </div>
                        ) : vmeEquipment.length === 0 ? (
                            <div className="p-12 text-center">
                                <Truck className="mx-auto text-slate-600 mb-4" size={48} />
                                <p className="text-lg font-bold text-slate-400 mb-2">Aucun équipement enregistré</p>
                                <p className="text-sm text-slate-500 mb-4">Commencez par ajouter vos équipements VME</p>
                                <button
                                    onClick={() => setShowEquipmentForm(true)}
                                    className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-xl font-bold text-sm hover:bg-blue-500/30 transition"
                                >
                                    Ajouter un équipement
                                </button>
                            </div>
                        ) : (
                            <table className="w-full">
                                <thead className="bg-slate-700/30">
                                    <tr>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Équipement</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Département</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Prochaine Inspection</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Statut</th>
                                        <th className="text-left px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vmeEquipment.map((eq, idx) => {
                                        const typeInfo = VME_EQUIPMENT_TYPES.find(t => t.value === eq.type);
                                        const colors = getAlertColor(eq.alertLevel);
                                        return (
                                            <tr key={eq.id} className={`border-b border-slate-700/30 hover:bg-slate-700/20 transition ${eq.alertLevel === 'OVERDUE' ? 'animate-pulse' : ''}`}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-2xl">{typeInfo?.icon || '🚛'}</span>
                                                        <div>
                                                            <p className="font-bold text-white text-sm">{eq.plateNumber}</p>
                                                            <p className="text-[10px] text-slate-400">{eq.brand} {eq.model}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-slate-300">{typeInfo?.label || eq.type}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-slate-300">{eq.department}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className={`text-sm font-bold ${colors.text}`}>
                                                            {new Date(eq.nextInspectionDue).toLocaleDateString('fr-FR')}
                                                        </p>
                                                        <p className={`text-[10px] ${colors.text}`}>
                                                            {eq.daysUntilDue < 0
                                                                ? `Expiré depuis ${Math.abs(eq.daysUntilDue)} jour(s)`
                                                                : `Dans ${eq.daysUntilDue} jour(s)`}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${colors.bg} ${colors.text} ${colors.border} border`}>
                                                        {eq.alertLevel === 'OVERDUE' ? '⛔ BLOQUÉ' :
                                                            eq.alertLevel === 'J30' ? '🟠 CRITIQUE' :
                                                                eq.alertLevel === 'J90' ? '🟡 À PLANIFIER' : '🟢 VALIDE'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => {
                                                            setInspectionFormData({ ...inspectionFormData, equipmentId: eq.id });
                                                            setShowInspectionForm(true);
                                                        }}
                                                        className="px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-xs font-bold hover:bg-green-500/30 transition flex items-center gap-1"
                                                    >
                                                        <ClipboardCheck size={14} />
                                                        Inspecter
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* CONFISCATIONS TAB */}
            {activeTab === 'confiscations' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                        {activeConfiscations.length === 0 ? (
                            <div className="col-span-full bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-green-500/30 p-12 text-center">
                                <CheckCircle className="mx-auto text-green-400 mb-4" size={48} />
                                <p className="text-lg font-bold text-white mb-2">Aucun permis confisqué</p>
                                <p className="text-sm text-slate-400">Tous les permis sont actuellement valides</p>
                            </div>
                        ) : (
                            activeConfiscations.map(inc => {
                                const daysRemaining = getDaysRemaining(inc.confiscationEnd);
                                const sanctionInfo = SANCTION_TYPES.find(s => s.value === inc.sanction);
                                return (
                                    <div key={inc.id} className="bg-slate-800/50 backdrop-blur-xl rounded-2xl border border-red-500/30 p-6">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                                                    <Ban className="text-red-400" size={24} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white">{inc.driverName}</p>
                                                    <p className="text-xs text-slate-400">{inc.driverMatricule}</p>
                                                </div>
                                            </div>
                                            <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${sanctionInfo?.color}`}>
                                                {inc.confiscationDays}J
                                            </span>
                                        </div>

                                        <div className="space-y-3 mb-4">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-400">Véhicule:</span>
                                                <span className="text-white font-medium">{inc.vehiclePlate}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-400">Début:</span>
                                                <span className="text-white font-medium">{inc.confiscationStart}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-400">Fin:</span>
                                                <span className="text-green-400 font-medium">{inc.confiscationEnd}</span>
                                            </div>
                                        </div>

                                        <div className="bg-slate-700/50 rounded-xl p-3 mb-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs text-slate-400">Jours restants</span>
                                                <span className="text-xl font-black text-red-400">{daysRemaining}</span>
                                            </div>
                                            <div className="h-2 bg-slate-600 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full"
                                                    style={{ width: `${(daysRemaining / (inc.confiscationDays || 1)) * 100}%` }}
                                                />
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => reinstatePermit(inc.id)}
                                            className="w-full py-3 bg-green-500/20 text-green-400 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-500/30 transition"
                                        >
                                            <RotateCcw size={16} />
                                            Réintégrer le permis
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* RISKS BY ZONE TAB */}
            {activeTab === 'risks' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {riskByDepartment.map(dept => (
                            <div
                                key={dept.id}
                                className={`bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border ${dept.critical > 0 ? 'border-red-500/50' :
                                    dept.high > 0 ? 'border-orange-500/50' :
                                        dept.count > 0 ? 'border-yellow-500/50' : 'border-slate-700/50'
                                    }`}
                            >
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`w-14 h-14 rounded-xl bg-${dept.color}-500/20 flex items-center justify-center`}>
                                        <Building2 className={`text-${dept.color}-400`} size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{dept.name}</h3>
                                        <p className="text-sm text-slate-400">{dept.count} infractions</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    <div className="bg-red-500/10 rounded-lg p-2 text-center">
                                        <p className="text-xl font-black text-red-400">{dept.critical}</p>
                                        <p className="text-[9px] text-slate-400 uppercase">Critiques</p>
                                    </div>
                                    <div className="bg-orange-500/10 rounded-lg p-2 text-center">
                                        <p className="text-xl font-black text-orange-400">{dept.high}</p>
                                        <p className="text-[9px] text-slate-400 uppercase">Élevés</p>
                                    </div>
                                    <div className="bg-yellow-500/10 rounded-lg p-2 text-center">
                                        <p className="text-xl font-black text-yellow-400">{dept.count - dept.critical - dept.high}</p>
                                        <p className="text-[9px] text-slate-400 uppercase">Autres</p>
                                    </div>
                                </div>

                                {dept.count > 0 && (
                                    <button className="w-full py-2 bg-slate-700/50 text-slate-300 rounded-lg font-medium text-sm hover:bg-slate-700 transition">
                                        Voir détails
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* NEW INCIDENT FORM MODAL */}
            {showForm && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300 my-8">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-purple-500 to-indigo-600">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <AlertTriangle size={20} />
                                Signaler une Infraction VME
                            </h3>
                            <button onClick={() => setShowForm(false)} className="text-white/70 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
                            {/* Type */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type d'infraction *</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                    {VME_INCIDENT_TYPES.map(type => (
                                        <button
                                            key={type.value}
                                            onClick={() => {
                                                setFormData({
                                                    ...formData,
                                                    type: type.value,
                                                    sanction: suggestSanction(formData.severity, type.value)
                                                });
                                            }}
                                            className={`p-3 rounded-xl text-center transition ${formData.type === type.value
                                                ? 'bg-purple-500 text-white'
                                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                                                }`}
                                        >
                                            <span className="text-2xl block mb-1">{type.icon}</span>
                                            <span className="text-[10px] font-bold">{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Driver Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Matricule Conducteur *</label>
                                    <input
                                        type="text"
                                        value={formData.driverMatricule}
                                        onChange={e => setFormData({ ...formData, driverMatricule: e.target.value })}
                                        placeholder="MMG-001"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-purple-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nom Conducteur *</label>
                                    <input
                                        type="text"
                                        value={formData.driverName}
                                        onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                                        placeholder="Jean Mutombo"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-purple-500/50"
                                    />
                                </div>
                            </div>

                            {/* Vehicle & Location */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plaque Véhicule</label>
                                    <input
                                        type="text"
                                        value={formData.vehiclePlate}
                                        onChange={e => setFormData({ ...formData, vehiclePlate: e.target.value })}
                                        placeholder="KIN-1234-AB"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-purple-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Département *</label>
                                    <select
                                        value={formData.department}
                                        onChange={e => setFormData({ ...formData, department: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-purple-500/50"
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {DEPARTMENTS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Sector & Location */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secteur / Zone</label>
                                    <select
                                        value={formData.sector}
                                        onChange={e => setFormData({ ...formData, sector: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-purple-500/50"
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lieu précis</label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="Km 12, Entrée site..."
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-purple-500/50"
                                    />
                                </div>
                            </div>

                            {/* Speed (if speeding) */}
                            {formData.type === 'SPEEDING' && (
                                <div className="grid grid-cols-2 gap-4 p-4 bg-red-500/10 rounded-xl border border-red-500/30">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-red-400 uppercase tracking-widest">Vitesse enregistrée (km/h)</label>
                                        <input
                                            type="number"
                                            value={formData.speedRecorded}
                                            onChange={e => setFormData({ ...formData, speedRecorded: e.target.value })}
                                            placeholder="65"
                                            className="w-full px-4 py-3 bg-slate-700/50 border border-red-500/30 rounded-xl text-white placeholder-slate-500 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-red-400 uppercase tracking-widest">Limite de vitesse (km/h)</label>
                                        <input
                                            type="number"
                                            value={formData.speedLimit}
                                            onChange={e => setFormData({ ...formData, speedLimit: e.target.value })}
                                            placeholder="40"
                                            className="w-full px-4 py-3 bg-slate-700/50 border border-red-500/30 rounded-xl text-white placeholder-slate-500 outline-none"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Severity & Sanction */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sévérité *</label>
                                    <select
                                        value={formData.severity}
                                        onChange={e => {
                                            const newSeverity = e.target.value;
                                            setFormData({
                                                ...formData,
                                                severity: newSeverity,
                                                sanction: suggestSanction(newSeverity, formData.type)
                                            });
                                        }}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-purple-500/50"
                                    >
                                        {SEVERITY_LEVELS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sanction</label>
                                    <select
                                        value={formData.sanction}
                                        onChange={e => setFormData({ ...formData, sanction: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-purple-500/50"
                                    >
                                        {SANCTION_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Description de l'infraction</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                    placeholder="Décrivez les circonstances de l'infraction..."
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none resize-none focus:border-purple-500/50"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                onClick={handleSubmit}
                                className="w-full py-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Save size={18} />
                                Enregistrer l'infraction
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EQUIPMENT FORM MODAL */}
            {showEquipmentForm && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300 my-8">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-blue-500 to-indigo-600">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <Truck size={20} />
                                Ajouter un Équipement VME
                            </h3>
                            <button onClick={() => setShowEquipmentForm(false)} className="text-white/70 hover:text-white" aria-label="Fermer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
                            {/* Plate Number */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Plaque d'immatriculation *</label>
                                <input
                                    type="text"
                                    value={equipmentFormData.plateNumber}
                                    onChange={e => setEquipmentFormData({ ...equipmentFormData, plateNumber: e.target.value.toUpperCase() })}
                                    placeholder="KIN-1234-AB"
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
                                />
                            </div>

                            {/* Type Selection */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type d'équipement *</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {VME_EQUIPMENT_TYPES.map(type => (
                                        <button
                                            key={type.value}
                                            onClick={() => setEquipmentFormData({ ...equipmentFormData, type: type.value })}
                                            className={`p-3 rounded-xl text-center transition ${equipmentFormData.type === type.value
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                                                }`}
                                        >
                                            <span className="text-xl block mb-1">{type.icon}</span>
                                            <span className="text-[9px] font-bold">{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Brand & Model */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Marque *</label>
                                    <input
                                        type="text"
                                        value={equipmentFormData.brand}
                                        onChange={e => setEquipmentFormData({ ...equipmentFormData, brand: e.target.value })}
                                        placeholder="CAT, Komatsu..."
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Modèle *</label>
                                    <input
                                        type="text"
                                        value={equipmentFormData.model}
                                        onChange={e => setEquipmentFormData({ ...equipmentFormData, model: e.target.value })}
                                        placeholder="777D, HD785..."
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
                                    />
                                </div>
                            </div>

                            {/* Year & Department */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Année de fabrication</label>
                                    <input
                                        type="number"
                                        value={equipmentFormData.yearOfManufacture}
                                        onChange={e => setEquipmentFormData({ ...equipmentFormData, yearOfManufacture: e.target.value })}
                                        placeholder="2020"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-blue-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Département *</label>
                                    <select
                                        value={equipmentFormData.department}
                                        onChange={e => setEquipmentFormData({ ...equipmentFormData, department: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-blue-500/50"
                                        aria-label="Sélectionner le département"
                                    >
                                        <option value="">-- Sélectionner --</option>
                                        {DEPARTMENTS.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Next Inspection Due */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prochaine inspection requise *</label>
                                <input
                                    type="date"
                                    value={equipmentFormData.nextInspectionDue}
                                    onChange={e => setEquipmentFormData({ ...equipmentFormData, nextInspectionDue: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none focus:border-blue-500/50"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                onClick={handleEquipmentSubmit}
                                className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Save size={18} />
                                Enregistrer l'équipement
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* INSPECTION FORM MODAL */}
            {showInspectionForm && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-800 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300 my-8">
                        <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center bg-gradient-to-r from-green-500 to-emerald-600">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <ClipboardCheck size={20} />
                                Enregistrer une Inspection
                            </h3>
                            <button onClick={() => setShowInspectionForm(false)} className="text-white/70 hover:text-white" aria-label="Fermer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
                            {/* Equipment Selection */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Équipement *</label>
                                <select
                                    value={inspectionFormData.equipmentId}
                                    onChange={e => setInspectionFormData({ ...inspectionFormData, equipmentId: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none cursor-pointer focus:border-green-500/50"
                                    aria-label="Sélectionner l'équipement"
                                >
                                    <option value="">-- Sélectionner l'équipement --</option>
                                    {vmeEquipment.map(eq => (
                                        <option key={eq.id} value={eq.id}>
                                            {eq.plateNumber} - {eq.brand} {eq.model}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Inspection Date & Inspector */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Date d'inspection *</label>
                                    <input
                                        type="date"
                                        value={inspectionFormData.inspectionDate}
                                        onChange={e => setInspectionFormData({ ...inspectionFormData, inspectionDate: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white outline-none focus:border-green-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inspecteur *</label>
                                    <input
                                        type="text"
                                        value={inspectionFormData.inspector}
                                        onChange={e => setInspectionFormData({ ...inspectionFormData, inspector: e.target.value })}
                                        placeholder="Nom de l'inspecteur"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-green-500/50"
                                    />
                                </div>
                            </div>

                            {/* Inspector Org */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Organisation de l'inspecteur</label>
                                <input
                                    type="text"
                                    value={inspectionFormData.inspectorOrg}
                                    onChange={e => setInspectionFormData({ ...inspectionFormData, inspectorOrg: e.target.value })}
                                    placeholder="Bureau Veritas, SGS..."
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-green-500/50"
                                />
                            </div>

                            {/* Result */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Résultat de l'inspection *</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { value: 'PASSED', label: 'Conforme', color: 'green', icon: '✅' },
                                        { value: 'CONDITIONAL', label: 'Conditionnel', color: 'orange', icon: '⚠️' },
                                        { value: 'FAILED', label: 'Non conforme', color: 'red', icon: '❌' },
                                    ].map(r => (
                                        <button
                                            key={r.value}
                                            onClick={() => setInspectionFormData({ ...inspectionFormData, result: r.value })}
                                            className={`p-4 rounded-xl text-center transition flex flex-col items-center gap-2 ${inspectionFormData.result === r.value
                                                ? `bg-${r.color}-500 text-white`
                                                : `bg-slate-700/50 text-slate-300 hover:bg-slate-700 border border-${r.color}-500/30`
                                                }`}
                                        >
                                            <span className="text-2xl">{r.icon}</span>
                                            <span className="text-xs font-bold">{r.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Score & Certificate */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Score (%)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={inspectionFormData.score}
                                        onChange={e => setInspectionFormData({ ...inspectionFormData, score: e.target.value })}
                                        placeholder="95"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-green-500/50"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">N° Certificat</label>
                                    <input
                                        type="text"
                                        value={inspectionFormData.certificateNumber}
                                        onChange={e => setInspectionFormData({ ...inspectionFormData, certificateNumber: e.target.value })}
                                        placeholder="CERT-2026-001"
                                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none focus:border-green-500/50"
                                    />
                                </div>
                            </div>

                            {/* Findings */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Observations / Constatations</label>
                                <textarea
                                    value={inspectionFormData.findings}
                                    onChange={e => setInspectionFormData({ ...inspectionFormData, findings: e.target.value })}
                                    rows={3}
                                    placeholder="Décrivez les observations de l'inspection..."
                                    className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-500 outline-none resize-none focus:border-green-500/50"
                                />
                            </div>

                            {/* Submit */}
                            <button
                                onClick={handleInspectionSubmit}
                                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-green-500/25 hover:-translate-y-0.5 transition-all"
                            >
                                <Save size={18} />
                                Enregistrer l'inspection
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
