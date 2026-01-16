'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ClipboardCheck, Shield, AlertTriangle, CheckCircle, Clock, Plus,
    Users, FileText, MapPin, Calendar, Flame, Mountain, Zap, Radio,
    ChevronRight, Search, Filter, XCircle, AlertOctagon, ArrowRight,
    UserPlus, Trash2, Eye, Lock, Unlock
} from 'lucide-react';
import { useTenant } from '@/lib/TenantProvider';

// Permit Engine
import {
    createPermit,
    addTeamMember,
    transitionPermit,
    getAllPermits,
    validateTeamMemberCompetency,
    getRequiredTrainingsForPermit,
    checkSIMOPSConflicts,
    Permit,
    PermitStatus,
    WorkType,
    RiskType,
    TeamMember,
    WORK_TYPE_TO_RISKS,
    RISK_TO_REQUIRED_TRAINING,
    initializeDemoPermits,
} from '@/lib/permits';

// Training Data
import { getTrainedEmployees, getTrainingStats, TrainedEmployee } from '@/lib/seed/training-data';
import { SITE_ZONES } from '@/lib/seed';

// Status colors and labels
const STATUS_CONFIG: Record<PermitStatus, { color: string; bg: string; label: string; icon: React.ReactNode }> = {
    DRAFT: { color: 'text-slate-600', bg: 'bg-slate-100', label: 'Brouillon', icon: <FileText size={14} /> },
    TECHNICAL_REVIEW: { color: 'text-blue-600', bg: 'bg-blue-100', label: 'Revue Technique', icon: <Eye size={14} /> },
    MANAGER_APPROVAL: { color: 'text-purple-600', bg: 'bg-purple-100', label: 'Approbation Manager', icon: <Users size={14} /> },
    AREA_AUTHORIZATION: { color: 'text-orange-600', bg: 'bg-orange-100', label: 'Autorisation Zone', icon: <MapPin size={14} /> },
    ACTIVE: { color: 'text-green-600', bg: 'bg-green-100', label: 'Actif', icon: <Unlock size={14} /> },
    SUSPENDED: { color: 'text-amber-600', bg: 'bg-amber-100', label: 'Suspendu', icon: <Lock size={14} /> },
    COMPLETED: { color: 'text-emerald-600', bg: 'bg-emerald-100', label: 'Terminé', icon: <CheckCircle size={14} /> },
    CANCELLED: { color: 'text-red-600', bg: 'bg-red-100', label: 'Annulé', icon: <XCircle size={14} /> },
    CONFLICT: { color: 'text-red-600', bg: 'bg-red-100', label: 'Conflit SIMOPS', icon: <AlertOctagon size={14} /> },
};

const WORK_TYPE_CONFIG: Record<WorkType, { label: string; icon: React.ReactNode; color: string }> = {
    HOT_WORK: { label: 'Travaux par Points Chauds', icon: <Flame size={16} />, color: 'text-orange-500' },
    CONFINED_SPACE: { label: 'Espace Confiné', icon: <Mountain size={16} />, color: 'text-slate-500' },
    WORKING_AT_HEIGHT: { label: 'Travail en Hauteur', icon: <ArrowRight size={16} className="rotate-[-90deg]" />, color: 'text-blue-500' },
    EXCAVATION: { label: 'Excavation', icon: <Mountain size={16} />, color: 'text-amber-500' },
    LIFTING: { label: 'Levage', icon: <ArrowRight size={16} className="rotate-[-90deg]" />, color: 'text-indigo-500' },
    ELECTRICAL: { label: 'Électrique', icon: <Zap size={16} />, color: 'text-yellow-500' },
    RADIOGRAPHY: { label: 'Radiographie', icon: <Radio size={16} />, color: 'text-red-500' },
    GENERAL: { label: 'Général', icon: <FileText size={16} />, color: 'text-slate-400' },
};

