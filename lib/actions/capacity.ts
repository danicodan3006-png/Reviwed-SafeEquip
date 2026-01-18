"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export interface CapacityConfig {
    id: string;
    companyId: string;
    internalTrainers: number;
    hoursPerDay: number;
    daysPerMonth: number;
    monthsPerYear: number;
    externalHourlyRate: number;
}

export interface CapacityMetrics {
    totalInternalCapacity: number;  // Total hours available (trainers × hours × days × months)
    mandatoryHours: number;         // Hours for mandatory trainings
    plannedHours: number;           // Hours selected manually
    totalDemand: number;            // mandatory + planned
    overflow: number;               // Demand - Capacity (if positive)
    externalCost: number;           // overflow × external rate
    utilizationPercent: number;     // (totalDemand / capacity) × 100
}

// ═══════════════════════════════════════════════════════════════════════
// GET CAPACITY CONFIG
// ═══════════════════════════════════════════════════════════════════════

export async function getCapacityConfig(companyId: string): Promise<CapacityConfig | null> {
    try {
        const config = await prisma.tenantCapacityConfig.findUnique({
            where: { companyId },
        });

        if (!config) {
            // Return default config if not set
            return {
                id: "",
                companyId,
                internalTrainers: 2,
                hoursPerDay: 8,
                daysPerMonth: 22,
                monthsPerYear: 10,
                externalHourlyRate: 12.5,
            };
        }

        return config;
    } catch (error) {
        console.error("Error fetching capacity config:", error);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════════════
// UPDATE CAPACITY CONFIG
// ═══════════════════════════════════════════════════════════════════════

export async function updateCapacityConfig(
    companyId: string,
    config: Partial<Omit<CapacityConfig, "id" | "companyId">>
): Promise<CapacityConfig | null> {
    try {
        const updated = await prisma.tenantCapacityConfig.upsert({
            where: { companyId },
            update: config,
            create: {
                companyId,
                internalTrainers: config.internalTrainers ?? 2,
                hoursPerDay: config.hoursPerDay ?? 8,
                daysPerMonth: config.daysPerMonth ?? 22,
                monthsPerYear: config.monthsPerYear ?? 10,
                externalHourlyRate: config.externalHourlyRate ?? 12.5,
            },
        });

        revalidatePath("/skills-planning");
        return updated;
    } catch (error) {
        console.error("Error updating capacity config:", error);
        return null;
    }
}

// ═══════════════════════════════════════════════════════════════════════
// CALCULATE CAPACITY METRICS
// ═══════════════════════════════════════════════════════════════════════

export async function calculateCapacityMetrics(
    companyId: string,
    year: number
): Promise<CapacityMetrics> {
    try {
        // 1. Get capacity config
        const config = await getCapacityConfig(companyId);
        if (!config) {
            return {
                totalInternalCapacity: 0,
                mandatoryHours: 0,
                plannedHours: 0,
                totalDemand: 0,
                overflow: 0,
                externalCost: 0,
                utilizationPercent: 0,
            };
        }

        // 2. Calculate internal capacity
        const totalInternalCapacity =
            config.internalTrainers *
            config.hoursPerDay *
            config.daysPerMonth *
            config.monthsPerYear;

        // 3. Get all training plans for this year
        const trainingPlans = await prisma.trainingPlan.findMany({
            where: {
                year,
                agent: { companyId },
            },
            include: {
                trainings: {
                    include: {
                        trainingModule: true,
                    },
                },
            },
        });

        // 4. Calculate mandatory hours (from role requirements marked as universal or mandatory)
        // Get all agents for this company
        const agents = await prisma.agent.findMany({
            where: { companyId, status: "ACTIVE" },
        });

        // Get all job roles with their requirements
        const jobRoles = await prisma.jobRole.findMany({
            where: { companyId },
            include: {
                requirements: {
                    where: { OR: [{ isMandatory: true }, { isUniversal: true }] },
                    include: { trainingModule: true },
                },
            },
        });

        // Calculate mandatory hours based on agent roles
        let mandatoryHours = 0;
        for (const agent of agents) {
            // Find matching job role
            const role = jobRoles.find(
                (r) => r.code === agent.function || r.name === agent.function
            );
            if (role) {
                for (const req of role.requirements) {
                    mandatoryHours += req.trainingModule.durationHours;
                }
            }
        }

        // 5. Calculate planned hours (from training plan items)
        let plannedHours = 0;
        for (const plan of trainingPlans) {
            for (const item of plan.trainings) {
                if (item.status === "PLANNED" || item.status === "SCHEDULED") {
                    plannedHours += item.trainingModule.durationHours;
                }
            }
        }

        // 6. Calculate totals
        const totalDemand = mandatoryHours + plannedHours;
        const overflow = Math.max(0, totalDemand - totalInternalCapacity);
        const externalCost = overflow * config.externalHourlyRate;
        const utilizationPercent =
            totalInternalCapacity > 0
                ? Math.round((totalDemand / totalInternalCapacity) * 100)
                : 0;

        return {
            totalInternalCapacity,
            mandatoryHours,
            plannedHours,
            totalDemand,
            overflow,
            externalCost,
            utilizationPercent,
        };
    } catch (error) {
        console.error("Error calculating capacity metrics:", error);
        return {
            totalInternalCapacity: 0,
            mandatoryHours: 0,
            plannedHours: 0,
            totalDemand: 0,
            overflow: 0,
            externalCost: 0,
            utilizationPercent: 0,
        };
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET DEPARTMENT SUMMARY FOR ANNUAL PLAN
// ═══════════════════════════════════════════════════════════════════════

export interface DepartmentSummary {
    department: string;
    agentCount: number;
    plannedHours: number;
    completedHours: number;
    gapCount: number;
    coveragePercent: number;
    budgetStatus: "OK" | "OVERFLOW";
    overflowCost: number;
}

export async function getDepartmentSummaries(
    companyId: string,
    year: number
): Promise<DepartmentSummary[]> {
    try {
        // Get all agents grouped by department
        const agents = await prisma.agent.findMany({
            where: { companyId, status: "ACTIVE" },
            include: {
                trainingPlans: {
                    where: { year },
                    include: {
                        trainings: {
                            include: { trainingModule: true },
                        },
                    },
                },
            },
        });

        // Group by department
        const deptMap = new Map<string, {
            agents: typeof agents;
            plannedHours: number;
            completedHours: number;
            gapCount: number;
        }>();

        for (const agent of agents) {
            const dept = agent.department;
            if (!deptMap.has(dept)) {
                deptMap.set(dept, { agents: [], plannedHours: 0, completedHours: 0, gapCount: 0 });
            }
            const data = deptMap.get(dept)!;
            data.agents.push(agent);

            for (const plan of agent.trainingPlans) {
                for (const item of plan.trainings) {
                    if (item.status === "PLANNED" || item.status === "SCHEDULED") {
                        data.plannedHours += item.trainingModule.durationHours;
                    }
                    if (item.status === "COMPLETED") {
                        data.completedHours += item.trainingModule.durationHours;
                    }
                    if (item.status === "GAP") {
                        data.gapCount++;
                    }
                }
            }
        }

        // Get capacity config for budget calculations
        const config = await getCapacityConfig(companyId);
        const totalCapacity = config
            ? config.internalTrainers * config.hoursPerDay * config.daysPerMonth * config.monthsPerYear
            : 3520;
        const capacityPerDept = totalCapacity / Math.max(1, deptMap.size);

        const summaries: DepartmentSummary[] = [];
        for (const [department, data] of deptMap) {
            const totalHours = data.plannedHours + data.completedHours;
            const overflow = Math.max(0, data.plannedHours - capacityPerDept);
            summaries.push({
                department,
                agentCount: data.agents.length,
                plannedHours: data.plannedHours,
                completedHours: data.completedHours,
                gapCount: data.gapCount,
                coveragePercent:
                    totalHours > 0
                        ? Math.round((data.completedHours / totalHours) * 100)
                        : 0,
                budgetStatus: overflow > 0 ? "OVERFLOW" : "OK",
                overflowCost: overflow * (config?.externalHourlyRate ?? 12.5),
            });
        }

        return summaries.sort((a, b) => b.agentCount - a.agentCount);
    } catch (error) {
        console.error("Error getting department summaries:", error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET HISTORICAL COMPARISON
// ═══════════════════════════════════════════════════════════════════════

export interface YearlyStats {
    year: number;
    totalAgents: number;
    plannedHours: number;
    completedHours: number;
    gapCount: number;
    completionRate: number;
}

export async function getHistoricalComparison(
    companyId: string,
    years: number[]
): Promise<YearlyStats[]> {
    try {
        const stats: YearlyStats[] = [];

        for (const year of years) {
            const plans = await prisma.trainingPlan.findMany({
                where: {
                    year,
                    agent: { companyId },
                },
                include: {
                    trainings: {
                        include: { trainingModule: true },
                    },
                },
            });

            const agents = await prisma.agent.count({
                where: { companyId, status: "ACTIVE" },
            });

            let plannedHours = 0;
            let completedHours = 0;
            let gapCount = 0;

            for (const plan of plans) {
                for (const item of plan.trainings) {
                    const hours = item.trainingModule.durationHours;
                    if (item.status === "PLANNED" || item.status === "SCHEDULED") {
                        plannedHours += hours;
                    }
                    if (item.status === "COMPLETED") {
                        completedHours += hours;
                    }
                    if (item.status === "GAP") {
                        gapCount++;
                    }
                }
            }

            const totalHours = plannedHours + completedHours;
            stats.push({
                year,
                totalAgents: agents,
                plannedHours,
                completedHours,
                gapCount,
                completionRate:
                    totalHours > 0 ? Math.round((completedHours / totalHours) * 100) : 0,
            });
        }

        return stats.sort((a, b) => a.year - b.year);
    } catch (error) {
        console.error("Error getting historical comparison:", error);
        return [];
    }
}
