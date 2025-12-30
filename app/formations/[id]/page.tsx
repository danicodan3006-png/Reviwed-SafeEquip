import { Check, X, FileText, Download, Printer } from 'lucide-react';

export default function SessionDetailPage() {
    // Mock participants data for this view
    const participants = [
        { id: '1', name: 'Thomas Anderson', matricule: 'EMP001', theory: 18, practical: 17, passed: true },
        { id: '2', name: 'Sarah Connor', matricule: 'EMP002', theory: 19, practical: 19, passed: true },
        { id: '3', name: 'John Doe', matricule: 'EMP003', theory: 12, practical: 14, passed: true },
        { id: '4', name: 'Jane Smith', matricule: 'EMP004', theory: 9, practical: 11, passed: false },
        { id: '5', name: 'Ellen Ripley', matricule: 'EMP005', theory: 20, practical: 20, passed: true },
    ];

    return (
        <div className="space-y-6">
            {/* Action Bar (Outside the sheet) */}
            <div className="flex items-center justify-between hide-print">
                <h1 className="text-2xl font-bold text-slate-900">Détails de la Session</h1>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors font-medium shadow-sm">
                        <Printer size={18} />
                        Imprimer
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-medium shadow-sm">
                        <Download size={18} />
                        Exporter PDF
                    </button>
                </div>
            </div>

            {/* A4 Paper Container */}
            <div className="max-w-[210mm] mx-auto bg-white shadow-lg border border-slate-200 min-h-[297mm] p-12 relative flex flex-col">

                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-6 mb-8 flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-slate-900 uppercase tracking-wide mb-1">Fiche de Présence</h2>
                        <p className="text-slate-500 font-medium">SafeEquip Manager - Rapport Officiel</p>
                    </div>
                    <div className="text-right">
                        <div className="bg-indigo-600 text-white px-3 py-1 text-sm font-bold uppercase tracking-wider inline-block mb-2">Technique</div>
                        <div className="text-slate-400 font-mono text-sm">REF-2025-001</div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-8 mb-8 bg-slate-50 p-6 rounded-lg border border-slate-100">
                    <div>
                        <span className="block text-xs uppercase text-slate-400 font-bold mb-1">Formation</span>
                        <span className="block text-lg font-bold text-slate-900">Travail en Hauteur</span>
                    </div>
                    <div>
                        <span className="block text-xs uppercase text-slate-400 font-bold mb-1">Date & Heure</span>
                        <span className="block text-lg font-medium text-slate-700">30/12/2025 - 09:00</span>
                    </div>
                    <div>
                        <span className="block text-xs uppercase text-slate-400 font-bold mb-1">Instructeur</span>
                        <span className="block text-lg font-medium text-slate-700">Jean Dupont</span>
                    </div>
                    <div>
                        <span className="block text-xs uppercase text-slate-400 font-bold mb-1">Lieu</span>
                        <span className="block text-lg font-medium text-slate-700">Site Principal - Salle A</span>
                    </div>
                </div>

                {/* Participants Table */}
                <div className="mb-12 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 uppercase border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                        <UsersCheckIcon /> Liste des Participants
                    </h3>
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-100 text-xs uppercase text-slate-600 font-bold">
                                <th className="px-4 py-3 text-left border border-slate-200">Matricule</th>
                                <th className="px-4 py-3 text-left border border-slate-200 w-1/3">Nom Complet</th>
                                <th className="px-4 py-3 text-center border border-slate-200">Théorie</th>
                                <th className="px-4 py-3 text-center border border-slate-200">Pratique</th>
                                <th className="px-4 py-3 text-center border border-slate-200">Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            {participants.map((p) => (
                                <tr key={p.id} className="text-sm">
                                    <td className="px-4 py-3 border border-slate-200 font-mono text-slate-500">{p.matricule}</td>
                                    <td className="px-4 py-3 border border-slate-200 font-medium text-slate-900">{p.name}</td>
                                    <td className="px-4 py-3 border border-slate-200 text-center">{p.theory}/20</td>
                                    <td className="px-4 py-3 border border-slate-200 text-center">{p.practical}/20</td>
                                    <td className="px-4 py-3 border border-slate-200 text-center">
                                        {p.passed ? (
                                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs uppercase">
                                                <Check size={14} /> Admis
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-red-600 font-bold text-xs uppercase">
                                                <X size={14} /> Échec
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Signature */}
                <div className="mt-auto pt-10 border-t border-slate-200 grid grid-cols-2 gap-12">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-4">Commentaires</p>
                        <div className="h-24 bg-slate-50 border border-slate-200 rounded p-2 italic text-slate-400 text-sm">
                            Session déroulée sans incident. Participation active du groupe.
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase mb-8">Signature Formateur</p>
                        <div className="border-b-2 border-slate-300 w-full mb-2"></div>
                        <p className="text-sm font-medium text-slate-900">Jean Dupont</p>
                        <p className="text-xs text-slate-400">Certifié Safety Pro N°8842</p>
                    </div>
                </div>

                {/* Document Footer */}
                <div className="absolute bottom-4 left-0 w-full text-center">
                    <p className="text-[10px] text-slate-300">Généré par SafeEquip Manager v1.0 • Document confidentiel</p>
                </div>

            </div>
        </div>
    );
}

function UsersCheckIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}
