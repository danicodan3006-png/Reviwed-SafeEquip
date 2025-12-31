"use client";

import { useState } from 'react';
import { Plus, Search, Filter, Calendar, User, FileText, CheckCircle, AlertTriangle, Monitor, Award } from 'lucide-react';
import AttendanceModal from '@/components/AttendanceModal';
import { AttendanceRecord } from '@/lib/types';
import { generateMockData } from '@/lib/dataGenerator';

export default function AttendancePage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [records, setRecords] = useState<AttendanceRecord[]>(() => generateMockData(300));

    const handleAddRecord = (data: Omit<AttendanceRecord, 'id'>) => {
        const newRecord: AttendanceRecord = {
            id: records.length + 1,
            ...data
        };
        setRecords([newRecord, ...records]);
    };

    return (
        <div className="space-y-6">
            <AttendanceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleAddRecord}
            />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Training Attendance Register</h1>
                    <p className="text-sm text-slate-500 mt-1">Registre complet des formations VME 2026.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm font-medium"
                >
                    <Plus size={20} />
                    Nouveau Registre
                </button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input type="text" placeholder="Rechercher..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium">
                    <Filter size={20} /> Filtres
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1400px]">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Participant</th>
                                <th className="px-6 py-4">Département</th>
                                <th className="px-6 py-4">Formation (Course)</th>
                                <th className="px-6 py-4">Machine / Specs</th>
                                <th className="px-6 py-4">Résultat</th>
                                <th className="px-6 py-4">Statut Permis</th>
                                <th className="px-6 py-4">Formateur</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <FileText size={48} className="text-slate-200" />
                                            <p>Aucun registre trouvé.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2 text-slate-700">
                                                <Calendar size={16} className="text-slate-400" />
                                                {new Date(record.date).toLocaleDateString('fr-FR')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{record.nom} {record.postNom}</div>
                                            <div className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                                                <User size={12} /> {record.matricule} ({record.genre})
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{record.department}</td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-slate-900">{record.trainingCourse}</div>
                                            <div className="text-xs text-slate-500 bg-slate-100 inline-block px-1.5 rounded mt-0.5">{record.trainingCategory}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div className="flex items-center gap-1">
                                                <Monitor size={14} className="text-slate-400" />
                                                {record.equipmentType} - {record.equipmentSpecs}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold
                                                ${record.result === 'COMP' ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'}`}>
                                                {record.result}
                                            </span>
                                            <div className="text-xs text-slate-400 mt-1">
                                                T: {record.theoryScore}% | P: {record.practicalScore}%
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border
                                                ${record.permisStatus === 'DELIVERED'
                                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                    : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                {record.permisStatus === 'DELIVERED' ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                                                {record.permisStatus}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            <div className="flex items-center gap-1">
                                                <Award size={14} className="text-slate-400" />
                                                {record.trainer}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
