'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Building2,
    MapPin,
    Users,
    ShieldAlert,
    CheckCircle,
    ArrowRight,
    ArrowLeft,
    Upload,
    Plus,
    Trash2,
    Shield,
    Loader2
} from 'lucide-react';

// Step configuration
const STEPS = [
    { id: 1, title: 'Entreprise', icon: Building2 },
    { id: 2, title: 'Organisation', icon: MapPin },
    { id: 3, title: 'Utilisateurs', icon: Users },
    { id: 4, title: 'HSE', icon: ShieldAlert },
    { id: 5, title: 'Confirmation', icon: CheckCircle },
];

// Types
type Department = { id: string; name: string };
type Zone = { id: string; name: string; type: string; riskLevel: string };
type User = { id: string; name: string; email: string; role: string; department: string };

// Default values
const DEFAULT_DEPARTMENTS = [
    { id: '1', name: 'Production' },
    { id: '2', name: 'Maintenance' },
    { id: '3', name: 'HSE' },
    { id: '4', name: 'RH & Formation' },
    { id: '5', name: 'Administration' },
];

const DEFAULT_ZONES = [
    { id: '1', name: 'Zone d\'extraction', type: 'Extraction', riskLevel: 'HIGH' },
    { id: '2', name: 'Usine de traitement', type: 'Processing', riskLevel: 'MEDIUM' },
    { id: '3', name: 'Ateliers mécaniques', type: 'Support', riskLevel: 'MEDIUM' },
    { id: '4', name: 'Bâtiments admin', type: 'Bureau', riskLevel: 'LOW' },
];

const INCIDENT_CATEGORIES = [
    { id: 'accident', label: 'Accident de travail', checked: true },
    { id: 'environment', label: 'Incident environnemental', checked: true },
    { id: 'nearmiss', label: 'Near Miss (Presque accident)', checked: true },
    { id: 'damage', label: 'Dommage matériel', checked: true },
    { id: 'vehicle', label: 'Incident véhicule', checked: true },
];

const SECTORS = [
    'Exploitation Minière',
    'Cimenterie',
    'Pétrole & Gaz',
    'Énergie',
    'Construction',
    'Sidérurgie',
    'Autre',
];

const PROVINCES_RDC = [
    'Kinshasa', 'Haut-Katanga', 'Lualaba', 'Kongo Central', 'Kasaï Oriental',
    'Kasaï Central', 'Kwilu', 'Kwango', 'Nord-Kivu', 'Sud-Kivu', 'Ituri',
];

