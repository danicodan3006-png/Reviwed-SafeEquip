"use client";

import React, { useState, useMemo } from 'react';
import {
    FolderOpen, File, Search, Upload, Download, Trash2, Eye,
    Plus, X, ChevronRight, BookOpen, FileText, Video, Image,
    Link2, ExternalLink, Filter, Grid, List, Clock, Star,
    Archive, Settings, Lock
} from 'lucide-react';
import Link from 'next/link';

// --- 1. FOLDER CATEGORIES (based on MMG training categories) ---
const FOLDER_STRUCTURE = [
    {
        id: 'hse',
        name: 'HSE Obligatoire',
        icon: '🛡️',
        color: 'red',
        subfolders: ['Induction', 'Premiers Secours', 'Incendie', 'Environnement']
    },
    {
        id: 'high_risk',
        name: 'Hauts Risques',
        icon: '⚠️',
        color: 'orange',
        subfolders: ['Travail en Hauteur', 'Espaces Confinés', 'LOTO', 'Rigging']
    },
    {
        id: 'electrical',
        name: 'Habilitations Électriques',
        icon: '⚡',
        color: 'yellow',
        subfolders: ['B0-H0', 'B1-B2', 'BR-BC', 'Haute Tension']
    },
    {
        id: 'equipment',
        name: 'Équipements & Conduite',
        icon: '🚜',
        color: 'blue',
        subfolders: ['Véhicules Légers', 'Engins Lourds', 'Grues', 'Chariots']
    },
    {
        id: 'process',
        name: 'Process & Métier',
        icon: '🏭',
        color: 'purple',
        subfolders: ['FAM', 'Flotation', 'Leaching', 'Control Room']
    },
    {
        id: 'leadership',
        name: 'Leadership & Management',
        icon: '👔',
        color: 'indigo',
        subfolders: ['Supervision', 'Team Lead', 'Gestion de Projet']
    },
];

// --- 2. SAMPLE DOCUMENTS ---
const SAMPLE_DOCUMENTS = [
    { id: 'd1', name: 'Manuel Induction Générale v2.4.pdf', type: 'pdf', folder: 'hse', subfolder: 'Induction', size: '2.4 MB', date: '2025-12-15', starred: true, linkedCourse: 'HSE-IND' },
    { id: 'd2', name: 'Procédure Premiers Secours.pdf', type: 'pdf', folder: 'hse', subfolder: 'Premiers Secours', size: '1.8 MB', date: '2025-11-20', starred: false, linkedCourse: 'HSE-PS' },
    { id: 'd3', name: 'Vidéo Extincteur.mp4', type: 'video', folder: 'hse', subfolder: 'Incendie', size: '45 MB', date: '2025-10-05', starred: true, linkedCourse: 'HSE-FEU' },
    { id: 'd4', name: 'Checklist Travail Hauteur.xlsx', type: 'excel', folder: 'high_risk', subfolder: 'Travail en Hauteur', size: '156 KB', date: '2025-12-01', starred: false, linkedCourse: 'HR-HAU' },
    { id: 'd5', name: 'Guide Espace Confiné.pdf', type: 'pdf', folder: 'high_risk', subfolder: 'Espaces Confinés', size: '3.2 MB', date: '2025-09-18', starred: true, linkedCourse: 'HR-CSE' },
    { id: 'd6', name: 'Schéma Électrique B1.pdf', type: 'pdf', folder: 'electrical', subfolder: 'B1-B2', size: '890 KB', date: '2025-11-10', starred: false, linkedCourse: 'ELEC-B1' },
    { id: 'd7', name: 'Manuel Chariot Élévateur.pdf', type: 'pdf', folder: 'equipment', subfolder: 'Chariots', size: '4.1 MB', date: '2025-08-22', starred: false, linkedCourse: 'EQ-CHAR' },
    { id: 'd8', name: 'Vidéo Grue Mobile - Sécurité.mp4', type: 'video', folder: 'equipment', subfolder: 'Grues', size: '128 MB', date: '2025-12-10', starred: true, linkedCourse: 'EQ-GRUE' },
    { id: 'd9', name: 'SOP FAM Operations.pdf', type: 'pdf', folder: 'process', subfolder: 'FAM', size: '5.6 MB', date: '2025-07-15', starred: false, linkedCourse: 'PROC-FAM' },
    { id: 'd10', name: 'Guide Superviseur.pdf', type: 'pdf', folder: 'leadership', subfolder: 'Supervision', size: '2.1 MB', date: '2025-06-01', starred: false, linkedCourse: 'LEAD-SUP' },
];

