'use client';

import { useState, useEffect } from 'react';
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
    Mail,
    UserPlus,
    Crown,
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

const USER_ROLES = [
    { value: 'MANAGER', label: 'Manager', description: 'Gestion d\'équipe et approbations', color: 'bg-purple-100 text-purple-700' },
    { value: 'INSTRUCTOR', label: 'Formateur', description: 'Dispense les formations', color: 'bg-green-100 text-green-700' },
    { value: 'DATACLERC', label: 'Data Clerk', description: 'Saisie des données', color: 'bg-blue-100 text-blue-700' },
    { value: 'HSE_OFFICER', label: 'HSE Officer', description: 'Responsable sécurité', color: 'bg-orange-100 text-orange-700' },
];

const COUNTRIES = [
    { code: 'CD', name: 'R.D. Congo', flag: '🇨🇩' },
    { code: 'ZA', name: 'Afrique du Sud', flag: '🇿🇦' },
    { code: 'ZM', name: 'Zambie', flag: '🇿🇲' },
    { code: 'AO', name: 'Angola', flag: '🇦🇴' },
    { code: 'TZ', name: 'Tanzanie', flag: '🇹🇿' },
    { code: 'KE', name: 'Kenya', flag: '🇰🇪' },
    { code: 'UG', name: 'Ouganda', flag: '🇺🇬' },
    { code: 'RW', name: 'Rwanda', flag: '🇷🇼' },
    { code: 'CG', name: 'Congo-Brazzaville', flag: '🇨🇬' },
    { code: 'CM', name: 'Cameroun', flag: '🇨🇲' },
    { code: 'SN', name: 'Sénégal', flag: '🇸🇳' },
    { code: 'CI', name: 'Côte d\'Ivoire', flag: '🇨🇮' },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭' },
    { code: 'NG', name: 'Nigeria', flag: '🇳🇬' },
    { code: 'MA', name: 'Maroc', flag: '🇲🇦' },
    { code: 'EG', name: 'Égypte', flag: '🇪🇬' },
    { code: 'FR', name: 'France', flag: '🇫🇷' },
    { code: 'BE', name: 'Belgique', flag: '🇧🇪' },
    { code: 'CH', name: 'Suisse', flag: '🇨🇭' },
    { code: 'CA', name: 'Canada', flag: '🇨🇦' },
    { code: 'US', name: 'États-Unis', flag: '🇺🇸' },
    { code: 'AU', name: 'Australie', flag: '🇦🇺' },
    { code: 'GB', name: 'Royaume-Uni', flag: '🇬🇧' },
    { code: 'AE', name: 'Émirats Arabes Unis', flag: '🇦🇪' },
    { code: 'SA', name: 'Arabie Saoudite', flag: '🇸🇦' },
    { code: 'OTHER', name: 'Autre pays', flag: '🌐' },
];

