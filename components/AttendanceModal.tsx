import React, { useState, useEffect } from 'react';
import { X, Save, Search, User, Briefcase, Calendar, Clock, Award, Wrench, Truck } from 'lucide-react';
import {
    AGENTS_LIST, Agent,
    TRAININGS_LIST,
    TRAINERS_LIST, Trainer,
    TRAINING_CATEGORIES,
    EQUIPMENT_TYPES
} from '../lib/masterData';

export interface AttendanceRecord {
    id: number;
    date: string;
    name: string;
    company: string;
    department?: string;
    employeeId?: string;
    gender?: string;

    trainingCourse: string;
    trainingCategory: string;
    equipmentType: string;
    equipmentSpecs: string;
    startTime: string;
    endTime: string;

    participants: number;
    theoryScore: number;
    practicalScore: number;
    result: string;
    permitStatus: 'VALID' | 'EXPIRED' | 'PENDING';

    trainerName: string;
    trainerType?: string;
    trainerOrg?: string;
}

interface AttendanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: AttendanceRecord) => void;
    initialData?: AttendanceRecord;
}

export default function AttendanceModal({ isOpen, onClose, onSave, initialData }: AttendanceModalProps) {

    const emptyRecord: AttendanceRecord = {
        id: 0,
        date: new Date().toISOString().split('T')[0],
        name: '',
        company: '',
        department: '',
        employeeId: '',
        gender: '',
        trainingCourse: '',
        trainingCategory: 'VOC',
        equipmentType: 'N/A',
        equipmentSpecs: '',
        startTime: '08:00',
        endTime: '16:00',
        participants: 1,
        theoryScore: 0,
        practicalScore: 0,
        result: 'WIP',
        permitStatus: 'PENDING',
        trainerName: '',
        trainerType: '',
        trainerOrg: ''
    };

    const [formData, setFormData] = useState<AttendanceRecord>(emptyRecord);
    const [searchAgent, setSearchAgent] = useState('');
    const [showAgentList, setShowAgentList] = useState(false);
    const [searchTrainer, setSearchTrainer] = useState('');
    const [showTrainerList, setShowTrainerList] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            setSearchAgent(initialData.name);
            setSearchTrainer(initialData.trainerName);
        } else {
            setFormData(emptyRecord);
            setSearchAgent('');
            setSearchTrainer('');
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSelectAgent = (agent: Agent) => {
        setSearchAgent(agent.fullName);
        setShowAgentList(false);
        setFormData(prev => ({
            ...prev,
            name: agent.fullName,
            company: agent.company,
            department: agent.department,
            employeeId: agent.matricule,
            gender: agent.gender
        }));
    };

    const handleSelectTrainer = (trainer: Trainer) => {
        setSearchTrainer(trainer.name);
        setShowTrainerList(false);
        setFormData(prev => ({
            ...prev,
            trainerName: trainer.name,
            trainerType: trainer.type,
            trainerOrg: trainer.organization
        }));
    };

    const handleScoreChange = (type: 'theory' | 'practical', value: string) => {
        const numValue = parseFloat(value) || 0;
        const newData = {
            ...formData,
            [type === 'theory' ? 'theoryScore' : 'practicalScore']: numValue
        };
        if (newData.theoryScore >= 80 && newData.practicalScore >= 90) {
            newData.result = 'COMP';
            newData.permitStatus = 'VALID';
        } else {
            newData.result = 'NYC';
            newData.permitStatus = 'PENDING';
        }
        setFormData(newData);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const filteredAgents = AGENTS_LIST.filter(a => a.fullName.toLowerCase().includes(searchAgent.toLowerCase()));
    const filteredTrainers = TRAINERS_LIST.filter(t => t.name.toLowerCase().includes(searchTrainer.toLowerCase()));

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            {/* Modification : max-w-2xl pour être plus large mais centré, h-auto pour s'adapter au contenu */}
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">

                {/* EN-TÊTE */}
                <div className="bg-slate-50 px-6 py-4 border-b flex justify-between items-center rounded-t-xl shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {initialData ? 'Modifier le registre' : 'Nouveau Registre de Formation'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition p-2 hover:bg-slate-200 rounded-full">
                        <X size={24} />
                    </button>
                </div>

                {/* CORPS SCROLLABLE - FORMULAIRE VERTICAL */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                    <form id="attendance-form" onSubmit={handleSubmit} className="space-y-6">

                        {/* --- SECTION 1 : IDENTITÉ --- */}
                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-blue-600 flex items-center gap-2 border-b pb-3 mb-4 text-lg">
                                <User size={20} /> Identité du Participant
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Date */}
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Date de formation</label>
                                    <input type="date" required className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                        value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                                </div>

                                {/* Recherche Agent */}
                                <div className="relative">
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Nom de l'Employé (Recherche)</label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input type="text" placeholder="Commencez à taper un nom..." className="w-full pl-10 p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 font-medium"
                                            value={searchAgent}
                                            onChange={(e) => { setSearchAgent(e.target.value); setShowAgentList(true); }}
                                            onFocus={() => setShowAgentList(true)}
                                        />
                                    </div>
                                    {showAgentList && searchAgent.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                            {filteredAgents.map(a => (
                                                <div key={a.id} onClick={() => handleSelectAgent(a)} className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b last:border-0">
                                                    <div className="font-bold text-slate-800">{a.fullName}</div>
                                                    <div className="text-sm text-slate-500 flex gap-2">
                                                        <span className="font-mono bg-slate-100 px-1 rounded">{a.matricule}</span>
                                                        <span>• {a.company}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Infos Auto (Affichage Large) */}
                            <div className="mt-4 grid grid-cols-3 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Matricule</label>
                                    <div className="font-mono font-medium text-slate-700">{formData.employeeId || '-'}</div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Genre</label>
                                    <div className="font-medium text-slate-700">{formData.gender || '-'}</div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Société / Département</label>
                                    <div className="font-medium text-slate-700">{formData.company} {formData.department ? `/ ${formData.department}` : ''}</div>
                                </div>
                            </div>
                        </div>

                        {/* --- SECTION 2 : DÉTAILS TECHNIQUES --- */}
                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-orange-600 flex items-center gap-2 border-b pb-3 mb-4 text-lg">
                                <Wrench size={20} /> Détails Techniques
                            </h3>

                            {/* Ligne 1 : Module & Catégorie */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Module de Formation</label>
                                    <select className="w-full p-2.5 border rounded-lg bg-white focus:ring-2 focus:ring-orange-500" required
                                        value={formData.trainingCourse} onChange={e => setFormData({ ...formData, trainingCourse: e.target.value })}>
                                        <option value="">-- Sélectionner un module --</option>
                                        {TRAININGS_LIST.map(t => <option key={t.id} value={t.title}>{t.title}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Catégorie</label>
                                    <select className="w-full p-2.5 border rounded-lg bg-white focus:ring-2 focus:ring-orange-500"
                                        value={formData.trainingCategory} onChange={e => setFormData({ ...formData, trainingCategory: e.target.value })}>
                                        {TRAINING_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Ligne 2 : Équipement */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Type d'Équipement</label>
                                    <select className="w-full p-2.5 border rounded-lg bg-white focus:ring-2 focus:ring-orange-500"
                                        value={formData.equipmentType} onChange={e => setFormData({ ...formData, equipmentType: e.target.value })}>
                                        {EQUIPMENT_TYPES.map(e => <option key={e} value={e}>{e}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Spécifications (Marque/Modèle)</label>
                                    <input type="text" placeholder="Ex: Land Cruiser, Volvo L30B..." className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500"
                                        value={formData.equipmentSpecs} onChange={e => setFormData({ ...formData, equipmentSpecs: e.target.value })} />
                                </div>
                            </div>

                            {/* Ligne 3 : Heures */}
                            <div className="grid grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Heure Début</label>
                                    <input type="time" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500"
                                        value={formData.startTime} onChange={e => setFormData({ ...formData, startTime: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Heure Fin</label>
                                    <input type="time" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500"
                                        value={formData.endTime} onChange={e => setFormData({ ...formData, endTime: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">Participants</label>
                                    <input type="number" min="1" className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-orange-500"
                                        value={formData.participants} onChange={e => setFormData({ ...formData, participants: parseInt(e.target.value) })} />
                                </div>
                            </div>
                        </div>

                        {/* --- SECTION 3 : RÉSULTATS & STAFF --- */}
                        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                            <h3 className="font-bold text-green-600 flex items-center gap-2 border-b pb-3 mb-4 text-lg">
                                <Award size={20} /> Résultats & Formateur
                            </h3>

                            {/* Scores & Résultat */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-center">
                                    <label className="block text-sm font-bold text-slate-500 mb-2">Note Théorique (%)</label>
                                    <input type="number" min="0" max="100" className="w-24 p-2 text-center text-lg font-bold border rounded-md mx-auto block focus:ring-2 focus:ring-green-500"
                                        placeholder="0"
                                        value={formData.theoryScore || ''}
                                        onChange={e => handleScoreChange('theory', e.target.value)} />
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-center">
                                    <label className="block text-sm font-bold text-slate-500 mb-2">Note Pratique (%)</label>
                                    <input type="number" min="0" max="100" className="w-24 p-2 text-center text-lg font-bold border rounded-md mx-auto block focus:ring-2 focus:ring-green-500"
                                        placeholder="0"
                                        value={formData.practicalScore || ''}
                                        onChange={e => handleScoreChange('practical', e.target.value)} />
                                </div>
                                <div className={`p-4 rounded-lg border-2 flex flex-col justify-center items-center ${formData.result === 'COMP' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                                    }`}>
                                    <label className="block text-xs font-bold uppercase mb-1 opacity-70">Résultat Final</label>
                                    <div className="text-2xl font-black tracking-wide">
                                        {formData.result === 'COMP' ? 'COMPÉTENT' : 'NYC'}
                                    </div>
                                </div>
                            </div>

                            {/* Formateur */}
                            <div className="relative">
                                <label className="block text-sm font-bold text-slate-700 mb-1">Formateur Responsable</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input type="text" placeholder="Rechercher un formateur..." className="w-full pl-10 p-2.5 border rounded-lg focus:ring-2 focus:ring-green-500"
                                        value={searchTrainer}
                                        onChange={(e) => { setSearchTrainer(e.target.value); setShowTrainerList(true); }}
                                        onFocus={() => setShowTrainerList(true)}
                                    />
                                </div>
                                {showTrainerList && searchTrainer.length > 0 && (
                                    <div className="absolute z-10 w-full bottom-full mb-1 bg-white border rounded-lg shadow-xl max-h-40 overflow-y-auto">
                                        {filteredTrainers.map(t => (
                                            <div key={t.id} onClick={() => handleSelectTrainer(t)} className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b last:border-0">
                                                <div className="font-bold text-slate-800">{t.name}</div>
                                                <div className="text-sm text-slate-500">{t.organization} ({t.type})</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {formData.trainerOrg && (
                                    <div className="mt-2 text-sm text-slate-500 flex items-center gap-2">
                                        <Briefcase size={14} /> <span>{formData.trainerOrg}</span>
                                        <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">{formData.trainerType}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                    </form>
                </div>

                {/* PIED DE PAGE FIXE */}
                <div className="bg-slate-50 px-6 py-4 border-t flex justify-end gap-3 rounded-b-xl shrink-0">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition">
                        Annuler
                    </button>
                    <button type="submit" form="attendance-form" className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 transition flex items-center gap-2">
                        <Save size={20} /> Enregistrer
                    </button>
                </div>

            </div>
        </div>
    );
}