"use client";

import { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Shield, Mail, Calendar, CheckSquare, Square } from 'lucide-react';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { AccessLevel } from '@prisma/client';

interface CustomRole {
    id: string;
    title: string;
    accessLevel: AccessLevel;
    description: string | null;
}

interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    avatar: string | null;
    customRole: CustomRole | null;
    customRoleId: string | null;
    emailVerified: Date | null;
    lastLogin: Date | null;
    createdAt: Date;
}

// Access level colors (same as roles page)
const ACCESS_LEVEL_COLORS: Record<AccessLevel, string> = {
    LEVEL_1A: 'bg-purple-500',
    LEVEL_1B: 'bg-purple-500',
    LEVEL_2A: 'bg-blue-500',
    LEVEL_2B: 'bg-blue-500',
    LEVEL_3A: 'bg-cyan-500',
    LEVEL_3B: 'bg-cyan-500',
    LEVEL_4A: 'bg-teal-500',
    LEVEL_4B: 'bg-teal-500',
    LEVEL_5A: 'bg-green-500',
    LEVEL_5B: 'bg-green-500',
    LEVEL_6A: 'bg-yellow-500',
    LEVEL_6B: 'bg-yellow-500',
};

export default function UsersManagementPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<CustomRole[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
    const [bulkRoleId, setBulkRoleId] = useState<string>('');

    const { session, hasPermission } = usePermissions();
    const companyId = session?.user?.companyId;

    // Check permissions
    const canView = hasPermission('users.view');
    const canManage = hasPermission('users.manage');

    // Fetch users and roles
    useEffect(() => {
        if (!companyId || !canView) return;

        async function fetchData() {
            try {
                setLoading(true);

                // Fetch users
                const usersRes = await fetch(`/api/users/list?companyId=${companyId}`);
                const usersData = await usersRes.json();

                if (usersData.success) {
                    setUsers(usersData.users);
                }

                // Fetch roles
                const rolesRes = await fetch(`/api/roles/list?companyId=${companyId}`);
                const rolesData = await rolesRes.json();

                if (rolesData.success) {
                    setRoles(rolesData.roles);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [companyId, canView]);

    // Filter users by search query
    const filteredUsers = users.filter(user => {
        const query = searchQuery.toLowerCase();
        return (
            user.firstName.toLowerCase().includes(query) ||
            user.lastName.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.customRole?.title.toLowerCase().includes(query)
        );
    });

    // Toggle user selection
    const toggleUserSelection = (userId: string) => {
        const newSelected = new Set(selectedUsers);
        if (newSelected.has(userId)) {
            newSelected.delete(userId);
        } else {
            newSelected.add(userId);
        }
        setSelectedUsers(newSelected);
    };

    // Select all/none
    const toggleSelectAll = () => {
        if (selectedUsers.size === filteredUsers.length) {
            setSelectedUsers(new Set());
        } else {
            setSelectedUsers(new Set(filteredUsers.map(u => u.id)));
        }
    };

    // Assign role to single user
    const assignRole = async (userId: string, roleId: string) => {
        if (!canManage) return;

        try {
            const res = await fetch(`/api/users/${userId}/assign-role`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customRoleId: roleId }),
            });

            const data = await res.json();

            if (data.success) {
                // Update local state
                setUsers(users.map(u =>
                    u.id === userId
                        ? { ...u, customRoleId: roleId, customRole: roles.find(r => r.id === roleId) || null }
                        : u
                ));
            } else {
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Error assigning role:', error);
            alert('Failed to assign role');
        }
    };

    // Bulk assign role
    const handleBulkAssign = async () => {
        if (!canManage || !bulkRoleId || selectedUsers.size === 0) return;

        try {
            const res = await fetch('/api/users/bulk-assign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userIds: Array.from(selectedUsers),
                    customRoleId: bulkRoleId,
                }),
            });

            const data = await res.json();

            if (data.success) {
                // Refresh users list
                const usersRes = await fetch(`/api/users/list?companyId=${companyId}`);
                const usersData = await usersRes.json();
                if (usersData.success) {
                    setUsers(usersData.users);
                }

                setSelectedUsers(new Set());
                setBulkRoleId('');
                alert(`✅ ${data.assigned} user(s) assigned successfully`);
            } else {
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error('Error bulk assigning:', error);
            alert('Failed to bulk assign roles');
        }
    };

    if (!canView) {
        return (
            <div className="p-8 text-center">
                <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-700">Access Denied</h2>
                <p className="text-gray-500">You don't have permission to view users</p>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <Users className="w-8 h-8 text-blue-600" />
                        User Management
                    </h1>
                    <p className="text-gray-500 mt-1">Assign roles and manage user permissions</p>
                </div>

                {canManage && (
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                        <UserPlus className="w-5 h-5" />
                        Add User
                    </button>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm opacity-90">Total Users</p>
                            <p className="text-3xl font-bold">{users.length}</p>
                        </div>
                        <Users className="w-12 h-12 opacity-50" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-4 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm opacity-90">With Roles</p>
                            <p className="text-3xl font-bold">{users.filter(u => u.customRoleId).length}</p>
                        </div>
                        <Shield className="w-12 h-12 opacity-50" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm opacity-90">Unassigned</p>
                            <p className="text-3xl font-bold">{users.filter(u => !u.customRoleId).length}</p>
                        </div>
                        <UserPlus className="w-12 h-12 opacity-50" />
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or role..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Bulk Actions */}
            {canManage && selectedUsers.size > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-4">
                    <span className="text-sm font-medium text-blue-900">
                        {selectedUsers.size} user(s) selected
                    </span>

                    <select
                        value={bulkRoleId}
                        onChange={(e) => setBulkRoleId(e.target.value)}
                        className="px-3 py-2 border border-blue-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select role...</option>
                        {roles.map(role => (
                            <option key={role.id} value={role.id}>
                                {role.title} ({role.accessLevel})
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={handleBulkAssign}
                        disabled={!bulkRoleId}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Assign Role
                    </button>

                    <button
                        onClick={() => setSelectedUsers(new Set())}
                        className="px-4 py-2 text-gray-700 hover:text-gray-900"
                    >
                        Clear selection
                    </button>
                </div>
            )}

            {/* Users Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-gray-500">Loading users...</div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No users found</div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {canManage && (
                                    <th className="px-4 py-3 text-left">
                                        <button onClick={toggleSelectAll}>
                                            {selectedUsers.size === filteredUsers.length ? (
                                                <CheckSquare className="w-5 h-5 text-blue-600" />
                                            ) : (
                                                <Square className="w-5 h-5 text-gray-400" />
                                            )}
                                        </button>
                                    </th>
                                )}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">User</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Current Role</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Last Login</th>
                                {canManage && (
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    {canManage && (
                                        <td className="px-4 py-3">
                                            <button onClick={() => toggleUserSelection(user.id)}>
                                                {selectedUsers.has(user.id) ? (
                                                    <CheckSquare className="w-5 h-5 text-blue-600" />
                                                ) : (
                                                    <Square className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </td>
                                    )}
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                                                {user.firstName[0]}{user.lastName[0]}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">{user.firstName} {user.lastName}</p>
                                                {user.emailVerified && (
                                                    <span className="text-xs text-green-600">✓ Verified</span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2 text-gray-600">
                                            <Mail className="w-4 h-4" />
                                            {user.email}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        {canManage ? (
                                            <select
                                                value={user.customRoleId || ''}
                                                onChange={(e) => assignRole(user.id, e.target.value)}
                                                className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                                            >
                                                <option value="">Not assigned</option>
                                                {roles.map(role => (
                                                    <option key={role.id} value={role.id}>
                                                        {role.title} ({role.accessLevel})
                                                    </option>
                                                ))}
                                            </select>
                                        ) : user.customRole ? (
                                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium text-white ${ACCESS_LEVEL_COLORS[user.customRole.accessLevel]}`}>
                                                <Shield className="w-3 h-3" />
                                                {user.customRole.title}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-sm">Not assigned</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-sm text-gray-600">
                                        {user.lastLogin ? (
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(user.lastLogin).toLocaleDateString()}
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">Never</span>
                                        )}
                                    </td>
                                    {canManage && (
                                        <td className="px-4 py-3">
                                            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                                                Edit
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
