"use client";

import React, { useState } from "react";
import { Clock, Users, DollarSign, BookOpen } from "lucide-react";

interface TrainingTooltipProps {
    title: string;
    code: string;
    category: string;
    durationHours: number;
    isUniversal: boolean;
    isMandatoryForRole: boolean;
    totalAgents?: number;
    children: React.ReactNode;
}

export function TrainingTooltip({
    title,
    code,
    category,
    durationHours,
    isUniversal,
    isMandatoryForRole,
    totalAgents,
    children,
}: TrainingTooltipProps) {
    const [isVisible, setIsVisible] = useState(false);

    const getCategoryColor = (cat: string) => {
        const colors: Record<string, string> = {
            HSE: "text-emerald-400 bg-emerald-500/20",
            HIGH_RISK: "text-red-400 bg-red-500/20",
            MOBILE_EQUIP: "text-amber-400 bg-amber-500/20",
            ELECTRICAL: "text-blue-400 bg-blue-500/20",
            WORK_PERMIT: "text-purple-400 bg-purple-500/20",
        };
        return colors[cat] || "text-slate-400 bg-slate-500/20";
    };

    const estimatedCost = totalAgents ? durationHours * totalAgents : null;

    return (
        <div
            className="relative"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}

            {isVisible && (
                <div className="absolute z-50 top-full left-1/2 -translate-x-1/2 mt-2 w-64 p-3 bg-slate-800 border border-slate-700 rounded-xl shadow-xl">
                    {/* Header */}
                    <div className="mb-3">
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getCategoryColor(category)}`}>
                                {category}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">{code}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white">{title}</h4>
                    </div>

                    {/* Details */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs">
                            <Clock size={12} className="text-slate-500" />
                            <span className="text-slate-400">Durée:</span>
                            <span className="font-bold text-white">{durationHours}h</span>
                        </div>

                        {totalAgents && (
                            <div className="flex items-center gap-2 text-xs">
                                <Users size={12} className="text-slate-500" />
                                <span className="text-slate-400">Agents concernés:</span>
                                <span className="font-bold text-white">{totalAgents}</span>
                            </div>
                        )}

                        {estimatedCost && (
                            <div className="flex items-center gap-2 text-xs">
                                <DollarSign size={12} className="text-slate-500" />
                                <span className="text-slate-400">Impact total:</span>
                                <span className="font-bold text-amber-400">{estimatedCost}h</span>
                            </div>
                        )}
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-700">
                        {isUniversal && (
                            <span className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-[10px] font-bold">
                                🔴 OBLIGATOIRE TOUS
                            </span>
                        )}
                        {isMandatoryForRole && !isUniversal && (
                            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded text-[10px] font-bold">
                                ⚠️ OBLIGATOIRE RÔLE
                            </span>
                        )}
                        {!isUniversal && !isMandatoryForRole && (
                            <span className="px-2 py-0.5 bg-slate-600/30 text-slate-400 rounded text-[10px] font-bold">
                                Optionnel
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default TrainingTooltip;