export default function PermitsPage() {
    const { currentTenant } = useTenant();
    const [permits, setPermits] = useState<Permit[]>([]);
    const [employees, setEmployees] = useState<TrainedEmployee[]>([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedPermit, setSelectedPermit] = useState<Permit | null>(null);
    const [filterStatus, setFilterStatus] = useState<PermitStatus | 'ALL'>('ALL');

    // Form state
    const [newPermit, setNewPermit] = useState({
        workDescription: '',
        workType: 'HOT_WORK' as WorkType,
        zoneId: '',
        startDateTime: '',
        endDateTime: '',
    });
    const [teamToAdd, setTeamToAdd] = useState('');
    const [validationError, setValidationError] = useState<string | null>(null);
    const [pendingTeam, setPendingTeam] = useState<(TeamMember & { validationResult: string })[]>([]);

    useEffect(() => {
        // Initialize demo data
        if (getAllPermits().length === 0) {
            initializeDemoPermits();
        }
        setPermits(getAllPermits());
        setEmployees(getTrainedEmployees());
    }, []);

    // Get risks for selected work type
    const currentRisks = WORK_TYPE_TO_RISKS[newPermit.workType] || [];
    const requiredTrainings = getRequiredTrainingsForPermit(currentRisks);

    // Handle team member validation
    const handleValidateAndAddTeam = () => {
        if (!teamToAdd) return;

        const validation = validateTeamMemberCompetency(teamToAdd, currentRisks);

        if (validation.validationResult === 'BLOCKED') {
            setValidationError(`🚫 BLOQUÉ: ${teamToAdd} n'a pas la formation requise: ${validation.missingTrainings.join(', ')}`);
            return;
        }

        setPendingTeam([...pendingTeam, validation]);
        setTeamToAdd('');
        setValidationError(null);

        if (validation.validationResult === 'WARNING') {
            setValidationError(`⚠️ AVERTISSEMENT: ${teamToAdd} a une formation expirée: ${validation.expiredTrainings.join(', ')}`);
        }
    };

    // Handle permit creation
    const handleCreatePermit = () => {
        if (!newPermit.workDescription || !newPermit.zoneId || !newPermit.startDateTime || !newPermit.endDateTime) {
            setValidationError('Veuillez remplir tous les champs obligatoires');
            return;
        }

        const zone = SITE_ZONES.find(z => z.id === newPermit.zoneId);

        const permit = createPermit({
            requesterId: 'current-user',
            requesterName: currentTenant?.name || 'Utilisateur',
            departmentId: 'ENG',
            departmentName: 'Engineering',
            workDescription: newPermit.workDescription,
            workType: newPermit.workType,
            risks: currentRisks,
            zoneId: newPermit.zoneId,
            zoneName: zone?.name || 'Zone inconnue',
            startDateTime: newPermit.startDateTime,
            endDateTime: newPermit.endDateTime,
        });

        // Add validated team members
        pendingTeam.forEach(member => {
            addTeamMember(permit.id, member.employeeName, member.role);
        });

        setPermits(getAllPermits());
        setShowCreateModal(false);
        setNewPermit({ workDescription: '', workType: 'HOT_WORK', zoneId: '', startDateTime: '', endDateTime: '' });
        setPendingTeam([]);
        setValidationError(null);
    };

    // Filter permits
    const filteredPermits = filterStatus === 'ALL'
        ? permits
        : permits.filter(p => p.status === filterStatus);

    const stats = getTrainingStats();

    return (
        <div className="min-h-screen bg-slate-50 p-8">
            {/* HEADER */}
            <header className="mb-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-2xl shadow-lg">
                            <ClipboardCheck className="text-white" size={28} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Permit to Work</h1>
                            <p className="text-sm text-slate-400 font-bold">Gestion des Permis de Travail à Risque</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition flex items-center gap-2 shadow-lg shadow-amber-500/25"
                    >
                        <Plus size={18} />
                        Nouveau Permis
                    </button>
                </div>
            </header>

            {/* KPI CARDS */}
            <section className="grid grid-cols-5 gap-4 mb-8">
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Total Permis</p>
                    <p className="text-3xl font-black text-slate-800">{permits.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-green-500 uppercase mb-1">Actifs</p>
                    <p className="text-3xl font-black text-green-600">{permits.filter(p => p.status === 'ACTIVE').length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-orange-500 uppercase mb-1">En Attente</p>
                    <p className="text-3xl font-black text-orange-600">{permits.filter(p => ['TECHNICAL_REVIEW', 'MANAGER_APPROVAL', 'AREA_AUTHORIZATION'].includes(p.status)).length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-red-500 uppercase mb-1">Conflits</p>
                    <p className="text-3xl font-black text-red-600">{permits.filter(p => p.status === 'CONFLICT').length}</p>
                </div>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                    <p className="text-xs font-bold text-blue-500 uppercase mb-1">Employés Formés</p>
                    <p className="text-3xl font-black text-blue-600">{stats.uniqueEmployees}</p>
                </div>
            </section>

            {/* FILTERS */}
            <section className="flex gap-2 mb-6 flex-wrap">
                <button
                    onClick={() => setFilterStatus('ALL')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition ${filterStatus === 'ALL' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                >
                    Tous
                </button>
                {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                    <button
                        key={status}
                        onClick={() => setFilterStatus(status as PermitStatus)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition flex items-center gap-2 ${filterStatus === status ? `${config.bg} ${config.color}` : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                    >
                        {config.icon}
                        {config.label}
                    </button>
                ))}
            </section>

            {/* PERMITS LIST */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <h2 className="font-bold text-slate-800">Liste des Permis</h2>
                </div>

                {filteredPermits.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">
                        <ClipboardCheck size={48} className="mx-auto mb-4 opacity-50" />
                        <p>Aucun permis trouvé</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filteredPermits.map(permit => {
                            const statusConfig = STATUS_CONFIG[permit.status];
                            const workConfig = WORK_TYPE_CONFIG[permit.workType];

                            return (
                                <div key={permit.id} className="p-4 hover:bg-slate-50 transition cursor-pointer" onClick={() => setSelectedPermit(permit)}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-2 rounded-xl ${workConfig.color} bg-slate-100`}>
                                                {workConfig.icon}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{permit.requestNumber}</p>
                                                <p className="text-sm text-slate-500">{permit.workDescription}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-xs text-slate-400">{permit.zoneName}</p>
                                                <p className="text-xs text-slate-500">{new Date(permit.startDateTime).toLocaleDateString('fr-FR')}</p>
                                            </div>

                                            <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 ${statusConfig.bg} ${statusConfig.color}`}>
                                                {statusConfig.icon}
                                                {statusConfig.label}
                                            </span>

                                            <ChevronRight size={16} className="text-slate-300" />
                                        </div>
                                    </div>

                                    {/* Team preview */}
                                    {permit.teamMembers.length > 0 && (
                                        <div className="mt-3 flex items-center gap-2">
                                            <Users size={14} className="text-slate-400" />
                                            <div className="flex -space-x-2">
                                                {permit.teamMembers.slice(0, 4).map((member, i) => (
                                                    <div key={i} className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${member.competencyStatus === 'VALID' ? 'bg-green-500' : member.competencyStatus === 'EXPIRED' ? 'bg-amber-500' : 'bg-red-500'}`}>
                                                        {member.employeeName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                    </div>
                                                ))}
                                                {permit.teamMembers.length > 4 && (
                                                    <div className="w-7 h-7 rounded-full bg-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                                        +{permit.teamMembers.length - 4}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* SIMOPS Conflict Alert */}
                                    {permit.simopsConflicts.length > 0 && (
                                        <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                                            <AlertOctagon size={16} className="text-red-500" />
                                            <span className="text-xs font-bold text-red-600">
                                                CONFLIT SIMOPS: {permit.simopsConflicts[0].reason}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* CREATE PERMIT MODAL */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-6 text-white sticky top-0">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-white/20 p-2 rounded-xl">
                                        <ClipboardCheck size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black">Nouveau Permis de Travail</h2>
                                        <p className="text-white/70 text-sm">Création avec validation des compétences</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="p-2 hover:bg-white/20 rounded-lg transition"
                                    aria-label="Fermer"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-5">
                            {/* Work Type */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Type de Travail *</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(WORK_TYPE_CONFIG).map(([type, config]) => (
                                        <button
                                            key={type}
                                            onClick={() => setNewPermit({ ...newPermit, workType: type as WorkType })}
                                            className={`p-3 rounded-xl border-2 transition flex flex-col items-center gap-1 ${newPermit.workType === type ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-slate-300'}`}
                                        >
                                            <span className={config.color}>{config.icon}</span>
                                            <span className="text-[10px] font-bold text-slate-600 text-center">{config.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Required Trainings Info */}
                            {requiredTrainings.length > 0 && (
                                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                                    <p className="text-xs font-bold text-amber-700 mb-2 flex items-center gap-2">
                                        <AlertTriangle size={14} />
                                        Formations Requises pour ce Type de Travail:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {requiredTrainings.map(t => (
                                            <span key={t} className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg text-xs font-bold">
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Description du Travail *</label>
                                <textarea
                                    value={newPermit.workDescription}
                                    onChange={(e) => setNewPermit({ ...newPermit, workDescription: e.target.value })}
                                    placeholder="Décrire les travaux à effectuer..."
                                    rows={3}
                                    className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition resize-none"
                                />
                            </div>

                            {/* Zone & Time */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Zone *</label>
                                    <select
                                        value={newPermit.zoneId}
                                        onChange={(e) => setNewPermit({ ...newPermit, zoneId: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition"
                                        aria-label="Zone de travail"
                                    >
                                        <option value="">Sélectionner...</option>
                                        {SITE_ZONES.map(zone => (
                                            <option key={zone.id} value={zone.id}>{zone.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Début *</label>
                                        <input
                                            type="datetime-local"
                                            value={newPermit.startDateTime}
                                            onChange={(e) => setNewPermit({ ...newPermit, startDateTime: e.target.value })}
                                            className="w-full px-3 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-amber-500 outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Fin *</label>
                                        <input
                                            type="datetime-local"
                                            value={newPermit.endDateTime}
                                            onChange={(e) => setNewPermit({ ...newPermit, endDateTime: e.target.value })}
                                            className="w-full px-3 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-amber-500 outline-none transition"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Team Members with Validation */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Équipe (Validation Compétences)</label>
                                <div className="flex gap-2 mb-3">
                                    <select
                                        value={teamToAdd}
                                        onChange={(e) => setTeamToAdd(e.target.value)}
                                        className="flex-1 px-4 py-3 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium focus:border-amber-500 outline-none transition"
                                        aria-label="Sélectionner un employé"
                                    >
                                        <option value="">Sélectionner un employé...</option>
                                        {employees.map(emp => (
                                            <option key={emp.id} value={emp.name}>{emp.name} - {emp.department}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleValidateAndAddTeam}
                                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-sm transition flex items-center gap-2"
                                    >
                                        <UserPlus size={16} />
                                        Valider & Ajouter
                                    </button>
                                </div>

                                {/* Validation Error/Warning */}
                                {validationError && (
                                    <div className={`p-3 rounded-xl mb-3 ${validationError.includes('BLOQUÉ') ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'}`}>
                                        <p className={`text-sm font-bold ${validationError.includes('BLOQUÉ') ? 'text-red-600' : 'text-amber-600'}`}>
                                            {validationError}
                                        </p>
                                    </div>
                                )}

                                {/* Pending Team */}
                                {pendingTeam.length > 0 && (
                                    <div className="space-y-2">
                                        {pendingTeam.map((member, i) => (
                                            <div key={i} className={`p-3 rounded-xl flex items-center justify-between ${member.competencyStatus === 'VALID' ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${member.competencyStatus === 'VALID' ? 'bg-green-500' : 'bg-amber-500'}`}>
                                                        {member.employeeName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-800">{member.employeeName}</p>
                                                        <p className="text-xs text-slate-500">{member.department}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {member.competencyStatus === 'VALID' ? (
                                                        <span className="px-2 py-1 bg-green-100 text-green-600 rounded-lg text-xs font-bold flex items-center gap-1">
                                                            <CheckCircle size={12} /> Compétences OK
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-1 bg-amber-100 text-amber-600 rounded-lg text-xs font-bold flex items-center gap-1">
                                                            <AlertTriangle size={12} /> Expirée
                                                        </span>
                                                    )}
                                                    <button
                                                        onClick={() => setPendingTeam(pendingTeam.filter((_, j) => j !== i))}
                                                        className="p-1 text-slate-400 hover:text-red-500 transition"
                                                        aria-label="Retirer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 sticky bottom-0">
                            <button
                                onClick={() => {
                                    setShowCreateModal(false);
                                    setNewPermit({ workDescription: '', workType: 'HOT_WORK', zoneId: '', startDateTime: '', endDateTime: '' });
                                    setPendingTeam([]);
                                    setValidationError(null);
                                }}
                                className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-xl font-bold text-sm transition"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handleCreatePermit}
                                disabled={!newPermit.workDescription || !newPermit.zoneId || pendingTeam.length === 0}
                                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-sm transition flex items-center gap-2"
                            >
                                <ClipboardCheck size={16} />
                                Créer le Permis
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
