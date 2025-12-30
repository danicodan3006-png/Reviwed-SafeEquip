"use client";

import { useState } from 'react';
import { Plus, Search, Filter, Calendar, Users, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { sessions, Session } from '@/lib/mockData';
import NewSessionModal from '@/components/NewSessionModal';

export default function FormationsPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sessionsList, setSessionsList] = useState<Session[]>(sessions);

    const handleAddSession = (data: { title: string; date: string; instructor: string }) => {
        const newSession: Session = {
            id: String(sessionsList.length + 1),
            title: data.title,
            date: data.date,
            instructor: data.instructor,
            participants: 0,
            status: 'Planifié',
            type: 'Formation' // Default type
        };
        setSessionsList([...sessionsList, newSession]);
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <NewSessionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleAddSession}
            />

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Gestion des Formations</h1>
                    <p className="text-sm text-slate-500 mt-1">Gérez le planning et le suivi des sessions de formation.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm font-medium"
                >
                    <Plus size={20} />
                    Nouvelle Session
                </button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Rechercher une formation..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900 placeholder:text-slate-400"
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors font-medium">
                    <Filter size={20} />
                    Filtres
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                                <th className="px-6 py-4">Module</th>
                                <th className="px-6 py-4">Date & Heure</th>
                                <th className="px-6 py-4">Instructeur</th>
                                <th className="px-6 py-4 text-center">Participants</th>
                                <th className="px-6 py-4">Statut</th>
                                <th className="px-6 py-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sessionsList.map((session) => (
                                <tr key={session.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900">{session.title}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">{session.type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <Calendar size={16} className="text-slate-400" />
                                            {new Date(session.date).toLocaleDateString('fr-FR')}
                                        </div>
                                        <div className="text-xs text-slate-500 ml-6 mt-0.5">
                                            {new Date(session.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-medium">
                                                {session.instructor.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <span className="text-slate-700">{session.instructor}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-sm font-medium">
                                            <Users size={14} />
                                            {session.participants}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border
                      ${['Terminé', 'Réussi'].includes(session.status) ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                ['Planifié', 'En cours'].includes(session.status) ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                    'bg-slate-50 text-slate-700 border-slate-200'}`}>
                                            {['Terminé', 'Réussi'].includes(session.status) && <CheckCircle size={12} />}
                                            {session.status === 'Planifié' && <Clock size={12} />}
                                            {session.status === 'En cours' && <Users size={12} />}
                                            {session.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link href="/formations/1" className="text-indigo-600 hover:text-indigo-900 font-medium text-sm text-nowrap">Voir Détails</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Empty State / Pagination Placeholder */}
                {sessionsList.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        Aucune session trouvée.
                    </div>
                )}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-sm text-slate-500">
                    <span>Affichage de 1 à {sessionsList.length} sur {sessionsList.length} résultats</span>
                    <div className="flex gap-2">
                        <button disabled className="px-3 py-1 border border-slate-200 rounded bg-white opacity-50 cursor-not-allowed">Précédent</button>
                        <button disabled className="px-3 py-1 border border-slate-200 rounded bg-white opacity-50 cursor-not-allowed">Suivant</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
