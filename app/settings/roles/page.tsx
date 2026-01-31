"use client";

import { useState, useEffect } from 'react';
import { Shield, Plus, Users, Edit, Trash2, Crown, ChevronRight } from 'lucide-react';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { AccessLevel } from '@prisma/client';
import RoleModal from '@/components/roles/RoleModal';

interface Permission {
    id: string;
    code: string;
    category: string;
    description: string;
}

interface CustomRole {
    id: string;
    title: string;
    accessLevel: AccessLevel;
    description: string | null;
    isDefault: boolean;
    _count?: {
        users: number;
    };
}

// Access level metadata
const ACCESS_LEVEL_INFO: Record<AccessLevel, { label: string; color: string; badge: string }> = {
    LEVEL_1A: { label: 'Executive', color: 'from-purple-600 to-indigo-600', badge: 'bg-purple-500' },
    LEVEL_1B: { label: 'Executive', color: 'from-purple-600 to-indigo-600', badge: 'bg-purple-500' },
    LEVEL_2A: { label: 'Management', color: 'from-blue-600 to-cyan-600', badge: 'bg-blue-500' },
    LEVEL_2B: { label: 'Management', color: 'from-blue-600 to-cyan-600', badge: 'bg-blue-500' },
    LEVEL_3A: { label: 'Operations', color: 'from-cyan-600 to-teal-600', badge: 'bg-cyan-500' },
    LEVEL_3B: { label: 'Operations', color: 'from-cyan-600 to-teal-600', badge: 'bg-cyan-500' },
    LEVEL_4A: { label: 'Supervision', color: 'from-teal-600 to-green-600', badge: 'bg-teal-500' },
    LEVEL_4B: { label: 'Supervision', color: 'from-teal-600 to-green-600', badge: 'bg-teal-500' },
    LEVEL_5A: { label: 'Technical', color: 'from-green-600 to-emerald-600', badge: 'bg-green-500' },
    LEVEL_5B: { label: 'Technical', color: 'from-green-600 to-emerald-600', badge: 'bg-green-500' },
    LEVEL_6A: { label: 'Operational', color: 'from-yellow-600 to-orange-600', badge: 'bg-yellow-500' },
    LEVEL_6B: { label: 'Operational', color: 'from-yellow-600 to-orange-600', badge: 'bg-yellow-500' },
};