export default function SetupWizardPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Step 1: Company Info
    const [companyInfo, setCompanyInfo] = useState({
        legalName: '',
        rccm: '',
        nif: '',
        sector: 'Exploitation Minière',
        address: '',
        city: '',
        province: 'Haut-Katanga',
        logoUrl: '',
    });

    // Step 2: Organization
    const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
    const [zones, setZones] = useState<Zone[]>(DEFAULT_ZONES);
    const [newDept, setNewDept] = useState('');
    const [newZone, setNewZone] = useState({ name: '', type: 'Extraction', riskLevel: 'MEDIUM' });

    // Step 3: Users (keeping simple for now - just show license counts)
    const [users, setUsers] = useState<User[]>([
        { id: '1', name: '', email: '', role: 'ADMIN', department: 'Administration' }
    ]);

    // Step 4: HSE Config
    const [incidentCategories, setIncidentCategories] = useState(INCIDENT_CATEGORIES);
    const [hseObjectives, setHseObjectives] = useState({
        trir: '0.5',
        daysWithoutIncident: '365',
        trainingCompletion: '95',
    });

    // Navigation
    const goNext = () => {
        if (currentStep < 5) setCurrentStep(currentStep + 1);
    };

    const goBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    // Check if step 1 is valid
    const isStep1Valid = companyInfo.legalName && companyInfo.address && companyInfo.city;

    // Add department
    const addDepartment = () => {
        if (newDept.trim()) {
            setDepartments([...departments, { id: Date.now().toString(), name: newDept }]);
            setNewDept('');
        }
    };

    // Remove department
    const removeDepartment = (id: string) => {
        setDepartments(departments.filter(d => d.id !== id));
    };

    // Add zone
    const addZone = () => {
        if (newZone.name.trim()) {
            setZones([...zones, { id: Date.now().toString(), ...newZone }]);
            setNewZone({ name: '', type: 'Extraction', riskLevel: 'MEDIUM' });
        }
    };

    // Remove zone
    const removeZone = (id: string) => {
        setZones(zones.filter(z => z.id !== id));
    };

    // Final submit
    const handleComplete = async () => {
        setIsSubmitting(true);

        // TODO: Call server action to save all setup data
        // await saveCompanySetup({ companyInfo, departments, zones, hseObjectives, incidentCategories });

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Redirect to dashboard
        router.push('/dashboard');
    };

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'HIGH': return 'bg-red-100 text-red-600 border-red-200';
            case 'MEDIUM': return 'bg-orange-100 text-orange-600 border-orange-200';
            case 'LOW': return 'bg-green-100 text-green-600 border-green-200';
            default: return 'bg-slate-100 text-slate-600 border-slate-200';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
            {/* Header */}
            <header className="bg-white border-b border-slate-100 py-4 px-8">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl">
                            <Shield className="text-white" size={24} />
                        </div>
                        <span className="text-xl font-black text-slate-800">SafeEquip</span>
                    </div>
                    <div className="text-sm text-slate-500">
                        Configuration Initiale
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-8 py-12">
                {/* Title */}
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-slate-800 mb-2">
                        Configurez Votre Espace SafeEquip
                    </h1>
                    <p className="text-slate-500">
                        Quelques étapes pour préparer votre environnement de travail
                    </p>
                </div>

                {/* Stepper */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8">
                    <div className="flex items-center justify-between relative">
                        {/* Progress Line */}
                        <div className="absolute left-0 right-0 top-5 h-1 bg-slate-200 mx-8">
                            <div
                                className="h-full bg-blue-600 transition-all duration-500"
                                style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
                            />
                        </div>

                        {STEPS.map((step) => {
                            const Icon = step.icon;
                            const isCompleted = step.id < currentStep;
                            const isCurrent = step.id === currentStep;

                            return (
                                <div key={step.id} className="relative z-10 flex flex-col items-center">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isCompleted ? 'bg-blue-600 text-white' :
                                        isCurrent ? 'bg-blue-100 text-blue-600 ring-4 ring-blue-200' :
                                            'bg-slate-100 text-slate-400'
                                        }`}>
                                        {isCompleted ? <CheckCircle size={20} /> : <Icon size={18} />}
                                    </div>
                                    <span className={`text-[10px] font-bold mt-2 ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                                        }`}>
                                        {step.title}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Step Content */}
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-6">
                    {/* STEP 1: Company Info */}
                    {currentStep === 1 && (
                        <div>
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                <Building2 size={24} className="text-blue-600" />
                                Informations de votre Entreprise
                            </h2>

                            <div className="space-y-4">
                                {/* Legal Name */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Nom Légal de l&apos;Entreprise *</label>
                                    <input
                                        type="text"
                                        value={companyInfo.legalName}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, legalName: e.target.value })}
                                        placeholder="Ex: Epsylon Mining SARL"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400"
                                    />
                                </div>

                                {/* RCCM & NIF */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">RCCM / ID National</label>
                                        <input
                                            type="text"
                                            value={companyInfo.rccm}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, rccm: e.target.value })}
                                            placeholder="CD/LBB/RCCM/24-A-XXXXX"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">NIF / Numéro Fiscal</label>
                                        <input
                                            type="text"
                                            value={companyInfo.nif}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, nif: e.target.value })}
                                            placeholder="A XXXXXXXXX"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>
                                </div>

                                {/* Sector */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Secteur d&apos;Activité *</label>
                                    <select
                                        value={companyInfo.sector}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, sector: e.target.value })}
                                        title="Sélectionnez votre secteur d'activité"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white text-slate-800"
                                    >
                                        {SECTORS.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>

                                {/* Address */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Adresse du Siège Social *</label>
                                    <input
                                        type="text"
                                        value={companyInfo.address}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, address: e.target.value })}
                                        placeholder="123 Avenue des Mines"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400"
                                    />
                                </div>

                                {/* City & Province */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Ville *</label>
                                        <input
                                            type="text"
                                            value={companyInfo.city}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, city: e.target.value })}
                                            placeholder="Lubumbashi"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Province *</label>
                                        <select
                                            value={companyInfo.province}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, province: e.target.value })}
                                            title="Sélectionnez votre province"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white text-slate-800"
                                        >
                                            {PROVINCES_RDC.map(p => <option key={p} value={p}>{p}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {/* Logo Upload */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Logo de l&apos;Entreprise</label>
                                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-400 transition cursor-pointer">
                                        <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                                        <p className="text-sm text-slate-500">Glissez votre logo ici ou cliquez pour sélectionner</p>
                                        <p className="text-xs text-slate-400 mt-1">PNG, JPG - Max 2MB</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: Organization */}
                    {currentStep === 2 && (
                        <div>
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                <MapPin size={24} className="text-blue-600" />
                                Organisation: Départements &amp; Zones
                            </h2>

                            {/* Departments */}
                            <div className="mb-8">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-slate-700">Départements</h3>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newDept}
                                            onChange={(e) => setNewDept(e.target.value)}
                                            placeholder="Nouveau département..."
                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                        <button
                                            onClick={addDepartment}
                                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                        >
                                            <Plus size={18} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {departments.map(dept => (
                                        <div key={dept.id} className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full">
                                            <span className="text-sm font-medium text-slate-700">{dept.name}</span>
                                            <button
                                                onClick={() => removeDepartment(dept.id)}
                                                className="text-slate-400 hover:text-red-500 transition"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Zones */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-bold text-slate-700">Zones de Travail</h3>
                                </div>

                                {/* Add Zone Form */}
                                <div className="grid grid-cols-4 gap-2 mb-4">
                                    <input
                                        type="text"
                                        value={newZone.name}
                                        onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
                                        placeholder="Nom de la zone..."
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <select
                                        value={newZone.type}
                                        onChange={(e) => setNewZone({ ...newZone, type: e.target.value })}
                                        title="Type de zone"
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                    >
                                        <option value="Extraction">Extraction</option>
                                        <option value="Processing">Processing</option>
                                        <option value="Support">Support</option>
                                        <option value="Bureau">Bureau</option>
                                        <option value="Logement">Logement</option>
                                    </select>
                                    <select
                                        value={newZone.riskLevel}
                                        onChange={(e) => setNewZone({ ...newZone, riskLevel: e.target.value })}
                                        title="Niveau de risque"
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                                    >
                                        <option value="HIGH">🔴 Élevé</option>
                                        <option value="MEDIUM">🟠 Moyen</option>
                                        <option value="LOW">🟢 Faible</option>
                                    </select>
                                    <button
                                        onClick={addZone}
                                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-1"
                                    >
                                        <Plus size={16} /> Ajouter
                                    </button>
                                </div>

                                {/* Zones List */}
                                <div className="space-y-2">
                                    {zones.map(zone => (
                                        <div key={zone.id} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl">
                                            <div className="flex items-center gap-4">
                                                <span className="font-medium text-slate-800">{zone.name}</span>
                                                <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded">{zone.type}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`text-xs font-bold px-2 py-1 rounded border ${getRiskColor(zone.riskLevel)}`}>
                                                    {zone.riskLevel === 'HIGH' ? 'Élevé' : zone.riskLevel === 'MEDIUM' ? 'Moyen' : 'Faible'}
                                                </span>
                                                <button
                                                    onClick={() => removeZone(zone.id)}
                                                    className="text-slate-400 hover:text-red-500 transition"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="text-xs text-slate-400 mt-4">
                                    💡 Ces zones seront utilisées pour les Permit to Work, l&apos;affectation des agents et les rapports HSE.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: Users */}
                    {currentStep === 3 && (
                        <div>
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                <Users size={24} className="text-blue-600" />
                                Création des Utilisateurs
                            </h2>

                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                                <p className="text-sm text-blue-700">
                                    ℹ️ Vous pourrez ajouter d&apos;autres utilisateurs plus tard depuis le <strong>Portail Admin → Gestion Utilisateurs</strong>.
                                </p>
                            </div>

                            <p className="text-slate-600 mb-6">
                                Pour l&apos;instant, votre compte administrateur principal a été créé avec les identifiants temporaires reçus par email.
                            </p>

                            <div className="bg-slate-50 rounded-xl p-6">
                                <h3 className="font-bold text-slate-700 mb-4">Utilisateur Principal (Vous)</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
                                        <p className="font-medium text-slate-800">Votre email de connexion</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1">Rôle</label>
                                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-bold">
                                            👑 Administrateur Principal
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: HSE Config */}
                    {currentStep === 4 && (
                        <div>
                            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                                <ShieldAlert size={24} className="text-blue-600" />
                                Paramètres HSE de Base
                            </h2>

                            {/* Incident Categories */}
                            <div className="mb-8">
                                <h3 className="font-bold text-slate-700 mb-4">Catégories d&apos;Incidents</h3>
                                <div className="space-y-2">
                                    {incidentCategories.map((cat, idx) => (
                                        <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={cat.checked}
                                                onChange={() => {
                                                    const updated = [...incidentCategories];
                                                    updated[idx].checked = !updated[idx].checked;
                                                    setIncidentCategories(updated);
                                                }}
                                                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-slate-700">{cat.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* HSE Objectives */}
                            <div>
                                <h3 className="font-bold text-slate-700 mb-4">Objectifs Annuels (Optionnel)</h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-2">TRIR Cible</label>
                                        <input
                                            type="text"
                                            value={hseObjectives.trir}
                                            onChange={(e) => setHseObjectives({ ...hseObjectives, trir: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-2">Jours Sans Accident</label>
                                        <input
                                            type="text"
                                            value={hseObjectives.daysWithoutIncident}
                                            onChange={(e) => setHseObjectives({ ...hseObjectives, daysWithoutIncident: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-2">Formations Complétées (%)</label>
                                        <input
                                            type="text"
                                            value={hseObjectives.trainingCompletion}
                                            onChange={(e) => setHseObjectives({ ...hseObjectives, trainingCompletion: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                                        />
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 mt-4">
                                    💡 Ces paramètres peuvent être modifiés à tout moment dans Portail Admin → Paramètres HSE
                                </p>
                            </div>
                        </div>
                    )}

                    {/* STEP 5: Confirmation */}
                    {currentStep === 5 && (
                        <div className="text-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle size={40} className="text-green-600" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-800 mb-2">
                                Configuration Terminée !
                            </h2>
                            <p className="text-slate-500 mb-8">
                                Votre espace SafeEquip est prêt à être utilisé.
                            </p>

                            {/* Summary */}
                            <div className="bg-slate-50 rounded-2xl p-6 text-left mb-8">
                                <h3 className="font-bold text-slate-700 mb-4">Récapitulatif</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Entreprise:</span>
                                        <span className="font-medium text-slate-800">{companyInfo.legalName || 'Non renseigné'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Secteur:</span>
                                        <span className="font-medium text-slate-800">{companyInfo.sector}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Départements:</span>
                                        <span className="font-medium text-slate-800">{departments.length} créés</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Zones:</span>
                                        <span className="font-medium text-slate-800">{zones.length} configurées</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-500">Catégories HSE:</span>
                                        <span className="font-medium text-slate-800">{incidentCategories.filter(c => c.checked).length} actives</span>
                                    </div>
                                </div>
                            </div>

                            {/* Next Steps */}
                            <div className="bg-blue-50 rounded-2xl p-6 text-left">
                                <h3 className="font-bold text-blue-700 mb-3">Prochaines Étapes Recommandées</h3>
                                <ol className="text-sm text-blue-600 space-y-2 list-decimal list-inside">
                                    <li>Importer votre catalogue de formations</li>
                                    <li>Importer la liste de vos agents (CSV)</li>
                                    <li>Créer vos premiers Permit to Work</li>
                                    <li>Explorer le Dashboard HSE</li>
                                </ol>
                            </div>
                        </div>
                    )}
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between">
                    <button
                        onClick={goBack}
                        disabled={currentStep === 1}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition ${currentStep === 1
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                            }`}
                    >
                        <ArrowLeft size={18} /> Précédent
                    </button>

                    {currentStep < 5 ? (
                        <button
                            onClick={goNext}
                            disabled={currentStep === 1 && !isStep1Valid}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition ${currentStep === 1 && !isStep1Valid
                                ? 'bg-blue-300 text-white cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                        >
                            Suivant <ArrowRight size={18} />
                        </button>
                    ) : (
                        <button
                            onClick={handleComplete}
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-xl font-black hover:bg-green-700 transition"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={20} className="animate-spin" /> Finalisation...
                                </>
                            ) : (
                                <>
                                    🚀 Accéder au Dashboard
                                </>
                            )}
                        </button>
                    )}
                </div>
            </main>
        </div>
    );
}
