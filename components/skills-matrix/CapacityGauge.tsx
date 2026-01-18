"use client";

import React from "react";

interface CapacityGaugeProps {
    value: number; // 0-100 or higher (can exceed 100%)
    label?: string;
    size?: "sm" | "md" | "lg";
}

export function CapacityGauge({
    value,
    label = "Capacité",
    size = "md",
}: CapacityGaugeProps) {
    const clampedValue = Math.min(value, 150); // Cap at 150% for visual
    const isOverflow = value > 100;
    const percentage = Math.min(clampedValue, 100);

    // Size configs
    const sizeConfig = {
        sm: { dimension: 80, strokeWidth: 6, fontSize: "text-sm", labelSize: "text-xs" },
        md: { dimension: 120, strokeWidth: 8, fontSize: "text-xl", labelSize: "text-xs" },
        lg: { dimension: 160, strokeWidth: 10, fontSize: "text-2xl", labelSize: "text-sm" },
    };

    const config = sizeConfig[size];
    const radius = (config.dimension - config.strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    // Color based on utilization
    const getColor = () => {
        if (value >= 100) return { stroke: "#ef4444", text: "text-red-400", bg: "bg-red-500/20" }; // Red - overflow
        if (value >= 85) return { stroke: "#f59e0b", text: "text-amber-400", bg: "bg-amber-500/20" }; // Amber - warning
        if (value >= 50) return { stroke: "#3b82f6", text: "text-blue-400", bg: "bg-blue-500/20" }; // Blue - normal
        return { stroke: "#10b981", text: "text-emerald-400", bg: "bg-emerald-500/20" }; // Green - low
    };

    const colors = getColor();

    return (
        <div className="flex flex-col items-center">
            <div className="relative" style={{ width: config.dimension, height: config.dimension }}>
                {/* Background circle */}
                <svg className="w-full h-full transform -rotate-90">
                    <circle
                        cx={config.dimension / 2}
                        cy={config.dimension / 2}
                        r={radius}
                        fill="none"
                        stroke="#334155"
                        strokeWidth={config.strokeWidth}
                    />
                    {/* Progress circle */}
                    <circle
                        cx={config.dimension / 2}
                        cy={config.dimension / 2}
                        r={radius}
                        fill="none"
                        stroke={colors.stroke}
                        strokeWidth={config.strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500 ease-out"
                    />
                </svg>
                {/* Center text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`font-black ${config.fontSize} ${colors.text}`}>
                        {Math.round(value)}%
                    </span>
                    {isOverflow && (
                        <span className="text-[10px] font-bold text-red-400 animate-pulse">
                            DÉPASSEMENT
                        </span>
                    )}
                </div>
            </div>
            <span className={`${config.labelSize} text-slate-400 mt-2 font-medium`}>
                {label}
            </span>
        </div>
    );
}

export default CapacityGauge;
