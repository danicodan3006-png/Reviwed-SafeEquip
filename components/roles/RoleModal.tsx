/**
 * RoleModal Component
 * 
 * Modal for creating and editing custom roles.
 * Allows selection of access level and permission matrix.
 */

"use client";

import { useState, useEffect } from 'react';
import { X, Check, Shield } from 'lucide-react';
import { AccessLevel } from '@prisma/client';

interface Permission {
    id: string;
    code: string;
    category: string;
    description: string;
}

interface RoleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (role: RoleFormData) => Promise<void>;
    existingRole?: {
        id: string;
        title: string;
        description: string | null;
        accessLevel: AccessLevel;
    } | null;
    permissions: Permission[];
    companyId: string;
}

interface RoleFormData {
    title: string;
    description: string;
    accessLevel: AccessLevel;
    permissionIds: string[];
}

// Permission categories
const PERMISSION_CATEGORIES = [
    'attendance',
    'users',
    'training',
    'vme',
    'permit',
    'incident',
    'reports',
    'company',
    'roles',
];

export default function RoleModal({
    isOpen,
    onClose,
    onSave,
    existingRole,
    permissions,
    companyId,
}: RoleModalProps) {
    const [formData, setFormData] = useState<RoleFormData>({
        title: '',
        description: '',
        accessLevel: 'LEVEL_6B',
        permissionIds: [],
    });
    const [loading, setLoading] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    useEffect(() => {
        if (existingRole) {
            setFormData({
                title: existingRole.title,
                description: existingRole.description || '',
                accessLevel: existingRole.accessLevel,
                permissionIds: [],
            });
        } else {
            setFormData({
                title: '',
                description: '',
                accessLevel: 'LEVEL_6B',
                permissionIds: [],
            });
        }
    }, [existingRole]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave(formData);
            onClose();
        } catch (error) {
            console.error('Error saving role:', error);
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = (permissionId: string) => {
        setFormData(prev => ({
            ...prev,
            permissionIds: prev.permissionIds.includes(permissionId)
                ? prev.permissionIds.filter(id => id !== permissionId)
                : [...prev.permissionIds, permissionId],
        }));
    };

    const toggleAllInCategory = (category: string) => {
        const categoryPerms = permissions
            .filter(p => p.category === category)
            .map(p => p.id);

        const allSelected = categoryPerms.every(id =>
            formData.permissionIds.includes(id)
        );

        if (allSelected) {
            // Deselect all in category
            setFormData(prev => ({
                ...prev,
                permissionIds: prev.permissionIds.filter(
                    id => !categoryPerms.includes(id)
                ),
            }));
        } else {
            // Select all in category
            setFormData(prev => ({
                ...prev,
                permissionIds: [
                    ...prev.permissionIds,
                    ...categoryPerms.filter(id => !prev.permissionIds.includes(id)),
                ],
            }));
        }
    };

    const getPermissionsByCategory = (category: string) => {
        return permissions.filter(p => p.category === category);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                            <Shield className="text-white" size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-white">
                                {existingRole ? 'Modifier le Rôle' : 'Créer un Nouveau Rôle'}
                            </h2>
                            <p className="text-sm text-slate-400">
                                Définissez le titre, niveau et permissions
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
                    <div className="p-6 space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2">
                                Titre du Rôle *
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData(prev => ({ ...prev, title: e.target.value }))
                                }
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                                placeholder="Ex: Chef d'Équipe, Responsable HSE..."
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData(prev => ({ ...prev, description: e.target.value }))
                                }
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none resize-none"
                                placeholder="Décrivez les responsabilités de ce rôle..."
                                rows={3}
                            />
                        </div>

                        {/* Access Level */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2">
                                Niveau d'Accès *
                            </label>
                            <select
                                value={formData.accessLevel}
                                onChange={(e) =>
                                    setFormData(prev => ({
                                        ...prev,
                                        accessLevel: e.target.value as AccessLevel,
                                    }))
                                }
                                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                                required
                            >
                                <option value="LEVEL_1A">LEVEL_1A - Executive (Directeur Général)</option>
                                <option value="LEVEL_1B">LEVEL_1B - Executive (Directeur de Site)</option>
                                <option value="LEVEL_2A">LEVEL_2A - Management (Chef de Département)</option>
                                <option value="LEVEL_2B">LEVEL_2B - Management (Responsable Service)</option>
                                <option value="LEVEL_3A">LEVEL_3A - Operations (Chef de Section)</option>
                                <option value="LEVEL_3B">LEVEL_3B - Operations (Coordinateur)</option>
                                <option value="LEVEL_4A">LEVEL_4A - Supervision (Superviseur Senior)</option>
                                <option value="LEVEL_4B">LEVEL_4B - Supervision (Superviseur)</option>
                                <option value="LEVEL_5A">LEVEL_5A - Technical (Spécialiste Technique)</option>
                                <option value="LEVEL_5B">LEVEL_5B - Technical (Technicien Senior)</option>
                                <option value="LEVEL_6A">LEVEL_6A - Operational (Opérateur Qualifié)</option>
                                <option value="LEVEL_6B">LEVEL_6B - Operational (Assistant)</option>
                            </select>
                            <p className="mt-2 text-xs text-slate-400">
                                Le niveau d'accès détermine les permissions par défaut attribuées
                            </p>
                        </div>

                        {/* Permission Matrix */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-3">
                                Permissions Personnalisées (Optionnel)
                            </label>
                            <div className="bg-slate-900/30 border border-slate-700 rounded-xl p-4">
                                {/* Category Tabs */}
                                <div className="flex flex-wrap gap-2 mb-4 pb-4 border-b border-slate-700">
                                    {PERMISSION_CATEGORIES.map(category => {
                                        const categoryPerms = getPermissionsByCategory(category);
                                        const selectedCount = categoryPerms.filter(p =>
                                            formData.permissionIds.includes(p.id)
                                        ).length;

                                        return (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedCategory(
                                                        selectedCategory === category ? null : category
                                                    )
                                                }
                                                className={`px-3 py-2 rounded-lg text-xs font-bold transition ${selectedCategory === category
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                                    }`}
                                            >
                                                {category}
                                                {selectedCount > 0 && (
                                                    <span className="ml-1.5 px-1.5 py-0.5 bg-blue-500 text-white rounded text-[10px]">
                                                        {selectedCount}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Permission List */}
                                {selectedCategory && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between mb-3">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                {selectedCategory}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => toggleAllInCategory(selectedCategory)}
                                                className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                                            >
                                                Tout {' '}
                                                {getPermissionsByCategory(selectedCategory).every(p =>
                                                    formData.permissionIds.includes(p.id)
                                                )
                                                    ? 'désélectionner'
                                                    : 'sélectionner'}
                                            </button>
                                        </div>
                                        {getPermissionsByCategory(selectedCategory).map(permission => (
                                            <label
                                                key={permission.id}
                                                className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 cursor-pointer transition"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={formData.permissionIds.includes(
                                                        permission.id
                                                    )}
                                                    onChange={() => togglePermission(permission.id)}
                                                    className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500 focus:ring-2"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-white">
                                                        {permission.code}
                                                    </p>
                                                    <p className="text-xs text-slate-400">
                                                        {permission.description}
                                                    </p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                )}

                                {!selectedCategory && (
                                    <p className="text-center text-sm text-slate-400 py-8">
                                        Sélectionnez une catégorie pour voir les permissions
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-700 bg-slate-900/50">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition font-medium"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Enregistrement...' : existingRole ? 'Mettre à Jour' : 'Créer le Rôle'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
