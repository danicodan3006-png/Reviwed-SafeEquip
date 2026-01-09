"use client";

import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Users, Plus, Edit, Trash2, XCircle, ChevronLeft, ChevronRight, UserPlus, Settings, Save, CheckCircle, Search, Ticket, AlertCircle } from 'lucide-react';
import { TRAININGS_LIST, TRAINERS_LIST, AGENTS_LIST } from '../../lib/masterData';

// --- TYPES ---
export interface PlanningSession {
    id: number;
    module: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    trainer: string;
    seats: number;
    registered: number;
    status: 'DRAFT' | 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
    attendees: string[];
}

export interface RoutinePattern {
    id: string; title: string; days: number[]; startTime: string; endTime: string; location: string; active: boolean;
}

// --- CONFIGURATION ROUTINES ---
const RECURRING_PATTERNS = [
    { id: 'r1', title: 'Induction Générale', days: [1, 3, 5], startTime: '08:00', endTime: '12:00', location: 'Salle Induction', active: true },
];

// --- MODAL CONFIG ROUTINES ---
const RoutineManagerModal = ({ isOpen, onClose, routines, onSave }: { isOpen: boolean, onClose: () => void, routines: RoutinePattern[], onSave: (r: RoutinePattern[]) => void }) => {
    const [localRoutines, setLocalRoutines] = useState(routines);
    const toggleDay = (rid: string, day: number) => setLocalRoutines(localRoutines.map(r => r.id !== rid ? r : { ...r, days: r.days.includes(day) ? r.days.filter(d => d !== day) : [...r.days, day] }));
    const toggleActive = (id: string) => setLocalRoutines(localRoutines.map(r => r.id === id ? { ...r, active: !r.active } : r));

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl animate-in fade-in zoom-in duration-200">
                <div className="bg-slate-800 text-white px-6 py-4 flex justify-between items-center rounded-t-xl">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Settings size={20} /> Routines (Coordinateur)</h2>
                    <button onClick={onClose}><XCircle size={24} /></button>
                </div>
                <div className="p-6 space-y-4">
                    {localRoutines.map(r => (
                        <div key={r.id} className={`border rounded-lg p-3 flex justify-between items-center ${r.active ? 'bg-white' : 'bg-slate-50 opacity-70'}`}>
                            <div className="flex items-center gap-3">
                                <button onClick={() => toggleActive(r.id)} className={`w-10 h-6 rounded-full p-1 transition ${r.active ? 'bg-green-500' : 'bg-slate-300'}`}><div className={`w-4 h-4 bg-white rounded-full shadow transition ${r.active ? 'translate-x-4' : ''}`}></div></button>
                                <div><div className="font-bold">{r.title}</div><div className="text-xs text-slate-500">{r.startTime}-{r.endTime}</div></div>
                            </div>
                            <div className="flex gap-1">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (<button key={i} onClick={() => toggleDay(r.id, i + 1)} disabled={!r.active} className={`w-6 h-6 text-xs font-bold rounded border ${r.days.includes(i + 1) ? 'bg-blue-600 text-white' : 'bg-white'}`}>{d}</button>))}</div>
                        </div>
                    ))}
                </div>
                <div className="p-4 bg-slate-50 rounded-b-xl flex justify-end"><button onClick={() => { onSave(localRoutines); onClose(); }} className="px-6 py-2 bg-blue-600 text-white font-bold rounded">Enregistrer</button></div>
            </div>
        </div>
    );
};