export default function SetupWizardPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [sessionEmail, setSessionEmail] = useState<string>('');
    const [sessionName, setSessionName] = useState<string>('');

    // Load session data on mount
    useEffect(() => {
        const sessionJson = localStorage.getItem('safeequip_session');
        if (sessionJson) {
            const session = JSON.parse(sessionJson);
            setSessionEmail(session.email || '');
            setSessionName(session.name || '');
        }
    }, []);

    // Step 1: Company Info
    const [companyInfo, setCompanyInfo] = useState({
        legalName: '',
        registrationId: '',
        taxId: '',
        sector: 'Exploitation Minière',
        address: '',
        city: '',
        stateProvince: '',
        country: 'CD',
        logoUrl: '',
    });

    // Step 2: Organization
    const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
    const [zones, setZones] = useState<Zone[]>(DEFAULT_ZONES);
    const [newDept, setNewDept] = useState('');
    const [newZone, setNewZone] = useState({ name: '', type: 'Extraction', riskLevel: 'MEDIUM' });

    // Step 3: Users - Team members to invite
    const [teamUsers, setTeamUsers] = useState<User[]>([]);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: 'MANAGER', department: '' });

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

    // Add user
    const addUser = () => {
        if (newUser.name.trim() && newUser.email.trim()) {
            setTeamUsers([...teamUsers, { id: Date.now().toString(), ...newUser }]);
            setNewUser({ name: '', email: '', role: 'MANAGER', department: '' });
        }
    };

    // Remove user
    const removeUser = (id: string) => {
        setTeamUsers(teamUsers.filter(u => u.id !== id));
    };


    const getRoleInfo = (roleValue: string) => {
        return USER_ROLES.find(r => r.value === roleValue) || USER_ROLES[0];
    };

    // Final submit
    const handleComplete = async () => {
        setIsSubmitting(true);

        try {
            // Get session data to find companyId
            const sessionJson = localStorage.getItem('safeequip_session');
            const session = sessionJson ? JSON.parse(sessionJson) : null;

            if (session?.companyId) {
                // Call API to mark setup as complete
                const response = await fetch('/api/setup/complete', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        companyId: session.companyId,
                        companyInfo,
                        departments,
                        zones,
                        hseObjectives,
                        teamUsers,
                    }),
                });

                const data = await response.json();

                if (data.success) {
                    // Update session to mark setup as complete
                    localStorage.setItem('safeequip_session', JSON.stringify({
                        ...session,
                        setupComplete: true,
                    }));
                }
            }
        } catch (error) {
            console.error('Error completing setup:', error);
        }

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
            <header className="bg-white border-b border-slate-100 py-4 px-8 animate-in fade-in">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/safeequip-logo.png" alt="SafeEquip Logo" className="h-12 w-auto" />
                    </div>
                    <div className="text-sm text-slate-500 bg-blue-50 px-3 py-1 rounded-full font-medium">
                        Configuration Initiale
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-8 py-12">
                {/* Title */}
                <div className="text-center mb-10 animate-in slide-in-from-top-2">
                    <h1 className="text-3xl font-black text-slate-800 mb-2">
                        Configurez Votre Espace SafeEquip
                    </h1>
                    <p className="text-slate-500">
                        Quelques étapes pour préparer votre environnement de travail
                    </p>
                </div>
                {/* Stepper */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-8 animate-in fade-in card-hover">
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
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-6 animate-in fade-in">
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
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
                                    />
                                </div>

                                {/* Registration & Tax ID */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">N° d&apos;Enregistrement</label>
                                        <input
                                            type="text"
                                            value={companyInfo.registrationId}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, registrationId: e.target.value })}
                                            placeholder="Ex: RCCM, SIRET, ABN..."
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">N° d&apos;Identification Fiscale</label>
                                        <input
                                            type="text"
                                            value={companyInfo.taxId}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, taxId: e.target.value })}
                                            placeholder="Ex: NIF, TVA, EIN..."
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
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
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
                                    />
                                </div>

                                {/* Country & City/State */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Pays *</label>
                                        <select
                                            value={companyInfo.country}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, country: e.target.value })}
                                            title="Sélectionnez votre pays"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white text-slate-800"
                                        >
                                            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-2">Ville *</label>
                                        <input
                                            type="text"
                                            value={companyInfo.city}
                                            onChange={(e) => setCompanyInfo({ ...companyInfo, city: e.target.value })}
                                            placeholder="Ex: Paris, London, Sydney..."
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
                                        />
                                    </div>
                                </div>

                                {/* State/Province/Region */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">État / Province / Région</label>
                                    <input
                                        type="text"
                                        value={companyInfo.stateProvince}
                                        onChange={(e) => setCompanyInfo({ ...companyInfo, stateProvince: e.target.value })}
                                        placeholder="Ex: Île-de-France, California, Haut-Katanga..."
                                        className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-slate-800 placeholder:text-slate-400 input-focus"
                                    />
                                </div>

                                {/* Logo Upload */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Logo de l&apos;Entreprise</label>
                                    <label className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-400 transition cursor-pointer block">
                                        {companyInfo.logoUrl ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <img src={companyInfo.logoUrl} alt="Logo" className="h-16 w-auto mx-auto rounded" />
                                                <p className="text-sm text-green-600 font-medium">Logo chargé avec succès</p>
                                                <p className="text-xs text-slate-400">Cliquez pour changer</p>
                                            </div>
                                        ) : (
                                            <>
                                                <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                                                <p className="text-sm text-slate-500">Glissez votre logo ici ou cliquez pour sélectionner</p>
                                                <p className="text-xs text-slate-400 mt-1">PNG, JPG - Max 2MB</p>
                                            </>
                                        )}
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    if (file.size > 2 * 1024 * 1024) {
                                                        alert('Le fichier est trop volumineux (max 2 MB)');
                                                        return;
                                                    }
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        setCompanyInfo({ ...companyInfo, logoUrl: reader.result as string });
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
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
                                            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder:text-slate-400"
                                        />
                                        <button
                                            onClick={addDepartment}
                                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition btn-glow"
                                        >
                                            <Plus size={18} className="icon-hover" />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {departments.map((dept, idx) => (
                                        <div key={dept.id} className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full slide-in-left" style={{ animationDelay: `${idx * 50}ms` }}>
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
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder:text-slate-400"
                                    />
                                    <select
                                        value={newZone.type}
                                        onChange={(e) => setNewZone({ ...newZone, type: e.target.value })}
                                        title="Type de zone"
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800"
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
                                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-800"
                                    >
                                        <option value="HIGH">🔴 Élevé</option>
                                        <option value="MEDIUM">🟠 Moyen</option>
                                        <option value="LOW">🟢 Faible</option>
                                    </select>
                                    <button
                                        onClick={addZone}
                                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-1 btn-glow"
                                    >
                                        <Plus size={16} className="icon-hover" /> Ajouter
                                    </button>
                                </div>

                                {/* Zones List */}
                                <div className="space-y-2">
                                    {zones.map((zone, idx) => (
                                        <div key={zone.id} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl slide-in-left card-hover" style={{ animationDelay: `${idx * 50}ms` }}>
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

                            {/* Admin Principal Card */}
                            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5 mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                                        <Crown size={24} className="text-amber-600" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-800">{sessionName || 'Administrateur Principal'}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Mail size={14} className="text-slate-400" />
                                            <span className="text-sm text-slate-600">{sessionEmail || 'Chargement...'}</span>
                                        </div>
                                    </div>
                                    <span className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-full text-xs font-bold">
                                        👑 Admin Principal
                                    </span>
                                </div>
                            </div>

                            {/* Add Team Member Form */}
                            <div className="bg-slate-50 rounded-xl p-6 mb-6">
                                <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                                    <UserPlus size={18} className="text-blue-600" />
                                    Inviter un Membre de l&apos;Équipe
                                </h3>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-2">Nom Complet *</label>
                                        <input
                                            type="text"
                                            value={newUser.name}
                                            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                            placeholder="Jean Dupont"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-2">Email *</label>
                                        <input
                                            type="email"
                                            value={newUser.email}
                                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                            placeholder="jean.dupont@company.cd"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder:text-slate-400"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-2">Rôle</label>
                                        <select
                                            value={newUser.role}
                                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800"
                                        >
                                            {USER_ROLES.map(role => (
                                                <option key={role.value} value={role.value}>{role.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-600 mb-2">Département</label>
                                        <select
                                            value={newUser.department}
                                            onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white text-slate-800"
                                        >
                                            <option value="">Sélectionner...</option>
                                            {departments.map(dept => (
                                                <option key={dept.id} value={dept.name}>{dept.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <button
                                    onClick={addUser}
                                    disabled={!newUser.name.trim() || !newUser.email.trim()}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition disabled:bg-slate-300 disabled:cursor-not-allowed btn-glow"
                                >
                                    <Plus size={18} /> Ajouter ce Membre
                                </button>
                            </div>

                            {/* Team Members List */}
                            {teamUsers.length > 0 && (
                                <div>
                                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                                        <Users size={18} />
                                        Équipe ({teamUsers.length} membre{teamUsers.length > 1 ? 's' : ''})
                                    </h3>
                                    <div className="space-y-3">
                                        {teamUsers.map((user, idx) => {
                                            const roleInfo = getRoleInfo(user.role);
                                            return (
                                                <div key={user.id} className="flex items-center justify-between bg-white border border-slate-200 px-4 py-3 rounded-xl slide-in-left card-hover">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-600">
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-slate-800">{user.name}</p>
                                                            <p className="text-sm text-slate-500">{user.email}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className={`text-xs font-bold px-3 py-1 rounded-full ${roleInfo.color}`}>
                                                            {roleInfo.label}
                                                        </span>
                                                        {user.department && (
                                                            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                                                {user.department}
                                                            </span>
                                                        )}
                                                        <button
                                                            onClick={() => removeUser(user.id)}
                                                            className="text-slate-400 hover:text-red-500 transition"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {teamUsers.length === 0 && (
                                <div className="text-center py-8 text-slate-400">
                                    <Users size={40} className="mx-auto mb-3 opacity-50" />
                                    <p className="text-sm">Aucun membre ajouté pour le moment</p>
                                    <p className="text-xs mt-1">Vous pouvez passer à l&apos;étape suivante et ajouter plus tard</p>
                                </div>
                            )}

                            <p className="text-xs text-slate-400 mt-6">
                                💡 Un email d&apos;invitation avec les identifiants sera envoyé à chaque membre ajouté.
                            </p>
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
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-up">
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
                            className="flex items-center gap-2 px-8 py-4 bg-green-600 text-white rounded-xl font-black hover:bg-green-700 transition btn-glow"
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
