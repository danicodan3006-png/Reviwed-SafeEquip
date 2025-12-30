"use client";

import { useState, useEffect } from "react";
import { X, Save, User, Settings, Clock, Award } from "lucide-react";
import { AttendanceRecord } from "@/lib/types";

interface AttendanceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<AttendanceRecord, "id">) => void;
}

const initialState: Omit<AttendanceRecord, "id"> = {
    date: "",
    nom: "",
    postNom: "",
    prenom: "",
    matricule: "",
    genre: "M",
    company: "MMG",
    department: "",
    trainingCourse: "",
    trainingCategory: "VOC",
    equipmentType: "",
    equipmentBrand: "",
    equipmentSpecs: "",
    equipmentCategory: "",
    startTime: "",
    endTime: "",
    totalHours: 0,
    theoryScore: 0,
    practicalScore: 0,
    result: "COMP",
    trainer: "",
    trainerDetails: "Internal",
    trainerOrg: "VME",
    permisStatus: "NYD"
};

const inputClass = "w-full p-2.5 border-2 border-gray-500 rounded-md shadow-md bg-white text-gray-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none transition-all";

export default function AttendanceModal({ isOpen, onClose, onSave }: AttendanceModalProps) {
    const [formData, setFormData] = useState(initialState);

    // Auto-calculate Total Hours
    useEffect(() => {
        if (formData.startTime && formData.endTime) {
            const start = new Date(`1970-01-01T${formData.startTime}`);
            const end = new Date(`1970-01-01T${formData.endTime}`);
            let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
            if (diff < 0) diff += 24;
            if (!isNaN(diff) && diff > 0) {
                setFormData(prev => ({ ...prev, totalHours: parseFloat(diff.toFixed(2)) }));
            }
        }
    }, [formData.startTime, formData.endTime]);

    const handleChange = (field: keyof Omit<AttendanceRecord, "id">, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        onSave(formData);
        setFormData(initialState);
        onClose();
    };

    const handleClose = () => {
        setFormData(initialState);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-5xl overflow-hidden flex flex-col max-h-[95vh]">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <h2 className="text-xl font-bold text-slate-900">Nouveau Registre - Complet</h2>
                    <button onClick={handleClose} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/30">

                    {/* SECTION A: IDENTITY */}
                    <section className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-indigo-600 border-b border-indigo-50 pb-2">
                            <User size={20} />
                            <h3 className="font-semibold text-lg">A. Identité du Participant</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="label">Date</label>
                                <input type="date" value={formData.date} onChange={e => handleChange("date", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Matricule (ID)</label>
                                <input type="text" value={formData.matricule} onChange={e => handleChange("matricule", e.target.value)} className={inputClass} placeholder="Ex: 12345" />
                            </div>
                            <div>
                                <label className="label">Genre</label>
                                <select value={formData.genre} onChange={e => handleChange("genre", e.target.value)} className={inputClass}>
                                    <option value="M">Masculin</option>
                                    <option value="F">Féminin</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Département</label>
                                <input type="text" value={formData.department} onChange={e => handleChange("department", e.target.value)} className={inputClass} placeholder="Mining" />
                            </div>
                            <div>
                                <label className="label">Nom</label>
                                <input type="text" value={formData.nom} onChange={e => handleChange("nom", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Post-Nom</label>
                                <input type="text" value={formData.postNom} onChange={e => handleChange("postNom", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Prénom</label>
                                <input type="text" value={formData.prenom} onChange={e => handleChange("prenom", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Entreprise</label>
                                <input type="text" value={formData.company} onChange={e => handleChange("company", e.target.value)} className={inputClass} />
                            </div>
                        </div>
                    </section>

                    {/* SECTION B: TRAINING & MACHINE */}
                    <section className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-indigo-600 border-b border-indigo-50 pb-2">
                            <Settings size={20} />
                            <h3 className="font-semibold text-lg">B. Formation & Machine</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="col-span-2">
                                <label className="label">Intitulé Formation (Course Title)</label>
                                <input type="text" value={formData.trainingCourse} onChange={e => handleChange("trainingCourse", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Catégorie Formation</label>
                                <select value={formData.trainingCategory} onChange={e => handleChange("trainingCategory", e.target.value)} className={inputClass}>
                                    <option value="VOC">VOC</option>
                                    <option value="Refresher">Refresher</option>
                                    <option value="Novice">Novice</option>
                                    <option value="Licence">Licence</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Type Équipement</label>
                                <select value={formData.equipmentType} onChange={e => handleChange("equipmentType", e.target.value)} className={inputClass}>
                                    <option value="">Sélectionner...</option>
                                    <option value="HV">HV</option>
                                    <option value="LV">LV</option>
                                    <option value="BUS">BUS</option>
                                    <option value="LIFTING">LIFTING</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Marque (Brand)</label>
                                <input type="text" value={formData.equipmentBrand} onChange={e => handleChange("equipmentBrand", e.target.value)} className={inputClass} placeholder="Ex: CAT" />
                            </div>
                            <div>
                                <label className="label">Spécifications</label>
                                <input type="text" value={formData.equipmentSpecs} onChange={e => handleChange("equipmentSpecs", e.target.value)} className={inputClass} placeholder="Ex: 6015B" />
                            </div>
                            <div>
                                <label className="label">Catégorie Machine</label>
                                <input type="text" value={formData.equipmentCategory} onChange={e => handleChange("equipmentCategory", e.target.value)} className={inputClass} placeholder="Ex: Haul Truck" />
                            </div>
                        </div>
                    </section>

                    {/* SECTION C: TIME */}
                    <section className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-indigo-600 border-b border-indigo-50 pb-2">
                            <Clock size={20} />
                            <h3 className="font-semibold text-lg">C. Temps</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="label">Heure Début</label>
                                <input type="time" value={formData.startTime} onChange={e => handleChange("startTime", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Heure Fin</label>
                                <input type="time" value={formData.endTime} onChange={e => handleChange("endTime", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Total Heures (Auto)</label>
                                <input type="number" value={formData.totalHours} readOnly className={`${inputClass} bg-gray-100 font-bold`} />
                            </div>
                        </div>
                    </section>

                    {/* SECTION D: RESULTS & TRAINER */}
                    <section className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-2 mb-4 text-indigo-600 border-b border-indigo-50 pb-2">
                            <Award size={20} />
                            <h3 className="font-semibold text-lg">D. Résultats & Formateur</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="label">Théorie (%)</label>
                                <input type="number" value={formData.theoryScore} onChange={e => handleChange("theoryScore", Number(e.target.value))} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Pratique (%)</label>
                                <input type="number" value={formData.practicalScore} onChange={e => handleChange("practicalScore", Number(e.target.value))} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Résultat Final</label>
                                <select value={formData.result} onChange={e => handleChange("result", e.target.value)} className={`${inputClass} font-bold`}>
                                    <option value="COMP">COMP (Competent)</option>
                                    <option value="NYC">NYC (Not Yet Competent)</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Statut Permis</label>
                                <select value={formData.permisStatus} onChange={e => handleChange("permisStatus", e.target.value)} className={`${inputClass} font-bold`}>
                                    <option value="NYD">NYD (Not Yet Delivered)</option>
                                    <option value="DELIVERED">DELIVERED</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="label">Formateur (Nom)</label>
                                <input type="text" value={formData.trainer} onChange={e => handleChange("trainer", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Organisation</label>
                                <input type="text" value={formData.trainerOrg} onChange={e => handleChange("trainerOrg", e.target.value)} className={inputClass} />
                            </div>
                            <div>
                                <label className="label">Type Formateur</label>
                                <select value={formData.trainerDetails} onChange={e => handleChange("trainerDetails", e.target.value)} className={inputClass}>
                                    <option value="Internal">Interne</option>
                                    <option value="External">Externe</option>
                                </select>
                            </div>
                        </div>
                    </section>

                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button onClick={handleClose} className="px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
                        Annuler
                    </button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">
                        <Save size={18} />
                        Enregistrer
                    </button>
                </div>
            </div>

            <style jsx>{`
                .label { @apply block text-xs font-semibold text-slate-500 uppercase mb-1 tracking-wide; }
            `}</style>
        </div>
    );
}