export default function RolesManagementPage() {
    const [roles, setRoles] = useState<CustomRole[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingRole, setEditingRole] = useState<CustomRole | null>(null);

    const { session, hasPermission } = usePermissions();
    const companyId = session?.companyId;

    // Check permissions
    const canManageRoles = hasPermission('roles.create') || hasPermission('roles.update');

    useEffect(() => {
        if (companyId) {
            loadRoles();
            loadPermissions();
        }
    }, [companyId]);

    const loadRoles = async () => {
        try {
            const response = await fetch(`/api/roles/list?companyId=${companyId}`);
            const data = await response.json();
            if (data.success) {
                setRoles(data.roles);
            }
        } catch (error) {
            console.error('Error loading roles:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadPermissions = async () => {
        try {
            const response = await fetch('/api/permissions/list');
            const data = await response.json();
            if (data.success) {
                setPermissions(data.permissions);
            }
        } catch (error) {
            console.error('Error loading permissions:', error);
        }
    };

    const handleCreateRole = async (roleData: any) => {
        try {
            const response = await fetch('/api/roles/list', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...roleData,
                    companyId,
                }),
            });
            const data = await response.json();
            if (data.success) {
                await loadRoles();
                setShowCreateModal(false);
            }
        } catch (error) {
            console.error('Error creating role:', error);
        }
    };

    const handleEditRole = async (roleData: any) => {
        if (!editingRole) return;
        try {
            const response = await fetch('/api/roles/update', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: editingRole.id,
                    ...roleData,
                }),
            });
            const data = await response.json();
            if (data.success) {
                await loadRoles();
                setEditingRole(null);
            }
        } catch (error) {
            console.error('Error updating role:', error);
        }
    };

    const handleDeleteRole = async (roleId: string) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce rôle ?')) return;
        try {
            const response = await fetch('/api/roles/delete', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: roleId }),
            });
            const data = await response.json();
            if (data.success) {
                await loadRoles();
            }
        } catch (error) {
            console.error('Error deleting role:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 ml-72">
                <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8" style={{ marginLeft: '288px' }}>
            {/* Centered Container */}
            <div className="max-w-7xl mx-auto px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                                <Shield className="text-white" size={24} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-white">Gestion des Rôles</h1>
                                <p className="text-slate-400 text-sm">
                                    Gérez les rôles et permissions pour {session?.companyName}
                                </p>
                            </div>
                        </div>

                        {canManageRoles && (
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-200 font-bold"
                            >
                                <Plus size={20} />
                                Créer un Rôle
                            </button>
                        )}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <Shield className="text-blue-400" size={20} />
                                <div>
                                    <p className="text-2xl font-black text-white">{roles.length}</p>
                                    <p className="text-xs text-slate-400">Rôles Totaux</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <Crown className="text-amber-400" size={20} />
                                <div>
                                    <p className="text-2xl font-black text-white">
                                        {roles.filter(r => r.isDefault).length}
                                    </p>
                                    <p className="text-xs text-slate-400">Rôles par Défaut</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4">
                            <div className="flex items-center gap-3">
                                <Users className="text-green-400" size={20} />
                                <div>
                                    <p className="text-2xl font-black text-white">
                                        {roles.reduce((sum, r) => sum + (r._count?.users || 0), 0)}
                                    </p>
                                    <p className="text-xs text-slate-400">Utilisateurs Assignés</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Roles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {roles.map((role) => (
                        <RoleCard
                            key={role.id}
                            role={role}
                            canManage={canManageRoles}
                            onEdit={() => setEditingRole(role)}
                            onDelete={() => handleDeleteRole(role.id)}
                        />
                    ))}
                </div>

                {/* Empty state */}
                {roles.length === 0 && (
                    <div className="text-center py-16">
                        <Shield className="mx-auto text-slate-600 mb-4" size={48} />
                        <h3 className="text-xl font-bold text-slate-400 mb-2">Aucun rôle</h3>
                        <p className="text-slate-500">Créez votre premier rôle pour commencer</p>
                    </div>
                )}

                {/* Create Modal */}
                <RoleModal
                    isOpen={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onSave={handleCreateRole}
                    permissions={permissions}
                    companyId={companyId || ''}
                />

                {/* Edit Modal */}
                <RoleModal
                    isOpen={!!editingRole}
                    onClose={() => setEditingRole(null)}
                    onSave={handleEditRole}
                    existingRole={editingRole}
                    permissions={permissions}
                    companyId={companyId || ''}
                />
            </div> {/* End centered container */}
        </div>
    );
}

// RoleCard Component
function RoleCard({
    role,
    canManage,
    onEdit,
    onDelete,
}: {
    role: CustomRole;
    canManage: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const levelInfo = ACCESS_LEVEL_INFO[role.accessLevel];

    return (
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 hover:border-blue-500/50 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-white">{role.title}</h3>
                        {role.isDefault && (
                            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-xs font-bold rounded">
                                DEFAULT
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2">
                        {role.description || 'Aucune description'}
                    </p>
                </div>

                {/* Actions */}
                {canManage && !role.isDefault && (
                    <div className="flex gap-1">
                        <button
                            onClick={onEdit}
                            className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition"
                        >
                            <Edit size={16} />
                        </button>
                        <button
                            onClick={onDelete}
                            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                )}
            </div>

            {/* Access Level Badge */}
            <div className={`bg-gradient-to-r ${levelInfo.color} rounded-lg p-3 mb-4`}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-white/70 font-medium">Niveau d'Accès</p>
                        <p className="text-sm font-black text-white">{role.accessLevel}</p>
                    </div>
                    <div className={`${levelInfo.badge} px-3 py-1 rounded-full`}>
                        <p className="text-xs font-black text-white">{levelInfo.label}</p>
                    </div>
                </div>
            </div>

            {/* Users Count */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                <div className="flex items-center gap-2">
                    <Users className="text-slate-400" size={16} />
                    <span className="text-sm text-slate-400">
                        {role._count?.users || 0} utilisateur{(role._count?.users || 0) > 1 ? 's' : ''}
                    </span>
                </div>
                <button className="text-blue-400 hover:text-blue-300 transition">
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