// --- SMART MODAL ---
const SmartSessionModal = ({
    isOpen, onClose, onSave, onDelete, initialData, startTab = 'INFO'
}: {
    isOpen: boolean; onClose: () => void; onSave: (data: PlanningSession) => void; onDelete: (id: number) => void; initialData: PlanningSession; startTab?: 'INFO' | 'PEOPLE'
}) => {
    const [activeTab, setActiveTab] = useState<'INFO' | 'PEOPLE'>('INFO');
    const [formData, setFormData] = useState<PlanningSession>(initialData);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        setFormData(initialData);
        setActiveTab(startTab);
    }, [initialData, isOpen, startTab]);

    const toggleAttendee = (agentName: string) => {
        let newAttendees = [...formData.attendees];
        if (newAttendees.includes(agentName)) newAttendees = newAttendees.filter(a => a !== agentName);
        else {
            if (newAttendees.length < formData.seats) newAttendees.push(agentName);
            else { alert("Session complète !"); return; }
        }
        setFormData({ ...formData, attendees: newAttendees, registered: newAttendees.length });
    };

    const canEditPeople = formData.status === 'CONFIRMED' || formData.status === 'REQUESTED';
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
                <div className={`${formData.status === 'REQUESTED' ? 'bg-orange-600' : 'bg-slate-800'} text-white px-6 py-4 flex justify-between items-center shrink-0`}>
                    <div>
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            {formData.id === 0 ? <Plus size={20} /> : <Edit size={20} />}
                            {formData.status === 'REQUESTED' ? 'Demande de Formation' : 'Gestion Session'}
                        </h2>
                        <p className="text-xs text-white/80">{formData.date} • {formData.startTime}</p>
                    </div>
                    <button onClick={onClose}><XCircle size={24} /></button>
                </div>

                <div className="flex border-b border-slate-200 bg-slate-50 shrink-0">
                    <button onClick={() => setActiveTab('INFO')} className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 transition ${activeTab === 'INFO' ? 'bg-white text-blue-600 border-t-2 border-blue-600' : 'text-slate-500 hover:bg-slate-100'}`}><Clock size={16} /> Paramètres</button>
                    <button onClick={() => setActiveTab('PEOPLE')} disabled={!canEditPeople} className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 transition ${activeTab === 'PEOPLE' ? 'bg-white text-green-600 border-t-2 border-green-600' : 'text-slate-500 hover:bg-slate-100'} ${!canEditPeople ? 'opacity-50 cursor-not-allowed' : ''}`}><Users size={16} /> Participants ({formData.registered}/{formData.seats})</button>
                </div>

                <div className="p-6 overflow-y-auto bg-slate-50/50 flex-1">
                    {activeTab === 'INFO' && (
                        <div className="space-y-4 animate-in slide-in-from-left-4 fade-in">
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Module</label><select className="w-full p-2.5 border rounded-lg bg-white" value={formData.module} onChange={e => setFormData({ ...formData, module: e.target.value })}><option value="">-- Choisir --</option>{TRAININGS_LIST.map(t => <option key={t.id} value={t.title}>{t.title}</option>)}</select></div>
                                <div><label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Formateur</label><select className="w-full p-2.5 border rounded-lg bg-white" value={formData.trainer} onChange={e => setFormData({ ...formData, trainer: e.target.value })}><option value="">-- A définir --</option>{TRAINERS_LIST.map(tr => <option key={tr.id} value={tr.name}>{tr.name}</option>)}</select></div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 bg-white p-3 rounded border">
                                <div><label className="text-xs font-bold text-slate-500 uppercase block">Date</label><input type="date" className="w-full p-1 text-sm border-none focus:ring-0" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} /></div>
                                <div><label className="text-xs font-bold text-slate-500 uppercase block">Début</label><input type="time" className="w-full p-1 text-sm border-none focus:ring-0" value={formData.startTime} onChange={e => setFormData({ ...formData, startTime: e.target.value })} /></div>
                                <div><label className="text-xs font-bold text-slate-500 uppercase block">Fin</label><input type="time" className="w-full p-1 text-sm border-none focus:ring-0" value={formData.endTime} onChange={e => setFormData({ ...formData, endTime: e.target.value })} /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Lieu</label><input type="text" className="w-full p-2 border rounded" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} /></div>
                                <div><label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Capacité</label><input type="number" className="w-full p-2 border rounded" value={formData.seats} onChange={e => setFormData({ ...formData, seats: parseInt(e.target.value) })} /></div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Statut</label>
                                <div className="grid grid-cols-5 gap-1">
                                    {['REQUESTED', 'DRAFT', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
                                        <button key={st} type="button" onClick={() => setFormData({ ...formData, status: st as any })}
                                            className={`text-[10px] py-2 rounded font-bold border ${formData.status === st
                                                ? (st === 'CONFIRMED' ? 'bg-green-600 text-white' : st === 'REQUESTED' ? 'bg-orange-500 text-white' : 'bg-slate-700 text-white')
                                                : 'bg-white text-slate-500'}`}>
                                            {st === 'DRAFT' ? 'BROUILLON' : st === 'CONFIRMED' ? 'CONFIRMÉ' : st === 'REQUESTED' ? 'DEMANDE' : st === 'COMPLETED' ? 'TERMINÉ' : 'ANNULÉ'}
                                        </button>
                                    ))}
                                </div>
                                {formData.status === 'REQUESTED' && (
                                    <div className="mt-2 bg-orange-50 text-orange-800 text-xs p-2 rounded flex items-center gap-2">
                                        <AlertCircle size={14} /> Cette session est une demande. Le coordinateur devra la valider.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {activeTab === 'PEOPLE' && (
                        <div className="h-full flex flex-col animate-in slide-in-from-right-4 fade-in">
                            <div className="relative mb-4"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Ajouter un participant..." className="w-full pl-10 pr-4 py-3 border rounded shadow-sm outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                            <div className="flex-1 grid grid-cols-2 gap-4 min-h-[300px]">
                                <div className="border rounded bg-white flex flex-col overflow-hidden"><div className="bg-slate-100 px-3 py-2 text-xs font-bold uppercase">Disponibles</div><div className="overflow-y-auto p-2 space-y-1 h-60">{AGENTS_LIST.filter(a => a.fullName.toLowerCase().includes(searchTerm.toLowerCase())).map(agent => { const isSelected = formData.attendees.includes(agent.fullName); return (<button key={agent.id} onClick={() => !isSelected && toggleAttendee(agent.fullName)} disabled={isSelected} className={`w-full text-left px-3 py-2 text-sm rounded flex justify-between transition ${isSelected ? 'opacity-50' : 'hover:bg-green-50'}`}><span>{agent.fullName}</span>{isSelected ? <CheckCircle size={14} /> : <Plus size={14} />}</button>); })}</div></div>
                                <div className="border rounded bg-green-50 flex flex-col overflow-hidden"><div className="bg-green-100 px-3 py-2 text-xs font-bold text-green-800 uppercase flex justify-between"><span>Inscrits</span><span>{formData.attendees.length}/{formData.seats}</span></div><div className="overflow-y-auto p-2 space-y-1 h-60">{formData.attendees.map((name, idx) => (<div key={idx} className="bg-white px-3 py-2 rounded text-sm shadow-sm flex justify-between items-center"><span className="font-medium">{name}</span><button onClick={() => toggleAttendee(name)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button></div>))}</div></div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 border-t bg-slate-50 flex justify-between items-center shrink-0">
                    <div>{formData.id !== 0 && (<button type="button" onClick={() => onDelete(formData.id)} className="px-3 py-2 text-red-600 hover:bg-red-50 rounded flex items-center gap-2 text-sm font-medium"><Trash2 size={16} /> Supprimer</button>)}</div>
                    <button onClick={() => onSave(formData)} className="px-8 py-2 bg-blue-600 text-white font-bold rounded shadow-lg hover:bg-blue-700 flex items-center gap-2"><Save size={18} /> Enregistrer</button>
                </div>
            </div>
        </div>
    );
};

// --- PAGE PRINCIPALE ---
export default function PlanningPage() {
    const [sessions, setSessions] = useState<PlanningSession[]>([
        { id: 1, date: '2026-02-15', startTime: '08:00', endTime: '12:00', module: 'Induction Générale', trainer: 'Patrick Mukendi', location: 'Salle 1', seats: 20, registered: 18, status: 'CONFIRMED', attendees: [] }
    ]);
    const [routines, setRoutines] = useState<RoutinePattern[]>(RECURRING_PATTERNS);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRoutineModalOpen, setIsRoutineModalOpen] = useState(false);
    const [selectedSession, setSelectedSession] = useState<PlanningSession | undefined>(undefined);
    const [modalTab, setModalTab] = useState<'INFO' | 'PEOPLE'>('INFO');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hoveredSession, setHoveredSession] = useState<{ data: any, x: number, y: number } | null>(null);

    // ACTIONS
    const handlePlanClick = (day: number) => {
        const dStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
        setSelectedSession({ id: 0, module: '', date: dStr, startTime: '08:00', endTime: '16:00', location: 'Salle 1', trainer: '', seats: 12, registered: 0, status: 'DRAFT', attendees: [] });
        setModalTab('INFO');
        setIsModalOpen(true);
    };

    const handleRequestClick = (day: number) => {
        const dStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
        setSelectedSession({ id: 0, module: '', date: dStr, startTime: '09:00', endTime: '15:00', location: 'Salle à définir', trainer: '', seats: 10, registered: 0, status: 'REQUESTED', attendees: [] });
        setModalTab('PEOPLE');
        setIsModalOpen(true);
    };

    const handleEditSession = (session: PlanningSession) => { setSelectedSession(session); setModalTab('INFO'); setIsModalOpen(true); setHoveredSession(null); };
    const handleReserveSession = (session: PlanningSession) => { setSelectedSession(session); setModalTab('PEOPLE'); setIsModalOpen(true); setHoveredSession(null); };

    const handleSave = (data: PlanningSession) => {
        if (data.id === 0) setSessions([...sessions, { ...data, id: Date.now() }]);
        else setSessions(sessions.map(s => s.id === data.id ? data : s));
        setIsModalOpen(false);
    };
    const handleDelete = (id: number) => { if (confirm("Supprimer ?")) { setSessions(sessions.filter(s => s.id !== id)); setIsModalOpen(false); } };

    // HELPERS
    const getDaysInMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const getFirstDay = (d: Date) => { const x = new Date(d.getFullYear(), d.getMonth(), 1).getDay(); return x === 0 ? 6 : x - 1; };
    const changeMonth = (v: number) => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + v, 1));

    const getEventsForDay = (day: number) => {
        const dStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
        const dayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).getDay();
        const events: any[] = [];

        routines.filter(r => r.active).forEach(p => { if (p.days.includes(dayOfWeek)) events.push({ ...p, isRec: true, color: 'bg-purple-50 text-purple-700 border-purple-200' }); });

        const daySessions = sessions.filter(s => s.date === dStr).sort((a, b) => a.startTime.localeCompare(b.startTime));
        daySessions.forEach(s => {
            events.push({
                ...s, isRec: false,
                color: s.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-700 border-blue-200' : s.status === 'REQUESTED' ? 'bg-orange-100 text-orange-700 border-orange-200' : s.status === 'DRAFT' ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-red-50 text-red-500 border-red-100'
            });
        });
        return events;
    };

    return (
        <div className="p-6 space-y-6 bg-slate-50 min-h-screen relative">

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2"><CalendarIcon className="text-blue-600" /> Planification</h1>
                    <p className="text-slate-500">Planifier (coordinateur) ou Demander (utilisateur)</p>
                </div>
                <button onClick={() => setIsRoutineModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded shadow hover:bg-slate-800">
                    <Settings size={18} /> Routines
                </button>
            </div>

            <div className="bg-white rounded-xl shadow border border-slate-200">
                <div className="flex justify-between p-4 border-b">
                    <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft /></button>
                    <h2 className="text-lg font-bold capitalize">{currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2>
                    <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-100 rounded-full"><ChevronRight /></button>
                </div>

                <div className="grid grid-cols-7 text-center bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase py-2">
                    {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => <div key={d}>{d}</div>)}
                </div>

                <div className="grid grid-cols-7 bg-slate-200 gap-px border-b select-none">
                    {Array.from({ length: getFirstDay(currentDate) }).map((_, i) => <div key={`e-${i}`} className="bg-white h-32 md:h-40 opacity-50"></div>)}
                    {Array.from({ length: getDaysInMonth(currentDate) }).map((_, i) => {
                        const day = i + 1;
                        const evts = getEventsForDay(day);
                        const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear();

                        return (
                            <div
                                key={day}
                                className={`bg-white h-32 md:h-40 p-1 overflow-y-auto hover:bg-blue-50/30 transition group relative ${isToday ? 'bg-blue-50' : ''}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-sm font-bold ml-1 ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>{day}</span>

                                    {/* BOUTONS DUAL ACTION AU SURVOL */}
                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1 m-1 transition">
                                        <button onClick={() => handlePlanClick(day)} className="p-1 bg-blue-500 text-white rounded text-[9px] font-bold hover:bg-blue-600" title="Planifier (Admin)"><Plus size={12} /></button>
                                        <button onClick={() => handleRequestClick(day)} className="p-1 bg-orange-500 text-white rounded text-[9px] font-bold hover:bg-orange-600" title="Demander (User)"><Ticket size={12} /></button>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    {evts.map((e: any) => (
                                        <div
                                            key={e.id}
                                            onMouseEnter={(evt) => { if (!e.isRec) setHoveredSession({ data: e, x: evt.clientX, y: evt.clientY }); }}
                                            onMouseLeave={() => setHoveredSession(null)}
                                            className={`text-[10px] px-1.5 py-1 rounded border leading-tight truncate ${e.isRec ? 'cursor-default opacity-70' : 'cursor-pointer hover:brightness-95 shadow-sm'} ${e.color}`}
                                        >
                                            <div className="flex items-center justify-between gap-1">
                                                <span className="font-mono opacity-80 text-[9px]">{e.startTime}</span>
                                                <span className="font-bold truncate flex-1">{e.module || e.title}</span>
                                                {!e.isRec && (
                                                    <div className="flex gap-0.5 ml-auto">
                                                        <button onClick={(evt) => { evt.stopPropagation(); handleEditSession(e); }} className="opacity-0 hover:opacity-100 p-0.5 bg-white/80 rounded" title="Modifier"><Edit size={10} /></button>
                                                        <button onClick={(evt) => { evt.stopPropagation(); handleReserveSession(e); }} className="opacity-0 hover:opacity-100 p-0.5 bg-white/80 rounded" title="Réserver"><UserPlus size={10} /></button>
                                                    </div>
                                                )}
                                            </div>
                                            {e.status === 'CONFIRMED' && !e.isRec && (
                                                <div className={`text-[9px] font-bold mt-0.5 ${e.registered >= e.seats ? 'text-red-600' : 'text-blue-600'}`}>
                                                    {e.registered}/{e.seats}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* TOOLTIP */}
            {hoveredSession && (
                <div
                    className="fixed z-50 bg-slate-800 text-white text-xs p-3 rounded-lg shadow-xl pointer-events-none animate-in fade-in zoom-in duration-150 w-64"
                    style={{ top: hoveredSession.y + 10, left: hoveredSession.x + 10 }}
                >
                    <div className="font-bold text-sm mb-1 text-blue-200">{hoveredSession.data.module}</div>
                    <div className="space-y-1 text-slate-300">
                        <div className="flex items-center gap-2"><Clock size={12} /> {hoveredSession.data.startTime} - {hoveredSession.data.endTime}</div>
                        <div className="flex items-center gap-2"><Users size={12} /> {hoveredSession.data.trainer || 'À définir'}</div>
                        <div className="flex items-center gap-2"><MapPin size={12} /> {hoveredSession.data.location}</div>
                        <div className="mt-2 pt-2 border-t border-slate-600 flex justify-between">
                            <span>Inscrits:</span>
                            <span className={`font-bold ${hoveredSession.data.registered >= hoveredSession.data.seats ? 'text-red-400' : 'text-green-400'}`}>
                                {hoveredSession.data.registered} / {hoveredSession.data.seats}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {selectedSession && (
                <SmartSessionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                    onDelete={handleDelete}
                    initialData={selectedSession}
                    startTab={modalTab}
                />
            )}

            <RoutineManagerModal
                isOpen={isRoutineModalOpen}
                onClose={() => setIsRoutineModalOpen(false)}
                routines={routines}
                onSave={setRoutines}
            />

        </div>
    );
}
