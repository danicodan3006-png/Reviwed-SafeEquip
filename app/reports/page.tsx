"use client";

import React, { useState, useEffect } from 'react';
import { generateMockData } from '@/lib/dataGenerator';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { AttendanceRecord } from '@/lib/types';
import { FileText, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

// Define Colors
const BAR_COLOR = "#3b82f6"; // Blue
const PIE_COLORS = ['#22c55e', '#f97316']; // Green, Orange

export default function ReportsPage() {
    const [data, setData] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    // FETCH DATA CLIENT SIDE
    useEffect(() => {
        const records = generateMockData(300);
        setData(records);
        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50">
                <p className="text-2xl font-semibold text-slate-400 animate-pulse">Chargement des données...</p>
            </div>
        );
    }

    // --- DATA PREPARATION ---

    // 1. Chart Data: Departments
    const deptCountMap: Record<string, number> = {};
    data.forEach(r => {
        const d = r.department || "Autre";
        deptCountMap[d] = (deptCountMap[d] || 0) + 1;
    });
    const deptData = Object.keys(deptCountMap).map(key => ({
        name: key,
        count: deptCountMap[key]
    }));

    // 2. Chart Data: Permits
    const delivered = data.filter(r => r.permisStatus === 'DELIVERED').length;
    const nyd = data.filter(r => r.permisStatus === 'NYD').length;
    const permitData = [
        { name: 'DELIVERED', value: delivered },
        { name: 'NYD', value: nyd }
    ];

    // 3. KPIs
    const totalSessions = data.length;
    const passed = data.filter(r => r.result === 'COMP').length;
    const passRate = totalSessions ? ((passed / totalSessions) * 100).toFixed(1) : "0";
    const totalHours = data.reduce((sum, r) => sum + (r.totalHours || 0), 0);
    const nyc = totalSessions - passed;


    return (
        <div className="p-8 space-y-8 bg-slate-50/50 min-h-screen">

            {/* HEAD */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Rapports & Statistiques</h1>
                <p className="text-slate-500">Analyse des performances de formation (Source: Données simulées)</p>
            </div>

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <KpiCard title="Total Sessions" value={totalSessions} icon={<FileText size={20} className="text-indigo-600" />} bg="bg-indigo-50" />
                <KpiCard title="Taux Réussite" value={`${passRate}%`} icon={<CheckCircle size={20} className="text-emerald-600" />} bg="bg-emerald-50" />
                <KpiCard title="Heures Totales" value={`${totalHours} h`} icon={<Clock size={20} className="text-blue-600" />} bg="bg-blue-50" />
                <KpiCard title="Non Compétent" value={nyc} icon={<AlertTriangle size={20} className="text-amber-600" />} bg="bg-amber-50" />
            </div>

            {/* CHARTS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* BAR CHART */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">Volume par Département</h3>
                    {/* CRITICAL: Explicit Height Container */}
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={deptData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
                                <YAxis axisLine={false} tickLine={false} fontSize={12} />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                <Bar dataKey="count" fill={BAR_COLOR} radius={[4, 4, 0, 0]} barSize={50} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* PIE CHART */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-semibold mb-4 text-slate-800">Statut des Permis</h3>
                    {/* CRITICAL: Explicit Height Container */}
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={permitData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={110}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {permitData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>

            {/* TABLE */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-white">
                    <h3 className="font-semibold text-slate-800">Dernières Sessions</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500 uppercase">
                            <tr>
                                <th className="px-6 py-3 font-medium">Date</th>
                                <th className="px-6 py-3 font-medium">Participant</th>
                                <th className="px-6 py-3 font-medium">Département</th>
                                <th className="px-6 py-3 font-medium">Machine</th>
                                <th className="px-6 py-3 font-medium">Résultat</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {data.slice(0, 5).map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50 text-slate-700">
                                    <td className="px-6 py-3">{r.date}</td>
                                    <td className="px-6 py-3 font-medium text-slate-900">{r.nom} {r.postNom}</td>
                                    <td className="px-6 py-3">{r.department}</td>
                                    <td className="px-6 py-3">{r.equipmentSpecs} ({r.equipmentType})</td>
                                    <td className="px-6 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${r.result === 'COMP' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {r.result}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}

// Helper Component for KPI
function KpiCard({ title, value, icon, bg }: { title: string, value: string | number, icon: React.ReactNode, bg: string }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title}</span>
                <div className={`p-2 rounded-lg ${bg}`}>{icon}</div>
            </div>
            <div className="text-3xl font-bold text-slate-900">{value}</div>
        </div>
    );
}