// --- 3. COURSE CATALOG (for linking) ---
const COURSE_CATALOG = [
    { id: 'HSE-IND', title: 'General Induction' },
    { id: 'HSE-PS', title: 'Premiers Secours' },
    { id: 'HSE-FEU', title: 'Lutte Incendie' },
    { id: 'HR-HAU', title: 'Travail en Hauteur' },
    { id: 'HR-CSE', title: 'Espaces Confinés' },
    { id: 'ELEC-B1', title: 'Habilitation B1' },
    { id: 'EQ-CHAR', title: 'Chariot Élévateur' },
    { id: 'EQ-GRUE', title: 'Grue Mobile' },
    { id: 'PROC-FAM', title: 'FAM Operations' },
    { id: 'LEAD-SUP', title: 'Supervisory Leadership' },
];

export default function LearningLibraryPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFolder, setActiveFolder] = useState<string | null>(null);
    const [activeSubfolder, setActiveSubfolder] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [documents, setDocuments] = useState(SAMPLE_DOCUMENTS);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showLinkModal, setShowLinkModal] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<typeof SAMPLE_DOCUMENTS[0] | null>(null);

    // Filter documents
    const filteredDocuments = useMemo(() => {
        return documents.filter(doc => {
            const matchesSearch = searchTerm.length === 0 ||
                doc.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesFolder = !activeFolder || doc.folder === activeFolder;
            const matchesSubfolder = !activeSubfolder || doc.subfolder === activeSubfolder;
            return matchesSearch && matchesFolder && matchesSubfolder;
        });
    }, [documents, searchTerm, activeFolder, activeSubfolder]);

    // Stats
    const stats = useMemo(() => ({
        totalDocs: documents.length,
        totalSize: documents.reduce((sum, d) => sum + parseFloat(d.size), 0).toFixed(1),
        linkedCourses: documents.filter(d => d.linkedCourse).length,
        starred: documents.filter(d => d.starred).length
    }), [documents]);

    // Get file icon
    const getFileIcon = (type: string) => {
        switch (type) {
            case 'pdf': return <FileText className="text-red-400" size={24} />;
            case 'video': return <Video className="text-purple-400" size={24} />;
            case 'excel': return <File className="text-green-400" size={24} />;
            case 'image': return <Image className="text-blue-400" size={24} />;
            default: return <File className="text-slate-400" size={24} />;
        }
    };

    // Get folder color
    const getFolderColor = (color: string) => {
        const colors: Record<string, string> = {
            red: 'from-red-500 to-rose-600',
            orange: 'from-orange-500 to-amber-600',
            yellow: 'from-yellow-500 to-amber-500',
            blue: 'from-blue-500 to-cyan-600',
            purple: 'from-purple-500 to-violet-600',
            indigo: 'from-indigo-500 to-blue-600',
        };
        return colors[color] || 'from-slate-500 to-slate-600';
    };

    // Toggle star
    const toggleStar = (docId: string) => {
        setDocuments(prev => prev.map(d =>
            d.id === docId ? { ...d, starred: !d.starred } : d
        ));
    };

    // Link document to course
    const linkToCourse = (docId: string, courseId: string) => {
        setDocuments(prev => prev.map(d =>
            d.id === docId ? { ...d, linkedCourse: courseId } : d
        ));
        setShowLinkModal(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            {/* HEADER */}
            <header className="bg-white border-b border-slate-100 px-10 py-6 sticky top-0 z-30">
                <div className="flex justify-between items-center max-w-[1800px] mx-auto">
                    <div className="flex items-center gap-4">
                        <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-3 rounded-2xl shadow-lg">
                            <BookOpen className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Learning Library</h1>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                                Bibliothèque de Formation • {stats.totalDocs} Documents
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-3xl font-black text-[10px] uppercase hover:bg-blue-500 transition shadow-lg"
                        >
                            <Upload size={14} /> Téléverser
                        </button>
                        <Link href="/archive-master" className="inline-flex items-center gap-2 px-5 py-3 bg-slate-100 text-slate-600 rounded-3xl font-black text-[10px] uppercase hover:bg-slate-200 transition">
                            <Archive size={14} /> Archives
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex max-w-[1800px] mx-auto">
                {/* SIDEBAR - Folder Navigation */}
                <aside className="w-72 bg-white border-r border-slate-100 p-6 min-h-[calc(100vh-76px)] sticky top-[76px]">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-4">Catégories</p>

                    {/* All Documents */}
                    <button
                        onClick={() => { setActiveFolder(null); setActiveSubfolder(null); }}
                        className={`w-full p-3 rounded-xl flex items-center gap-3 mb-2 transition ${!activeFolder ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-600'
                            }`}
                    >
                        <FolderOpen size={20} />
                        <span className="font-bold text-sm">Tous les Documents</span>
                        <span className="ml-auto text-xs text-slate-400">{documents.length}</span>
                    </button>

                    {/* Starred */}
                    <button
                        onClick={() => { setActiveFolder(null); setActiveSubfolder(null); }}
                        className="w-full p-3 rounded-xl flex items-center gap-3 mb-4 hover:bg-slate-50 text-slate-600 transition"
                    >
                        <Star size={20} className="text-yellow-500" />
                        <span className="font-bold text-sm">Favoris</span>
                        <span className="ml-auto text-xs text-slate-400">{stats.starred}</span>
                    </button>

                    <div className="h-px bg-slate-100 mb-4" />

                    {/* Folders */}
                    {FOLDER_STRUCTURE.map(folder => (
                        <div key={folder.id} className="mb-2">
                            <button
                                onClick={() => { setActiveFolder(folder.id); setActiveSubfolder(null); }}
                                className={`w-full p-3 rounded-xl flex items-center gap-3 transition ${activeFolder === folder.id
                                        ? 'bg-slate-100 text-slate-900'
                                        : 'hover:bg-slate-50 text-slate-600'
                                    }`}
                            >
                                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getFolderColor(folder.color)} flex items-center justify-center text-sm`}>
                                    {folder.icon}
                                </div>
                                <span className="font-bold text-sm flex-1 text-left">{folder.name}</span>
                                <ChevronRight size={16} className={`transition ${activeFolder === folder.id ? 'rotate-90' : ''}`} />
                            </button>

                            {/* Subfolders */}
                            {activeFolder === folder.id && (
                                <div className="ml-6 mt-2 space-y-1">
                                    {folder.subfolders.map(sub => (
                                        <button
                                            key={sub}
                                            onClick={() => setActiveSubfolder(sub)}
                                            className={`w-full p-2 pl-4 rounded-lg text-left text-sm transition ${activeSubfolder === sub
                                                    ? 'bg-blue-50 text-blue-700 font-bold'
                                                    : 'hover:bg-slate-50 text-slate-500'
                                                }`}
                                        >
                                            {sub}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </aside>

                {/* MAIN CONTENT */}
                <div className="flex-1 p-8">
                    {/* Search & View Controls */}
                    <div className="flex gap-4 mb-6">
                        <div className="relative flex-1 max-w-xl">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Recherche ultra-rapide..."
                                className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl shadow-sm border border-slate-100 font-bold text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-100">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-slate-400 hover:bg-slate-100'}`}
                            >
                                <Grid size={18} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-slate-400 hover:bg-slate-100'}`}
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Breadcrumb */}
                    {(activeFolder || activeSubfolder) && (
                        <div className="flex items-center gap-2 mb-4 text-sm">
                            <button onClick={() => { setActiveFolder(null); setActiveSubfolder(null); }} className="text-blue-600 hover:underline">
                                Tous
                            </button>
                            {activeFolder && (
                                <>
                                    <ChevronRight size={14} className="text-slate-400" />
                                    <button onClick={() => setActiveSubfolder(null)} className="text-blue-600 hover:underline">
                                        {FOLDER_STRUCTURE.find(f => f.id === activeFolder)?.name}
                                    </button>
                                </>
                            )}
                            {activeSubfolder && (
                                <>
                                    <ChevronRight size={14} className="text-slate-400" />
                                    <span className="text-slate-600 font-bold">{activeSubfolder}</span>
                                </>
                            )}
                        </div>
                    )}

                    {/* Documents Grid/List */}
                    {viewMode === 'grid' ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {filteredDocuments.map(doc => (
                                <div
                                    key={doc.id}
                                    className="bg-white rounded-xl border border-slate-100 p-4 hover:shadow-lg transition cursor-pointer group"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center">
                                            {getFileIcon(doc.type)}
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); toggleStar(doc.id); }}
                                            className="p-1"
                                        >
                                            <Star size={16} className={doc.starred ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'} />
                                        </button>
                                    </div>
                                    <p className="font-bold text-slate-800 text-sm truncate mb-1">{doc.name}</p>
                                    <p className="text-[10px] text-slate-400">{doc.size} • {doc.date}</p>

                                    {doc.linkedCourse && (
                                        <div className="mt-2 px-2 py-1 bg-blue-50 rounded-lg inline-flex items-center gap-1">
                                            <Link2 size={10} className="text-blue-500" />
                                            <span className="text-[10px] font-bold text-blue-600">{doc.linkedCourse}</span>
                                        </div>
                                    )}

                                    {/* Hover actions */}
                                    <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                                        <button className="flex-1 p-2 bg-blue-50 rounded-lg text-blue-600 text-[10px] font-bold flex items-center justify-center gap-1">
                                            <Eye size={12} /> Voir
                                        </button>
                                        <button
                                            onClick={() => { setSelectedDoc(doc); setShowLinkModal(true); }}
                                            className="flex-1 p-2 bg-slate-50 rounded-lg text-slate-600 text-[10px] font-bold flex items-center justify-center gap-1"
                                        >
                                            <Link2 size={12} /> Lier
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="text-left px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Document</th>
                                        <th className="text-left px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Catégorie</th>
                                        <th className="text-left px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Taille</th>
                                        <th className="text-left px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Date</th>
                                        <th className="text-left px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Cours Lié</th>
                                        <th className="text-center px-4 py-3 text-[10px] font-black text-slate-400 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredDocuments.map(doc => (
                                        <tr key={doc.id} className="hover:bg-slate-50/50 transition">
                                            <td className="px-4 py-3 flex items-center gap-3">
                                                {getFileIcon(doc.type)}
                                                <span className="font-bold text-slate-800 text-sm">{doc.name}</span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-500">{doc.subfolder}</td>
                                            <td className="px-4 py-3 text-sm text-slate-500">{doc.size}</td>
                                            <td className="px-4 py-3 text-sm text-slate-500">{doc.date}</td>
                                            <td className="px-4 py-3">
                                                {doc.linkedCourse ? (
                                                    <span className="px-2 py-1 bg-blue-50 rounded-lg text-[10px] font-bold text-blue-600">{doc.linkedCourse}</span>
                                                ) : (
                                                    <span className="text-slate-300 text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex justify-center gap-1">
                                                    <button className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition">
                                                        <Eye size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => { setSelectedDoc(doc); setShowLinkModal(true); }}
                                                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition"
                                                    >
                                                        <Link2 size={14} />
                                                    </button>
                                                    <button className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition">
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {filteredDocuments.length === 0 && (
                        <div className="text-center py-16">
                            <FolderOpen size={48} className="mx-auto text-slate-300 mb-4" />
                            <p className="text-slate-400 font-bold">Aucun document trouvé</p>
                        </div>
                    )}
                </div>
            </main>

            {/* LINK TO COURSE MODAL */}
            {showLinkModal && selectedDoc && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-black text-slate-800">Lier au Cours</h3>
                            <button onClick={() => setShowLinkModal(false)} className="p-2 hover:bg-slate-100 rounded-xl">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-slate-500 mb-4">
                                Sélectionnez un cours pour lier: <strong className="text-slate-800">{selectedDoc.name}</strong>
                            </p>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {COURSE_CATALOG.map(course => (
                                    <button
                                        key={course.id}
                                        onClick={() => linkToCourse(selectedDoc.id, course.id)}
                                        className={`w-full p-3 rounded-xl border flex items-center gap-3 transition ${selectedDoc.linkedCourse === course.id
                                                ? 'bg-blue-50 border-blue-500 text-blue-700'
                                                : 'border-slate-100 hover:border-slate-200 text-slate-600'
                                            }`}
                                    >
                                        <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{course.id}</span>
                                        <span className="font-bold text-sm">{course.title}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* UPLOAD MODAL */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-black text-slate-800">Téléverser un Document</h3>
                            <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-slate-100 rounded-xl">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-8">
                            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center hover:border-blue-400 transition cursor-pointer">
                                <Upload size={48} className="mx-auto text-slate-300 mb-4" />
                                <p className="font-bold text-slate-600 mb-2">Glissez vos fichiers ici</p>
                                <p className="text-sm text-slate-400">ou cliquez pour parcourir</p>
                            </div>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={() => setShowUploadModal(false)}
                                    className="flex-1 py-3 text-slate-500 font-bold text-sm"
                                >
                                    Annuler
                                </button>
                                <button className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-500 transition">
                                    Téléverser
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
