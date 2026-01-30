"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
    Search, Plus, Download, Upload, Trash2, Edit2,
    CheckCircle2, XCircle, X, Save, User, BookOpen,
    Target, HardHat, Calendar as CalendarIcon, ArrowUpDown,
    AlertTriangle, Settings2, Check, Loader2, FileSpreadsheet,
    Link2, ArrowRight, UserPlus, AlertCircle, RefreshCw,
    Plug2, Clock, Users, Zap, Award, Shield, IdCard, GraduationCap,
    Flame, FileCheck
} from 'lucide-react';

// Import permit creation functions
import { createPermit, WORK_TYPE_TO_RISKS, type WorkType } from '@/lib/permits';
import { getTrainedEmployees, getEmployeeTrainingStatus, type TrainedEmployee } from '@/lib/seed/training-data';
// Local settings (useAppSettings was not exported from layout)
const useAppSettings = () => {
    return {
        theme: 'dark' as 'light' | 'dark',
        t: (key: string) => key // Simple passthrough for translations
    };
};

// --- INTERFACES ---
interface AttendanceEntry {
    id: string;
    sessionId?: string; // Group sessions share same sessionId
    date: string;
    name: string;
    matricule: string;
    site: string;
    training: string;
    trainerId?: string;
    trainerName?: string;
    timeSlot?: string; // e.g., "08:00-10:00"
    durationHours?: number;
    type: string;
    equipment: string;
    scoreTh: number;
    scorePr: number;
    result: 'COMP' | 'NYC';
}

// Grouped Session for reporting (Trainer load = 1x duration, not agents x duration)
interface GroupedSession {
    sessionId: string;
    date: string;
    training: string;
    trainerId: string;
    trainerName: string;
    timeSlot: string;
    durationHours: number;
    agents: { matricule: string; name: string; scoreTh: number; scorePr: number; result: 'COMP' | 'NYC' }[];
    trainerLoadHours: number; // Always = durationHours (NOT agents.length * durationHours)
    agentTotalHours: number; // = agents.length * durationHours (for agent matrix only)
}

interface ExportColumn {
    id: keyof AttendanceEntry;
    label: string;
    selected: boolean;
}

interface ImportRow {
    id: string;
    data: Record<string, string>;
    errors: string[];
    status: 'valid' | 'warning' | 'error';
}

interface ColumnMapping {
    sourceColumn: string;
    targetField: string;
}

interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
}

// --- MASTER DATA LOOKUP (Instant <200ms) ---
const AGENTS_DB = [
    { matricule: 'MMG-2024-001', fullName: 'JEAN KABEYA', function: 'Operator FAM', department: 'Process', companyName: 'MMG Kinsevere' },
    { matricule: 'MMG-2024-002', fullName: 'SARAH MBIYA', function: 'HSE Supervisor', department: 'Safety', companyName: 'MMG Kinsevere' },
    { matricule: 'KAM-2024-001', fullName: 'PAUL LUNDA', function: 'Maintenance Tech', department: 'Maintenance', companyName: 'Kamoa Copper' },
    { matricule: 'EPS-450', fullName: 'MICHEL DUBOIS', function: 'Electrician', department: 'Maintenance', companyName: 'EPS' },
    { matricule: 'EPS-451', fullName: 'SARAH MWAMBA', function: 'Trainer', department: 'Training', companyName: 'EPS' },
];

// Instant lookup function (<200ms)
const instantLookup = (matricule: string) => {
    if (!matricule || matricule.length < 3) return null;
    const normalized = matricule.toUpperCase().trim();
    return AGENTS_DB.find(a =>
        a.matricule.toUpperCase().includes(normalized) ||
        normalized.includes(a.matricule.toUpperCase())
    ) || null;
};

// --- TRAINERS DATABASE ---
const TRAINERS_DB = [
    { id: 'TR-001', name: 'JEAN-PIERRE KALALA', specialty: 'Travail en Hauteur', companyId: 'eps' },
    { id: 'TR-002', name: 'MARIE LUSAMBA', specialty: 'Conduite Défensive', companyId: 'eps' },
    { id: 'TR-003', name: 'PAUL KABONGO', specialty: 'Électricité', companyId: 'eps' },
    { id: 'TR-004', name: 'SARAH MWAMBA', specialty: 'HSE Général', companyId: 'eps' },
];

// --- TRAINING COURSES ---
const TRAINING_COURSES = [
    { id: 'TH', code: 'HR-HAU', title: 'Travail en Hauteur', duration: 8 },
    { id: 'CD', code: 'HSE-CD', title: 'Conduite Défensive', duration: 4 },
    { id: 'EC', code: 'HR-EC', title: 'Espaces Confinés', duration: 8 },
    { id: 'GI', code: 'HSE-IND', title: 'General Induction', duration: 4 },
    { id: 'RL', code: 'HR-LEV', title: 'Rigging & Levage', duration: 16 },
];

// --- SESSION ID GENERATOR ---
// Same Trainer + Same Course + Same Date + Same TimeSlot = Same Session_ID
const generateSessionId = (trainerId: string, courseCode: string, date: string, timeSlot: string): string => {
    const cleanDate = date.replace(/-/g, '');
    const cleanTime = timeSlot.replace(/:/g, '').replace('-', '');
    return `SES-${trainerId}-${courseCode}-${cleanDate}-${cleanTime}`;
};

// Time slots for sessions
const TIME_SLOTS = [
    '07:00-11:00', '08:00-12:00', '13:00-17:00', '14:00-18:00'
];


// Target fields for mapping
const TARGET_FIELDS = [
    { id: 'date', label: 'Date', required: true },
    { id: 'matricule', label: 'Matricule', required: true },
    { id: 'name', label: 'Nom Complet', required: true },
    { id: 'training', label: 'Formation', required: true },
    { id: 'site', label: 'Site', required: false },
    { id: 'type', label: 'Type', required: false },
    { id: 'scoreTh', label: 'Score Théorique', required: false },
    { id: 'scorePr', label: 'Score Pratique', required: false },
];

// Auto-detect column mappings
const AUTO_MAPPINGS: Record<string, string> = {
    'id': 'matricule', 'ID': 'matricule', 'matricule': 'matricule', 'Matricule': 'matricule',
    'name': 'name', 'nom': 'name', 'Name': 'name', 'Nom': 'name', 'fullname': 'name',
    'date': 'date', 'Date': 'date', 'DATE': 'date',
    'formation': 'training', 'Formation': 'training', 'training': 'training', 'course': 'training',
    'site': 'site', 'Site': 'site', 'company': 'site',
    'type': 'type', 'Type': 'type',
    'scoreth': 'scoreTh', 'ScoreTh': 'scoreTh', 'theorie': 'scoreTh', 'theory': 'scoreTh',
    'scorepr': 'scorePr', 'ScorePr': 'scorePr', 'pratique': 'scorePr', 'practice': 'scorePr',
};

