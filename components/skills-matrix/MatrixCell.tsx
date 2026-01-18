"use client";

import React from "react";
import { Check, X, AlertTriangle, Minus } from "lucide-react";

export type CellStatus = "GAP" | "ACQUIRED" | "PLANNED" | "OPTIONAL" | "NOT_APPLICABLE";

interface MatrixCellProps {
    status: CellStatus;
    onClick?: () => void;
    disabled?: boolean;
    durationHours?: number;
}

const STATUS_CONFIG: Record<CellStatus, {
    bg: string;
    border: string;
    icon: React.ReactNode;
    tooltip: string;
    hoverBg: string;
}> = {
    GAP: {
        bg: "bg-red-500/20",
        border: "border-red-500/50 border-2",
        icon: <AlertTriangle size={14} className="text-red-400" />,
        tooltip: "Gap Critique - Formation requise mais non réalisée",
        hoverBg: "hover:bg-red-500/30",
    },
    ACQUIRED: {
        bg: "bg-emerald-500/20",
        border: "border-emerald-500/30",
        icon: <Check size={14} className="text-emerald-400" />,
        tooltip: "Acquis - Formation validée",
        hoverBg: "",
    },
    PLANNED: {
        bg: "bg-blue-500/20",
        border: "border-blue-500/50 border-2",
        icon: <Check size={14} className="text-blue-400" />,
        tooltip: "Planifié - Sélectionné pour cette année",
        hoverBg: "hover:bg-blue-500/30",
    },
    OPTIONAL: {
        bg: "bg-slate-800",
        border: "border-slate-700",
        icon: <Minus size={14} className="text-slate-600" />,
        tooltip: "Optionnel - Non requis pour ce rôle",
        hoverBg: "hover:bg-slate-700",
    },
    NOT_APPLICABLE: {
        bg: "bg-slate-900",
        border: "border-slate-800",
        icon: null,
        tooltip: "Non applicable",
        hoverBg: "",
    },
};

export function MatrixCell({
    status,
    onClick,
    disabled = false,
    durationHours,
}: MatrixCellProps) {
    const config = STATUS_CONFIG[status];
    const isClickable = !disabled && onClick && status !== "ACQUIRED" && status !== "NOT_APPLICABLE";

    return (
        <div className="relative group">
            <button
                type="button"
                onClick={isClickable ? onClick : undefined}
                disabled={!isClickable}
                className={`
          w-10 h-10 rounded-lg flex items-center justify-center
          border transition-all duration-200
          ${config.bg} ${config.border}
          ${isClickable ? `cursor-pointer ${config.hoverBg} hover:scale-105` : "cursor-default"}
          ${status === "GAP" ? "animate-pulse" : ""}
        `}
            >
                {config.icon}
            </button>

            {/* Tooltip */}
            <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                <span className="text-xs text-slate-300">{config.tooltip}</span>
                {durationHours && (
                    <span className="text-xs text-slate-500 ml-1">({durationHours}h)</span>
                )}
            </div>
        </div>
    );
}

// Status badge for legends
export function StatusLegend() {
    const items: { status: CellStatus; label: string }[] = [
        { status: "GAP", label: "Gap" },
        { status: "ACQUIRED", label: "Acquis" },
        { status: "PLANNED", label: "Planifié" },
        { status: "OPTIONAL", label: "Optionnel" },
    ];

    return (
        <div className="flex items-center gap-3 text-xs">
            {items.map(({ status, label }) => {
                const config = STATUS_CONFIG[status];
                return (
                    <div key={status} className="flex items-center gap-1.5">
                        <div
                            className={`w-5 h-5 rounded flex items-center justify-center border ${config.bg} ${config.border}`}
                        >
                            {config.icon}
                        </div>
                        <span className="text-slate-400">{label}</span>
                    </div>
                );
            })}
        </div>
    );
}

export default MatrixCell;