export default function AttendancePage() {
    const { theme, t } = useAppSettings();
    const isDark = theme === 'dark';

    // --- STATE ---
    const [activeTab, setActiveTab] = useState<'registre' | 'certifications'>('registre');
    const [entries, setEntries] = useState<AttendanceEntry[]>([
        { id: '1', date: '2026-01-02', name: 'SARAH NGOY', matricule: 'MAT-202600', site: 'Ivanhoe', training: 'Travail en Hauteur', type: 'Refresher', equipment: 'LV', scoreTh: 65, scorePr: 73, result: 'NYC' },
        { id: '2', date: '2026-01-02', name: 'MOISE LUNDA', matricule: 'MAT-202601', site: 'Kamoa', training: 'Conduite Défensive', type: 'Initial', equipment: 'Bus', scoreTh: 85, scorePr: 92, result: 'COMP' },
    ]);
    const [search, setSearch] = useState('');
    const [toasts, setToasts] = useState<Toast[]>([]);

    // Certifications Tab State
    const [certSearch, setCertSearch] = useState('');
    const [certFilter, setCertFilter] = useState<'all' | 'hse' | 'vme' | 'high_risk'>('all');

    // Form Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<Partial<AttendanceEntry>>({
        date: new Date().toISOString().split('T')[0], name: '', matricule: '', site: '', training: '', type: 'Initial', equipment: '-', scoreTh: 0, scorePr: 0
    });

    // Smart Lookup State
    const [lookupResult, setLookupResult] = useState<{ loading: boolean; found: boolean; agent: typeof AGENTS_DB[0] | null; error: string | null }>({
        loading: false, found: false, agent: null, error: null
    });

    // Quick Profile Modal
    const [showQuickProfile, setShowQuickProfile] = useState(false);
    const [quickProfileData, setQuickProfileData] = useState({ matricule: '', firstName: '', lastName: '', department: '' });

    // Import Modal State
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importStep, setImportStep] = useState<'upload' | 'mapping' | 'review' | 'complete'>('upload');
    const [importedHeaders, setImportedHeaders] = useState<string[]>([]);
    const [importedData, setImportedData] = useState<Record<string, string>[]>([]);
    const [columnMappings, setColumnMappings] = useState<ColumnMapping[]>([]);
    const [stagingData, setStagingData] = useState<ImportRow[]>([]);

    // Export Modal State
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [exportColumns, setExportColumns] = useState<ExportColumn[]>([
        { id: 'date', label: 'Date', selected: true },
        { id: 'name', label: 'Nom', selected: true },
        { id: 'matricule', label: 'Matricule', selected: true },
        { id: 'training', label: 'Formation', selected: true },
        { id: 'scoreTh', label: 'Th%', selected: true },
        { id: 'scorePr', label: 'Pr%', selected: true },
        { id: 'result', label: 'Résultat', selected: true },
    ]);

    // GROUP SESSION MODAL STATE
    const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
    const [groupSessionData, setGroupSessionData] = useState({
        date: new Date().toISOString().split('T')[0],
        trainerId: '',
        trainerName: '',
        courseId: '',
        courseTitle: '',
        timeSlot: '08:00-12:00',
        durationHours: 4,
        site: 'EPS',
        type: 'Initial',
    });
    const [groupAgents, setGroupAgents] = useState<{ matricule: string; name: string; site: string }[]>([]);
    const [groupMatriculeInput, setGroupMatriculeInput] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- TOAST SYSTEM ---
    const showToast = useCallback((type: Toast['type'], message: string) => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { id, type, message }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
    }, []);

    // --- DERIVE CERTIFIED AGENTS FROM REGISTRE ENTRIES ---
    // Only show agents who have entries in the attendance register
    const certifiedAgents = useMemo(() => {
        // Get all trained employees data
        const allTrainedEmployees = getTrainedEmployees();

        // Extract unique matricules from attendance entries
        const registeredMatricules = new Set(entries.map(e => e.matricule));

        // Filter to only include agents who have attendance records
        return allTrainedEmployees.filter(agent =>
            registeredMatricules.has(agent.employeeId)
        );
    }, [entries]);

    // --- FILTERED CERTIFIED AGENTS ---
    const filteredCertifiedAgents = useMemo(() => {
        return certifiedAgents.filter(agent => {
            // Search filter
            const matchesSearch = !certSearch ||
                agent.name.toLowerCase().includes(certSearch.toLowerCase()) ||
                agent.employeeId.toLowerCase().includes(certSearch.toLowerCase()) ||
                agent.department.toLowerCase().includes(certSearch.toLowerCase());

            // Category filter - map course types to categories
            const matchesFilter = certFilter === 'all' ||
                agent.trainings.some(t => {
                    if (!t.isValid) return false; // Only count valid certifications
                    const courseType = t.courseType.toUpperCase();
                    if (certFilter === 'hse') return courseType.includes('HSE') || courseType.includes('INDUCTION') || courseType.includes('SAFETY');
                    if (certFilter === 'vme') return courseType.includes('VME') || courseType.includes('EQUIPMENT') || courseType.includes('VEHICLE');
                    if (certFilter === 'high_risk') return courseType.includes('HEIGHT') || courseType.includes('CONFINED') || courseType.includes('HOT') || courseType.includes('RIGGING');
                    return false;
                });

            return matchesSearch && matchesFilter;
        });
    }, [certifiedAgents, certSearch, certFilter]);

    // --- SMART LOOKUP (Instant <200ms) ---
    const handleMatriculeChange = useCallback((value: string) => {
        setFormData(prev => ({ ...prev, matricule: value }));

        if (value.length < 3) {
            setLookupResult({ loading: false, found: false, agent: null, error: null });
            return;
        }

        // Instant lookup - no debounce needed
        const agent = instantLookup(value);
        if (agent) {
            setLookupResult({ loading: false, found: true, agent, error: null });
            setFormData(prev => ({ ...prev, name: agent.fullName, site: agent.companyName }));
        } else {
            setLookupResult({ loading: false, found: false, agent: null, error: 'Matricule non trouvé' });
        }
    }, []);

    // --- QUICK PROFILE CREATION ---
    const handleCreateQuickProfile = () => {
        const fullName = `${quickProfileData.firstName} ${quickProfileData.lastName}`.toUpperCase();
        AGENTS_DB.push({
            matricule: quickProfileData.matricule.toUpperCase(),
            fullName,
            function: 'Agent',
            department: quickProfileData.department || 'Operations',
            companyName: 'EPS'
        });
        setFormData(prev => ({ ...prev, name: fullName, matricule: quickProfileData.matricule.toUpperCase() }));
        setLookupResult({ loading: false, found: true, agent: AGENTS_DB[AGENTS_DB.length - 1], error: null });
        setShowQuickProfile(false);
        showToast('success', `Profil ${fullName} créé avec succès`);
    };

    // --- FILE IMPORT HANDLING ---
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            const lines = text.split('\n').filter(l => l.trim());
            if (lines.length < 2) {
                showToast('error', 'Fichier vide ou invalide');
                return;
            }

            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            const rows = lines.slice(1).map(line => {
                const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
                const row: Record<string, string> = {};
                headers.forEach((h, i) => { row[h] = values[i] || ''; });
                return row;
            });

            setImportedHeaders(headers);
            setImportedData(rows);

            // Auto-detect mappings
            const autoMappings = headers.map(h => ({
                sourceColumn: h,
                targetField: AUTO_MAPPINGS[h] || AUTO_MAPPINGS[h.toLowerCase()] || ''
            }));
            setColumnMappings(autoMappings);
            setImportStep('mapping');
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    // --- PROCESS MAPPINGS INTO STAGING ---
    const processImportData = () => {
        const staged: ImportRow[] = importedData.map((row, idx) => {
            const mappedData: Record<string, string> = {};
            const errors: string[] = [];

            columnMappings.forEach(mapping => {
                if (mapping.targetField && row[mapping.sourceColumn] !== undefined) {
                    mappedData[mapping.targetField] = row[mapping.sourceColumn];
                }
            });

            // Validate required fields
            if (!mappedData.matricule) errors.push('Matricule manquant');
            if (!mappedData.name) errors.push('Nom manquant');
            if (!mappedData.training) errors.push('Formation manquante');

            // Check for duplicates
            const isDuplicate = entries.some(e =>
                e.matricule === mappedData.matricule &&
                e.training === mappedData.training &&
                e.date === mappedData.date
            );
            if (isDuplicate) errors.push('Doublon détecté');

            return {
                id: `import-${idx}`,
                data: mappedData,
                errors,
                status: errors.length > 0 ? (errors.some(e => e.includes('manquant')) ? 'error' : 'warning') : 'valid'
            };
        });

        setStagingData(staged);
        setImportStep('review');
    };

    // --- INLINE EDITING IN STAGING ---
    const updateStagingRow = (id: string, field: string, value: string) => {
        setStagingData(prev => prev.map(row => {
            if (row.id !== id) return row;
            const newData = { ...row.data, [field]: value };
            const errors: string[] = [];
            if (!newData.matricule) errors.push('Matricule manquant');
            if (!newData.name) errors.push('Nom manquant');
            if (!newData.training) errors.push('Formation manquante');
            return { ...row, data: newData, errors, status: errors.length > 0 ? 'error' : 'valid' };
        }));
    };

    // --- FINAL PUSH TO DATABASE ---
    const pushToDatabase = () => {
        const validRows = stagingData.filter(r => r.status !== 'error');
        const newEntries: AttendanceEntry[] = validRows.map(row => ({
            id: Date.now().toString() + Math.random(),
            date: row.data.date || new Date().toISOString().split('T')[0],
            name: row.data.name?.toUpperCase() || '',
            matricule: row.data.matricule?.toUpperCase() || '',
            site: row.data.site || 'EPS',
            training: row.data.training || '',
            type: row.data.type || 'Initial',
            equipment: '-',
            scoreTh: parseInt(row.data.scoreTh) || 0,
            scorePr: parseInt(row.data.scorePr) || 0,
            result: (parseInt(row.data.scoreTh) >= 80 && parseInt(row.data.scorePr) >= 80) ? 'COMP' : 'NYC'
        }));

        setEntries(prev => [...newEntries, ...prev]);
        showToast('success', `${newEntries.length} entrées importées avec succès`);
        setImportStep('complete');
        setTimeout(() => {
            setIsImportModalOpen(false);
            setImportStep('upload');
            setStagingData([]);
        }, 2000);
    };

    // --- COMPUTED VALUES ---
    const calculatedResult = useMemo(() => {
        const th = Number(formData.scoreTh || 0);
        const pr = Number(formData.scorePr || 0);
        return (th >= 80 && pr >= 80) ? 'COMP' : 'NYC';
    }, [formData.scoreTh, formData.scorePr]);

    const formProgress = useMemo(() => {
        const fields = [formData.name, formData.matricule, formData.training];
        const filled = fields.filter(f => f && f.trim() !== '').length;
        return Math.round((filled / fields.length) * 100);
    }, [formData]);

    const filteredEntries = useMemo(() => {
        return entries.filter(e =>
            e.name.toLowerCase().includes(search.toLowerCase()) ||
            e.matricule.toLowerCase().includes(search.toLowerCase()) ||
            e.training.toLowerCase().includes(search.toLowerCase())
        );
    }, [entries, search]);

    // Today's stats
    const todayStats = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = entries.filter(e => e.date === today);
        const totalHours = todayEntries.length * 4; // Assume 4h per training
        return { agents: todayEntries.length, hours: totalHours };
    }, [entries]);

    // --- GROUPED SESSIONS CALCULATOR (Real Hours) ---
    // Rule: 10 agents × 2h = 2h trainer load, NOT 20h
    const groupedSessions = useMemo(() => {
        const sessionMap = new Map<string, GroupedSession>();

        entries.forEach(entry => {
            const sessionId = entry.sessionId || `SOLO-${entry.id}`;
            const duration = entry.durationHours || 4;

            if (sessionMap.has(sessionId)) {
                const session = sessionMap.get(sessionId)!;
                session.agents.push({
                    matricule: entry.matricule,
                    name: entry.name,
                    scoreTh: entry.scoreTh,
                    scorePr: entry.scorePr,
                    result: entry.result
                });
                session.agentTotalHours += duration;
            } else {
                sessionMap.set(sessionId, {
                    sessionId,
                    date: entry.date,
                    training: entry.training,
                    trainerId: entry.trainerId || 'TR-000',
                    trainerName: entry.trainerName || 'Non assigné',
                    timeSlot: entry.timeSlot || '08:00-12:00',
                    durationHours: duration,
                    agents: [{
                        matricule: entry.matricule,
                        name: entry.name,
                        scoreTh: entry.scoreTh,
                        scorePr: entry.scorePr,
                        result: entry.result
                    }],
                    trainerLoadHours: duration, // Always = duration, not agents * duration
                    agentTotalHours: duration
                });
            }
        });

        return Array.from(sessionMap.values());
    }, [entries]);

    // Real stats for CEO reporting
    const realHoursStats = useMemo(() => {
        const trainerLoad = groupedSessions.reduce((sum, s) => sum + s.trainerLoadHours, 0);
        const agentHours = groupedSessions.reduce((sum, s) => sum + s.agentTotalHours, 0);
        const uniqueSessions = groupedSessions.filter(s => s.agents.length > 1).length;
        return { trainerLoad, agentHours, uniqueSessions };
    }, [groupedSessions]);


    // --- HANDLERS ---
    const handleSave = () => {
        const entryToSave: AttendanceEntry = {
            ...(formData as AttendanceEntry),
            name: formData.name?.toUpperCase() || '',
            matricule: formData.matricule?.toUpperCase() || '',
            result: calculatedResult
        };
        if (isEditing && formData.id) {
            setEntries(entries.map(e => e.id === formData.id ? entryToSave : e));
            showToast('success', 'Entrée mise à jour');
        } else {
            setEntries([{ ...entryToSave, id: Date.now().toString() }, ...entries]);
            showToast('success', 'Nouveau pointage enregistré');
        }
        setIsModalOpen(false);
        resetForm();
    };

    const resetForm = () => {
        setFormData({ date: new Date().toISOString().split('T')[0], name: '', matricule: '', site: '', training: '', type: 'Initial', equipment: '-', scoreTh: 0, scorePr: 0 });
        setLookupResult({ loading: false, found: false, agent: null, error: null });
    };

    const executeExport = () => {
        const activeCols = exportColumns.filter(c => c.selected);
        const csvContent = [
            activeCols.map(c => c.label).join(","),
            ...filteredEntries.map(e => activeCols.map(col => e[col.id]).join(","))
        ].join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `registre_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        setIsExportModalOpen(false);
        showToast('success', 'Export CSV généré');
    };

    // --- RENDER ---
    return (
        <div className={`min-h-screen font-sans transition-colors duration-300 ${isDark ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-800'}`}>

            {/* TOAST NOTIFICATIONS */}
            <div className="fixed top-24 right-6 z-[200] space-y-3">
                {toasts.map(toast => (
                    <div key={toast.id} className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl animate-in slide-in-from-right duration-300 ${toast.type === 'success' ? 'bg-emerald-500 text-white' :
                        toast.type === 'error' ? 'bg-red-500 text-white' :
                            toast.type === 'warning' ? 'bg-amber-500 text-white' :
                                'bg-blue-500 text-white'
                        }`}>
                        {toast.type === 'success' && <CheckCircle2 size={20} />}
                        {toast.type === 'error' && <XCircle size={20} />}
                        {toast.type === 'warning' && <AlertTriangle size={20} />}
                        {toast.type === 'info' && <AlertCircle size={20} />}
                        <span className="font-bold text-sm">{toast.message}</span>
                    </div>
                ))}
            </div>

            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.xlsx,.xls" className="hidden" />

            {/* HEADER */}
            <div className={`border-b px-10 py-6 flex justify-between items-center sticky top-0 z-30 backdrop-blur-md ${isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-100'}`}>
                <div>
                    <h1 className="text-2xl font-black tracking-tight">Registre & Certifications</h1>
                    <p className={`text-xs font-bold mt-1 uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        {activeTab === 'registre'
                            ? `${filteredEntries.length} agents • Hub Central d'Alimentation`
                            : `${filteredCertifiedAgents.length} agents certifiés sur ${certifiedAgents.length} du registre`
                        }
                    </p>

                    {/* Tab Navigation */}
                    <div className="flex gap-2 mt-4">
                        <button
                            onClick={() => setActiveTab('registre')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs uppercase transition-all ${activeTab === 'registre'
                                ? 'bg-blue-600 text-white shadow-lg'
                                : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            <Users size={14} />
                            Registre d'Appel
                        </button>
                        <button
                            onClick={() => setActiveTab('certifications')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs uppercase transition-all ${activeTab === 'certifications'
                                ? 'bg-emerald-600 text-white shadow-lg'
                                : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            <Award size={14} />
                            Permis & Certification
                        </button>
                    </div>
                </div>

                {/* Real-time Counter Widget */}
                <div className={`flex items-center gap-4 px-5 py-3 rounded-2xl ${isDark ? 'bg-slate-800 border border-slate-700' : 'bg-emerald-50 border border-emerald-100'}`}>
                    <div className="flex items-center gap-2">
                        <Users size={16} className="text-emerald-500" />
                        <span className="font-black text-emerald-600">{todayStats.agents}</span>
                        <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>formés</span>
                    </div>
                    <div className="w-px h-6 bg-slate-300" />
                    <div className="flex items-center gap-2">
                        <Clock size={16} className="text-blue-500" />
                        <span className="font-black text-blue-600">{realHoursStats.trainerLoad}h</span>
                        <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>charge</span>
                    </div>
                    {realHoursStats.uniqueSessions > 0 && (
                        <>
                            <div className="w-px h-6 bg-slate-300" />
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-purple-100 rounded-lg">
                                <span className="text-[10px] font-black text-purple-600">{realHoursStats.uniqueSessions} groupées</span>
                            </div>
                        </>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                    <button onClick={() => setIsGroupModalOpen(true)} className="flex items-center gap-2 px-5 py-3 bg-purple-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg hover:bg-purple-500 transition-all active:scale-95">
                        <Users size={16} /> Session Groupe
                    </button>
                    <button onClick={() => { setIsImportModalOpen(true); setImportStep('upload'); }} className="flex items-center gap-2 px-5 py-3 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase shadow-lg hover:bg-emerald-500 transition-all active:scale-95">
                        <Upload size={16} /> Importer
                    </button>
                    <button onClick={() => setIsExportModalOpen(true)} className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs uppercase transition-all active:scale-95 ${isDark ? 'bg-slate-700 text-slate-200 hover:bg-slate-600' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
                        <Download size={16} /> Exporter
                    </button>
                    <button onClick={() => { setIsEditing(false); resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-blue-500 transition-all active:scale-95">
                        <Plus size={18} strokeWidth={3} /> Nouveau
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="p-8 max-w-[1600px] mx-auto space-y-6">
                {/* ============ TAB: REGISTRE D'APPEL ============ */}
                {activeTab === 'registre' && (
                    <>
                        {/* SEARCH */}
                        <div className="relative max-w-3xl">
                            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} size={20} />
                            <input
                                type="text"
                                placeholder="Rechercher par nom, matricule ou formation..."
                                className={`w-full pl-14 pr-6 py-5 rounded-2xl font-bold outline-none transition-all focus:ring-4 ${isDark ? 'bg-slate-800 border border-slate-700 text-white focus:ring-blue-500/20' : 'bg-white border-none shadow-sm focus:ring-blue-500/10'
                                    }`}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {/* TABLE */}
                        <div className="space-y-3">
                            {/* Header */}
                            <div className={`px-6 py-3 flex items-center text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                <div className="w-10" />
                                <div className="flex-1 grid grid-cols-6 gap-4">
                                    <div className="flex items-center gap-1">Date <ArrowUpDown size={10} /></div>
                                    <div>Agent</div>
                                    <div>Formation</div>
                                    <div>Type</div>
                                    <div className="text-center">Scores</div>
                                    <div className="text-center">Résultat</div>
                                </div>
                                <div className="w-20 text-right">Actions</div>
                            </div>

                            {/* Rows */}
                            {filteredEntries.map((row) => (
                                <div key={row.id} className={`px-6 py-5 rounded-3xl flex items-center group transition-all ${isDark ? 'bg-slate-800 border border-slate-700 hover:border-blue-500/50' : 'bg-white border border-transparent shadow-sm hover:border-blue-200'
                                    }`}>
                                    <div className="w-10">
                                        <input type="checkbox" className="w-4 h-4 rounded" aria-label="Select entry" />
                                    </div>
                                    <div className="flex-1 grid grid-cols-6 gap-4 items-center">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-sm font-bold font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{row.date}</span>
                                            {row.sessionId && (
                                                <span className="px-1.5 py-0.5 bg-purple-100 text-purple-600 text-[8px] font-black rounded">GROUPE</span>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-black text-sm">{row.name}</p>
                                            <p className={`text-[10px] font-bold uppercase tracking-tight ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>{row.matricule} • {row.site}</p>
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-blue-500">{row.training}</p>
                                            {row.trainerName && <p className={`text-[9px] ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>par {row.trainerName}</p>}
                                        </div>
                                        <div className={`text-xs font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{row.type}</div>
                                        <div className="flex justify-center gap-2">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${row.scoreTh < 80 ? 'bg-red-100 text-red-600' : isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>{row.scoreTh}%</span>
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${row.scorePr < 80 ? 'bg-red-100 text-red-600' : isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>{row.scorePr}%</span>
                                        </div>
                                        <div className="flex justify-center">
                                            <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${row.result === 'COMP' ? 'bg-emerald-100 text-emerald-600 border border-emerald-200' : 'bg-red-100 text-red-600 border border-red-200'
                                                }`}>
                                                {row.result === 'COMP' ? <CheckCircle2 size={12} /> : <XCircle size={12} />} {row.result}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="w-20 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => { setFormData(row); setIsEditing(true); setIsModalOpen(true); }} className={`p-2 rounded-xl transition-all ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`} title="Edit">
                                            <Edit2 size={16} className="text-blue-500" />
                                        </button>
                                        <button onClick={() => { setEntries(entries.filter(e => e.id !== row.id)); showToast('info', 'Entrée supprimée'); }} className={`p-2 rounded-xl transition-all ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`} title="Delete">
                                            <Trash2 size={16} className="text-red-500" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* ============ TAB: PERMIS & CERTIFICATION ============ */}
                {activeTab === 'certifications' && (
                    <>
                        {/* FILTERS ROW */}
                        <div className="flex items-center gap-4">
                            {/* Search */}
                            <div className="relative flex-1 max-w-2xl">
                                <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} size={20} />
                                <input
                                    type="text"
                                    placeholder="Rechercher agent, matricule, département..."
                                    className={`w-full pl-14 pr-6 py-5 rounded-2xl font-bold outline-none transition-all focus:ring-4 ${isDark ? 'bg-slate-800 border border-slate-700 text-white focus:ring-emerald-500/20' : 'bg-white border-none shadow-sm focus:ring-emerald-500/10'
                                        }`}
                                    value={certSearch}
                                    onChange={(e) => setCertSearch(e.target.value)}
                                />
                            </div>

                            {/* Category Filters */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setCertFilter('all')}
                                    className={`px-4 py-3 rounded-xl font-bold text-xs uppercase transition-all ${certFilter === 'all' ? 'bg-emerald-600 text-white shadow-lg' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <GraduationCap size={14} className="inline mr-1" />
                                    Tous
                                </button>
                                <button
                                    onClick={() => setCertFilter('hse')}
                                    className={`px-4 py-3 rounded-xl font-bold text-xs uppercase transition-all ${certFilter === 'hse' ? 'bg-red-600 text-white shadow-lg' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <Shield size={14} className="inline mr-1" />
                                    HSE
                                </button>
                                <button
                                    onClick={() => setCertFilter('vme')}
                                    className={`px-4 py-3 rounded-xl font-bold text-xs uppercase transition-all ${certFilter === 'vme' ? 'bg-yellow-600 text-white shadow-lg' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <HardHat size={14} className="inline mr-1" />
                                    VME
                                </button>
                                <button
                                    onClick={() => setCertFilter('high_risk')}
                                    className={`px-4 py-3 rounded-xl font-bold text-xs uppercase transition-all ${certFilter === 'high_risk' ? 'bg-orange-600 text-white shadow-lg' : isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                >
                                    <Flame size={14} className="inline mr-1" />
                                    Haut Risque
                                </button>
                            </div>
                        </div>

                        {/* AGENTS GRID */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filteredCertifiedAgents.map((agent) => {
                                const validTrainings = agent.trainings.filter(t => t.isValid);

                                // Categorize trainings by type keywords
                                const getCourseCategory = (courseType: string) => {
                                    const type = courseType.toUpperCase();
                                    if (type.includes('HSE') || type.includes('INDUCTION') || type.includes('SAFETY')) return 'HSE';
                                    if (type.includes('VME') || type.includes('EQUIPMENT') || type.includes('VEHICLE')) return 'VME';
                                    if (type.includes('HEIGHT') || type.includes('CONFINED') || type.includes('HOT') || type.includes('RIGGING')) return 'HIGH_RISK';
                                    return 'OTHER';
                                };

                                const hseCount = validTrainings.filter(t => getCourseCategory(t.courseType) === 'HSE').length;
                                const vmeCount = validTrainings.filter(t => getCourseCategory(t.courseType) === 'VME').length;
                                const highRiskCount = validTrainings.filter(t => getCourseCategory(t.courseType) === 'HIGH_RISK').length;

                                return (
                                    <div
                                        key={agent.id}
                                        className={`rounded-2xl p-6 border transition-all hover:shadow-2xl ${isDark ? 'bg-slate-800 border-slate-700 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-300'
                                            }`}
                                    >
                                        {/* Agent Header */}
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-emerald-500/20' : 'bg-emerald-100'}`}>
                                                    <IdCard className="text-emerald-600" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="font-black text-sm">{agent.name}</h3>
                                                    <p className={`text-[10px] font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                                        {agent.employeeId} • {agent.department}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Award size={16} className="text-yellow-500" />
                                                <span className="font-black text-lg text-yellow-500">{validTrainings.length}</span>
                                            </div>
                                        </div>

                                        {/* Training Categories */}
                                        <div className="grid grid-cols-3 gap-2 mb-4">
                                            <div className={`p-2 rounded-lg text-center ${isDark ? 'bg-red-500/20' : 'bg-red-50'}`}>
                                                <Shield size={14} className="text-red-500 mx-auto mb-1" />
                                                <p className="text-[9px] font-black text-red-600 uppercase">HSE</p>
                                                <p className="text-sm font-black text-red-600">{hseCount}</p>
                                            </div>
                                            <div className={`p-2 rounded-lg text-center ${isDark ? 'bg-yellow-500/20' : 'bg-yellow-50'}`}>
                                                <HardHat size={14} className="text-yellow-600 mx-auto mb-1" />
                                                <p className="text-[9px] font-black text-yellow-700 uppercase">VME</p>
                                                <p className="text-sm font-black text-yellow-700">{vmeCount}</p>
                                            </div>
                                            <div className={`p-2 rounded-lg text-center ${isDark ? 'bg-orange-500/20' : 'bg-orange-50'}`}>
                                                <Flame size={14} className="text-orange-600 mx-auto mb-1" />
                                                <p className="text-[9px] font-black text-orange-700 uppercase">Risque</p>
                                                <p className="text-sm font-black text-orange-700">{highRiskCount}</p>
                                            </div>
                                        </div>

                                        {/* Certifications List (Top 4) */}
                                        <div className="space-y-1.5 mb-4">
                                            {validTrainings.slice(0, 4).map((training, idx) => {
                                                const category = getCourseCategory(training.courseType);
                                                return (
                                                    <div
                                                        key={`${agent.id}-${idx}`}
                                                        className={`flex items-center gap-2 px-2 py-1.5 rounded-lg ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'
                                                            }`}
                                                    >
                                                        <CheckCircle2 size={12} className="text-emerald-500 flex-shrink-0" />
                                                        <span className="text-[10px] font-bold flex-1 truncate">{training.courseName}</span>
                                                        <span
                                                            className={`text-[8px] font-black px-1.5 py-0.5 rounded ${category === 'HSE' ? 'bg-red-100 text-red-600' :
                                                                category === 'VME' ? 'bg-yellow-100 text-yellow-700' :
                                                                    category === 'HIGH_RISK' ? 'bg-orange-100 text-orange-600' :
                                                                        'bg-gray-100 text-gray-600'
                                                                }`}
                                                        >
                                                            {category}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                            {validTrainings.length > 4 && (
                                                <p className={`text-[9px] font-bold text-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                                    +{validTrainings.length - 4} autres certifications
                                                </p>
                                            )}
                                        </div>

                                        {/* Action Button */}
                                        <button
                                            onClick={() => {
                                                // Navigate to permit creation with agent pre-filled
                                                showToast('info', `Création de permis pour ${agent.name}`);
                                                // TODO: Implement navigation to /permits with pre-filled agent data
                                            }}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs uppercase shadow-lg transition-all active:scale-95"
                                        >
                                            <FileCheck size={16} />
                                            Créer Permis
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Empty State */}
                        {filteredCertifiedAgents.length === 0 && (
                            <div className={`text-center py-16 rounded-2xl ${isDark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                <Award size={48} className={`mx-auto mb-4 ${isDark ? 'text-slate-700' : 'text-slate-300'}`} />
                                <h3 className={`font-black text-lg mb-2 ${isDark ? 'text-slate-600' : 'text-slate-400'}`}>Aucun agent trouvé</h3>
                                <p className={`text-sm ${isDark ? 'text-slate-700' : 'text-slate-500'}`}>
                                    Essayez de modifier vos filtres ou votre recherche
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ENTRY FORM MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                        {/* Header */}
                        <div className={`px-8 py-6 flex justify-between items-center border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div>
                                <h3 className="font-black text-xl">{isEditing ? 'Modifier' : 'Nouveau Pointage'}</h3>
                                <p className="text-[10px] font-black text-blue-500 uppercase mt-1">Saisie Formation</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className={`p-2 rounded-xl ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Progress */}
                        <div className={`h-1 ${isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${formProgress}%` }} />
                        </div>

                        {/* Form */}
                        <div className="p-8 space-y-5 max-h-[60vh] overflow-y-auto">
                            {/* Date & Site */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Date *</label>
                                    <input type="date" className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Site</label>
                                    <input type="text" placeholder="Auto ou manuel" className={`w-full px-4 py-3 rounded-xl font-bold border ${lookupResult.found ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={formData.site} onChange={e => setFormData({ ...formData, site: e.target.value })} readOnly={lookupResult.found} />
                                </div>
                            </div>

                            {/* Matricule with Smart Lookup */}
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase flex items-center gap-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                    Matricule *
                                    {lookupResult.found && <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 size={10} /> Trouvé</span>}
                                </label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            placeholder="Entrez le matricule..."
                                            className={`w-full px-4 py-3 rounded-xl font-bold font-mono border transition-all ${lookupResult.found ? 'bg-emerald-50 border-emerald-300 text-emerald-700' :
                                                lookupResult.error ? 'bg-amber-50 border-amber-300' :
                                                    isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'
                                                }`}
                                            value={formData.matricule}
                                            onChange={e => handleMatriculeChange(e.target.value)}
                                        />
                                        {lookupResult.found && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded">AUTO</span>}
                                    </div>
                                    {lookupResult.error && !showQuickProfile && (
                                        <button onClick={() => { setQuickProfileData({ ...quickProfileData, matricule: formData.matricule || '' }); setShowQuickProfile(true); }} className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-500 transition-all">
                                            <UserPlus size={16} /> Créer Profil
                                        </button>
                                    )}
                                </div>
                                {lookupResult.found && lookupResult.agent && (
                                    <p className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                                        <CheckCircle2 size={10} /> {lookupResult.agent.function} • {lookupResult.agent.department}
                                    </p>
                                )}
                            </div>

                            {/* Quick Profile Creation */}
                            {showQuickProfile && (
                                <div className={`p-4 rounded-2xl border-2 border-dashed ${isDark ? 'border-blue-500/50 bg-blue-500/10' : 'border-blue-300 bg-blue-50'}`}>
                                    <p className="text-xs font-black text-blue-600 mb-3 flex items-center gap-2"><UserPlus size={14} /> Création Rapide</p>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input placeholder="Prénom" className={`px-3 py-2 rounded-lg text-sm font-bold ${isDark ? 'bg-slate-700' : 'bg-white'}`} value={quickProfileData.firstName} onChange={e => setQuickProfileData({ ...quickProfileData, firstName: e.target.value })} />
                                        <input placeholder="Nom" className={`px-3 py-2 rounded-lg text-sm font-bold ${isDark ? 'bg-slate-700' : 'bg-white'}`} value={quickProfileData.lastName} onChange={e => setQuickProfileData({ ...quickProfileData, lastName: e.target.value })} />
                                    </div>
                                    <div className="flex gap-2 mt-3">
                                        <button onClick={() => setShowQuickProfile(false)} className={`flex-1 py-2 rounded-lg text-xs font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>Annuler</button>
                                        <button onClick={handleCreateQuickProfile} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-500">Créer & Utiliser</button>
                                    </div>
                                </div>
                            )}

                            {/* Name */}
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Nom Complet *</label>
                                <input type="text" placeholder="Nom de l'agent" className={`w-full px-4 py-3 rounded-xl font-bold border ${lookupResult.found ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} readOnly={lookupResult.found} />
                            </div>

                            {/* Training */}
                            <div className="space-y-2">
                                <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Formation *</label>
                                <input type="text" placeholder="Ex: Travail en Hauteur" className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={formData.training} onChange={e => setFormData({ ...formData, training: e.target.value })} />
                            </div>

                            {/* Scores */}
                            <div className={`p-5 rounded-2xl ${isDark ? 'bg-slate-700/50' : 'bg-blue-50'}`}>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2 text-center">
                                        <label className="text-[10px] font-black text-blue-600 uppercase">Théorie (%)</label>
                                        <input type="number" min="0" max="100" className={`w-full px-4 py-3 rounded-xl font-black text-xl text-center border ${Number(formData.scoreTh) < 80 ? 'border-red-300 text-red-600' : 'border-blue-200 text-blue-600'} ${isDark ? 'bg-slate-800' : 'bg-white'}`} value={formData.scoreTh} onChange={e => setFormData({ ...formData, scoreTh: Math.min(100, parseInt(e.target.value) || 0) })} />
                                    </div>
                                    <div className="space-y-2 text-center">
                                        <label className="text-[10px] font-black text-blue-600 uppercase">Pratique (%)</label>
                                        <input type="number" min="0" max="100" className={`w-full px-4 py-3 rounded-xl font-black text-xl text-center border ${Number(formData.scorePr) < 80 ? 'border-red-300 text-red-600' : 'border-blue-200 text-blue-600'} ${isDark ? 'bg-slate-800' : 'bg-white'}`} value={formData.scorePr} onChange={e => setFormData({ ...formData, scorePr: Math.min(100, parseInt(e.target.value) || 0) })} />
                                    </div>
                                </div>
                                <div className={`mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-black text-xs uppercase ${calculatedResult === 'COMP' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white animate-pulse'}`}>
                                    {calculatedResult === 'COMP' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                                    {calculatedResult === 'COMP' ? 'Compétent' : 'Non Compétent'}
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className={`px-8 py-5 flex justify-end gap-3 border-t ${isDark ? 'border-slate-700 bg-slate-800/50' : 'border-slate-100 bg-slate-50'}`}>
                            <button onClick={() => setIsModalOpen(false)} className={`px-6 py-3 font-bold text-xs uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Annuler</button>
                            <button onClick={handleSave} disabled={formProgress < 100} className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase shadow-lg hover:bg-blue-500 disabled:opacity-50 transition-all">
                                <Save size={16} /> {isEditing ? 'Mettre à jour' : 'Enregistrer'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* IMPORT MODAL */}
            {isImportModalOpen && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                        {/* Header */}
                        <div className={`px-8 py-6 flex justify-between items-center border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center">
                                    <FileSpreadsheet className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="font-black text-xl">Import Flexible</h3>
                                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                        {importStep === 'upload' && 'Étape 1: Charger fichier'}
                                        {importStep === 'mapping' && 'Étape 2: Mapper colonnes'}
                                        {importStep === 'review' && 'Étape 3: Salle d\'attente'}
                                        {importStep === 'complete' && 'Import terminé'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setIsImportModalOpen(false)} className={`p-2 rounded-xl ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Steps Progress */}
                        <div className={`px-8 py-4 flex items-center gap-2 ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'}`}>
                            {['upload', 'mapping', 'review', 'complete'].map((step, idx) => (
                                <React.Fragment key={step}>
                                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${importStep === step ? 'bg-blue-500 text-white' : idx < ['upload', 'mapping', 'review', 'complete'].indexOf(importStep) ? 'bg-emerald-500 text-white' : isDark ? 'bg-slate-600 text-slate-400' : 'bg-slate-200 text-slate-500'}`}>
                                        {idx < ['upload', 'mapping', 'review', 'complete'].indexOf(importStep) ? <CheckCircle2 size={12} /> : <span>{idx + 1}</span>}
                                        <span className="hidden sm:inline">{step === 'upload' ? 'Fichier' : step === 'mapping' ? 'Mapping' : step === 'review' ? 'Révision' : 'Terminé'}</span>
                                    </div>
                                    {idx < 3 && <ArrowRight size={16} className={isDark ? 'text-slate-600' : 'text-slate-300'} />}
                                </React.Fragment>
                            ))}
                        </div>

                        {/* Content */}
                        <div className="p-8 max-h-[60vh] overflow-y-auto">
                            {/* Step 1: Upload */}
                            {importStep === 'upload' && (
                                <div onClick={() => fileInputRef.current?.click()} className={`border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all hover:border-blue-500 ${isDark ? 'border-slate-600 hover:bg-slate-700/50' : 'border-slate-300 hover:bg-blue-50'}`}>
                                    <Upload size={48} className={`mx-auto mb-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                                    <p className="font-black text-lg mb-2">Glisser-déposer ou cliquer</p>
                                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Formats acceptés: CSV, Excel (.xlsx, .xls)</p>
                                </div>
                            )}

                            {/* Step 2: Column Mapping */}
                            {importStep === 'mapping' && (
                                <div className="space-y-6">
                                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Reliez les colonnes de votre fichier aux champs SafeEquip:</p>
                                    <div className="space-y-3">
                                        {columnMappings.map((mapping, idx) => (
                                            <div key={idx} className={`flex items-center gap-4 p-4 rounded-2xl ${isDark ? 'bg-slate-700' : 'bg-slate-50'}`}>
                                                <div className={`flex-1 px-4 py-2 rounded-xl font-bold ${isDark ? 'bg-slate-600' : 'bg-white border'}`}>{mapping.sourceColumn}</div>
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-8 h-0.5 ${mapping.targetField ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                    <ArrowRight size={16} className={mapping.targetField ? 'text-emerald-500' : isDark ? 'text-slate-500' : 'text-slate-300'} />
                                                    <div className={`w-8 h-0.5 ${mapping.targetField ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                                </div>
                                                <select value={mapping.targetField} onChange={e => setColumnMappings(prev => prev.map((m, i) => i === idx ? { ...m, targetField: e.target.value } : m))} className={`flex-1 px-4 py-2 rounded-xl font-bold ${isDark ? 'bg-slate-600' : 'bg-white border'}`}>
                                                    <option value="">-- Non mappé --</option>
                                                    {TARGET_FIELDS.map(f => <option key={f.id} value={f.id}>{f.label}{f.required ? ' *' : ''}</option>)}
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end gap-3 pt-4">
                                        <button onClick={() => setImportStep('upload')} className={`px-6 py-3 rounded-xl font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>Retour</button>
                                        <button onClick={processImportData} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500">Continuer</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Review (Salle d'Attente) */}
                            {importStep === 'review' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <p className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                                            <span className="text-emerald-500">{stagingData.filter(r => r.status === 'valid').length} valides</span> •
                                            <span className="text-amber-500 ml-2">{stagingData.filter(r => r.status === 'warning').length} avertissements</span> •
                                            <span className="text-red-500 ml-2">{stagingData.filter(r => r.status === 'error').length} erreurs</span>
                                        </p>
                                    </div>
                                    <div className={`rounded-2xl overflow-hidden border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                                        <table className="w-full text-sm">
                                            <thead className={isDark ? 'bg-slate-700' : 'bg-slate-50'}>
                                                <tr>
                                                    <th className="px-4 py-3 text-left">Status</th>
                                                    <th className="px-4 py-3 text-left">Matricule</th>
                                                    <th className="px-4 py-3 text-left">Nom</th>
                                                    <th className="px-4 py-3 text-left">Formation</th>
                                                    <th className="px-4 py-3 text-left">Erreurs</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                                {stagingData.map(row => (
                                                    <tr key={row.id} className={row.status === 'error' ? 'bg-red-50 dark:bg-red-900/20' : row.status === 'warning' ? 'bg-amber-50 dark:bg-amber-900/20' : ''}>
                                                        <td className="px-4 py-3">
                                                            {row.status === 'valid' && <CheckCircle2 size={16} className="text-emerald-500" />}
                                                            {row.status === 'warning' && <AlertTriangle size={16} className="text-amber-500" />}
                                                            {row.status === 'error' && <XCircle size={16} className="text-red-500" />}
                                                        </td>
                                                        <td className="px-4 py-3"><input value={row.data.matricule || ''} onChange={e => updateStagingRow(row.id, 'matricule', e.target.value)} className={`w-full px-2 py-1 rounded font-mono ${isDark ? 'bg-slate-700' : 'bg-white border'}`} /></td>
                                                        <td className="px-4 py-3"><input value={row.data.name || ''} onChange={e => updateStagingRow(row.id, 'name', e.target.value)} className={`w-full px-2 py-1 rounded ${isDark ? 'bg-slate-700' : 'bg-white border'}`} /></td>
                                                        <td className="px-4 py-3"><input value={row.data.training || ''} onChange={e => updateStagingRow(row.id, 'training', e.target.value)} className={`w-full px-2 py-1 rounded ${isDark ? 'bg-slate-700' : 'bg-white border'}`} /></td>
                                                        <td className="px-4 py-3 text-xs text-red-500">{row.errors.join(', ')}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="flex justify-end gap-3 pt-4">
                                        <button onClick={() => setImportStep('mapping')} className={`px-6 py-3 rounded-xl font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>Retour</button>
                                        <button onClick={pushToDatabase} disabled={stagingData.filter(r => r.status === 'valid').length === 0} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-500 disabled:opacity-50">
                                            <Zap size={16} /> Push vers Base ({stagingData.filter(r => r.status === 'valid').length})
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Complete */}
                            {importStep === 'complete' && (
                                <div className="text-center py-12">
                                    <div className="w-20 h-20 mx-auto mb-6 bg-emerald-500 rounded-full flex items-center justify-center">
                                        <CheckCircle2 size={40} className="text-white" />
                                    </div>
                                    <h3 className="text-2xl font-black mb-2">Import Réussi!</h3>
                                    <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Les données ont été ajoutées au registre.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* GROUP SESSION MODAL */}
            {isGroupModalOpen && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                        <div className={`px-8 py-6 flex justify-between items-center border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center">
                                    <Users className="text-white" size={24} />
                                </div>
                                <div>
                                    <h3 className="font-black text-xl">Nouvelle Session de Groupe</h3>
                                    <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Même formateur, même cours, même créneau = 1 Session_ID</p>
                                </div>
                            </div>
                            <button onClick={() => setIsGroupModalOpen(false)} className={`p-2 rounded-xl ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                            {/* Session Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Date *</label>
                                    <input type="date" className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={groupSessionData.date} onChange={e => setGroupSessionData({ ...groupSessionData, date: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Créneau *</label>
                                    <select className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={groupSessionData.timeSlot} onChange={e => setGroupSessionData({ ...groupSessionData, timeSlot: e.target.value })}>
                                        {TIME_SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Formateur *</label>
                                    <select className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={groupSessionData.trainerId} onChange={e => { const t = TRAINERS_DB.find(tr => tr.id === e.target.value); setGroupSessionData({ ...groupSessionData, trainerId: e.target.value, trainerName: t?.name || '' }); }}>
                                        <option value="">Sélectionner...</option>
                                        {TRAINERS_DB.map(tr => <option key={tr.id} value={tr.id}>{tr.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Formation *</label>
                                    <select className={`w-full px-4 py-3 rounded-xl font-bold border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-100'}`} value={groupSessionData.courseId} onChange={e => { const c = TRAINING_COURSES.find(co => co.id === e.target.value); setGroupSessionData({ ...groupSessionData, courseId: e.target.value, courseTitle: c?.title || '', durationHours: c?.duration || 4 }); }}>
                                        <option value="">Sélectionner...</option>
                                        {TRAINING_COURSES.map(c => <option key={c.id} value={c.id}>{c.title} ({c.duration}h)</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Add Agents */}
                            <div className={`p-4 rounded-2xl ${isDark ? 'bg-slate-700/50' : 'bg-purple-50'}`}>
                                <label className={`text-[10px] font-black uppercase ${isDark ? 'text-slate-400' : 'text-purple-600'}`}>Ajouter Agents par Matricule</label>
                                <div className="flex gap-2 mt-2">
                                    <input type="text" placeholder="Matricule..." className={`flex-1 px-4 py-3 rounded-xl font-mono border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-white border-slate-200'}`} value={groupMatriculeInput} onChange={e => setGroupMatriculeInput(e.target.value.toUpperCase())} onKeyDown={e => { if (e.key === 'Enter') { const agent = instantLookup(groupMatriculeInput); if (agent && !groupAgents.find(a => a.matricule === agent.matricule)) { setGroupAgents([...groupAgents, { matricule: agent.matricule, name: agent.fullName, site: agent.companyName }]); setGroupMatriculeInput(''); showToast('success', `${agent.fullName} ajouté`); } else if (!agent) { showToast('warning', 'Agent non trouvé'); } } }} />
                                    <button onClick={() => { const agent = instantLookup(groupMatriculeInput); if (agent && !groupAgents.find(a => a.matricule === agent.matricule)) { setGroupAgents([...groupAgents, { matricule: agent.matricule, name: agent.fullName, site: agent.companyName }]); setGroupMatriculeInput(''); showToast('success', `${agent.fullName} ajouté`); } else if (!agent) { showToast('warning', 'Agent non trouvé'); } }} className="px-4 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-500">
                                        <Plus size={18} />
                                    </button>
                                </div>

                                {/* Agent List */}
                                {groupAgents.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                        <p className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-purple-700'}`}>{groupAgents.length} agents sélectionnés:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {groupAgents.map(agent => (
                                                <span key={agent.matricule} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${isDark ? 'bg-slate-600 text-white' : 'bg-white text-purple-700 border border-purple-200'}`}>
                                                    {agent.name}
                                                    <button onClick={() => setGroupAgents(groupAgents.filter(a => a.matricule !== agent.matricule))} className="text-red-400 hover:text-red-600"><X size={12} /></button>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Summary */}
                            {groupAgents.length > 0 && groupSessionData.trainerId && groupSessionData.courseId && (
                                <div className={`p-4 rounded-2xl border-2 border-dashed ${isDark ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-emerald-300 bg-emerald-50'}`}>
                                    <p className="text-xs font-black text-emerald-600 mb-2">📊 Calcul des Heures</p>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div><span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Charge Formateur:</span> <strong className="text-emerald-600">{groupSessionData.durationHours}h</strong></div>
                                        <div><span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Heures Agent (matrice):</span> <strong>{groupAgents.length} × {groupSessionData.durationHours}h = {groupAgents.length * groupSessionData.durationHours}h</strong></div>
                                    </div>
                                    <p className={`text-[10px] mt-2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                                        Session_ID: {generateSessionId(groupSessionData.trainerId, groupSessionData.courseId, groupSessionData.date, groupSessionData.timeSlot)}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className={`px-6 py-4 flex gap-3 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <button onClick={() => { setIsGroupModalOpen(false); setGroupAgents([]); }} className={`flex-1 py-3 rounded-xl font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>Annuler</button>
                            <button onClick={() => {
                                if (!groupSessionData.trainerId || !groupSessionData.courseId || groupAgents.length === 0) {
                                    showToast('error', 'Veuillez remplir tous les champs');
                                    return;
                                }
                                const sessionId = generateSessionId(groupSessionData.trainerId, groupSessionData.courseId, groupSessionData.date, groupSessionData.timeSlot);
                                const newEntries: AttendanceEntry[] = groupAgents.map((agent, idx) => ({
                                    id: Date.now().toString() + idx,
                                    sessionId,
                                    date: groupSessionData.date,
                                    name: agent.name,
                                    matricule: agent.matricule,
                                    site: agent.site,
                                    training: groupSessionData.courseTitle,
                                    trainerId: groupSessionData.trainerId,
                                    trainerName: groupSessionData.trainerName,
                                    timeSlot: groupSessionData.timeSlot,
                                    durationHours: groupSessionData.durationHours,
                                    type: groupSessionData.type,
                                    equipment: '-',
                                    scoreTh: 0,
                                    scorePr: 0,
                                    result: 'NYC' as const
                                }));
                                setEntries([...newEntries, ...entries]);
                                showToast('success', `Session groupée créée avec ${groupAgents.length} agents`);
                                setIsGroupModalOpen(false);
                                setGroupAgents([]);
                            }} disabled={!groupSessionData.trainerId || !groupSessionData.courseId || groupAgents.length === 0} className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-500 disabled:opacity-50 flex items-center justify-center gap-2">
                                <Zap size={16} /> Créer Session ({groupAgents.length} agents)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EXPORT MODAL */}
            {isExportModalOpen && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className={`rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                        <div className={`px-8 py-6 flex justify-between items-center border-b ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div>
                                <h3 className="font-black text-xl">Export CSV</h3>
                                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Sélectionnez les colonnes</p>
                            </div>
                            <button onClick={() => setIsExportModalOpen(false)} className={`p-2 rounded-xl ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'}`}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 grid grid-cols-2 gap-3">
                            {exportColumns.map(col => (
                                <label key={col.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${col.selected ? 'bg-blue-500 text-white' : isDark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                                    <input type="checkbox" className="hidden" checked={col.selected} onChange={() => setExportColumns(exportColumns.map(c => c.id === col.id ? { ...c, selected: !c.selected } : c))} />
                                    <div className={`w-5 h-5 rounded flex items-center justify-center ${col.selected ? 'bg-white/20' : isDark ? 'bg-slate-600' : 'bg-white border'}`}>
                                        {col.selected && <Check size={12} />}
                                    </div>
                                    <span className="text-sm font-bold">{col.label}</span>
                                </label>
                            ))}
                        </div>
                        <div className={`px-6 py-4 flex gap-3 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <button onClick={() => setIsExportModalOpen(false)} className={`flex-1 py-3 rounded-xl font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>Annuler</button>
                            <button onClick={executeExport} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-500">Exporter</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
