"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ═══════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════

export type CellStatus = "GAP" | "ACQUIRED" | "PLANNED" | "OPTIONAL" | "NOT_APPLICABLE";

export interface MatrixAgent {
    id: string;
    matricule: string;
    firstName: string;
    lastName: string;
    fullName: string;
    function: string;
    department: string;
    teamId?: string | null;
}

export interface MatrixTraining {
    id: string;
    code: string;
    title: string;
    category: string;
    durationHours: number;
    isUniversal: boolean;    // Mandatory for everyone
    isMandatoryForRole: boolean; // Mandatory for specific role
}

export interface MatrixCell {
    agentId: string;
    moduleId: string;
    status: CellStatus;
    plannedDate?: string;
    completedDate?: string;
    result?: string;
}

export interface MatrixData {
    agents: MatrixAgent[];
    trainings: MatrixTraining[];
    cells: MatrixCell[];
    totalCount: number;
}

export interface MatrixFilters {
    department?: string;
    section?: string;
    jobRole?: string;
    search?: string;
    page: number;
    pageSize: number;
}

// ═══════════════════════════════════════════════════════════════════════
// GET AGENTS FOR MATRIX
// ═══════════════════════════════════════════════════════════════════════

export async function getAgentsForMatrix(
    companyId: string,
    filters: MatrixFilters
): Promise<{ agents: MatrixAgent[]; totalCount: number }> {
    try {
        const { department, section, jobRole, search, page, pageSize } = filters;

        const where: any = {
            companyId,
            status: "ACTIVE",
        };

        if (department && department !== "all") {
            where.department = department;
        }

        if (section && section !== "all") {
            where.team = { section: { name: section } };
        }

        if (jobRole && jobRole !== "all") {
            where.function = jobRole;
        }

        if (search) {
            where.OR = [
                { firstName: { contains: search, mode: "insensitive" } },
                { lastName: { contains: search, mode: "insensitive" } },
                { matricule: { contains: search, mode: "insensitive" } },
            ];
        }

        const [agents, totalCount] = await Promise.all([
            prisma.agent.findMany({
                where,
                skip: (page - 1) * pageSize,
                take: pageSize,
                orderBy: [{ department: "asc" }, { lastName: "asc" }],
                select: {
                    id: true,
                    matricule: true,
                    firstName: true,
                    lastName: true,
                    function: true,
                    department: true,
                    teamId: true,
                },
            }),
            prisma.agent.count({ where }),
        ]);

        return {
            agents: agents.map((a) => ({
                ...a,
                fullName: `${a.firstName} ${a.lastName}`,
            })),
            totalCount,
        };
    } catch (error) {
        console.error("Error fetching agents for matrix:", error);
        return { agents: [], totalCount: 0 };
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET TRAINING MODULES FOR DEPARTMENT
// ═══════════════════════════════════════════════════════════════════════

export async function getTrainingModulesForMatrix(
    companyId: string,
    department?: string
): Promise<MatrixTraining[]> {
    try {
        // Get all training modules
        const modules = await prisma.trainingModule.findMany({
            orderBy: { category: "asc" },
        });

        // Get role requirements to identify mandatory trainings
        const roleRequirements = await prisma.roleSkillRequirement.findMany({
            where: {
                jobRole: {
                    companyId,
                    ...(department && department !== "all" ? { department } : {}),
                },
            },
            include: {
                jobRole: true,
            },
        });

        // Map modules with requirement info
        return modules.map((mod) => {
            const requirements = roleRequirements.filter((r) => r.moduleId === mod.id);
            const isUniversal = requirements.some((r) => r.isUniversal);
            const isMandatoryForRole = requirements.some((r) => r.isMandatory);

            return {
                id: mod.id,
                code: mod.code,
                title: mod.title,
                category: mod.category,
                durationHours: mod.durationHours,
                isUniversal,
                isMandatoryForRole,
            };
        });
    } catch (error) {
        console.error("Error fetching training modules:", error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET MATRIX DATA (Combined)
// ═══════════════════════════════════════════════════════════════════════

export async function getMatrixData(
    companyId: string,
    year: number,
    filters: MatrixFilters
): Promise<MatrixData> {
    try {
        // 1. Get agents
        const { agents, totalCount } = await getAgentsForMatrix(companyId, filters);

        // 2. Get training modules
        const trainings = await getTrainingModulesForMatrix(
            companyId,
            filters.department
        );

        // 3. Get training plan items for these agents
        const agentIds = agents.map((a) => a.id);
        const trainingPlans = await prisma.trainingPlan.findMany({
            where: {
                year,
                agentId: { in: agentIds },
            },
            include: {
                trainings: true,
            },
        });

        // 4. Get role requirements for identifying gaps
        const roleRequirements = await prisma.roleSkillRequirement.findMany({
            where: {
                jobRole: { companyId },
            },
            include: {
                jobRole: true,
            },
        });

        // 5. Build cell data
        const cells: MatrixCell[] = [];

        for (const agent of agents) {
            const agentPlan = trainingPlans.find((p) => p.agentId === agent.id);
            const agentRole = roleRequirements.filter(
                (r) =>
                    r.jobRole.code === agent.function ||
                    r.jobRole.name === agent.function
            );

            for (const training of trainings) {
                const planItem = agentPlan?.trainings.find(
                    (t) => t.moduleId === training.id
                );
                const requirement = agentRole.find((r) => r.moduleId === training.id);

                let status: CellStatus;

                if (planItem) {
                    // Has a plan item
                    switch (planItem.status) {
                        case "COMPLETED":
                            status = "ACQUIRED";
                            break;
                        case "PLANNED":
                        case "SCHEDULED":
                            status = "PLANNED";
                            break;
                        case "GAP":
                            status = "GAP";
                            break;
                        default:
                            status = "OPTIONAL";
                    }
                } else if (requirement?.isUniversal || requirement?.isMandatory) {
                    // Required but not in plan = GAP
                    status = "GAP";
                } else {
                    // Not required
                    status = "OPTIONAL";
                }

                cells.push({
                    agentId: agent.id,
                    moduleId: training.id,
                    status,
                    plannedDate: planItem?.plannedDate?.toISOString(),
                    completedDate: planItem?.completedDate?.toISOString(),
                    result: planItem?.result ?? undefined,
                });
            }
        }

        return {
            agents,
            trainings,
            cells,
            totalCount,
        };
    } catch (error) {
        console.error("Error fetching matrix data:", error);
        return { agents: [], trainings: [], cells: [], totalCount: 0 };
    }
}

// ═══════════════════════════════════════════════════════════════════════
// TOGGLE TRAINING PLAN (Check/Uncheck cell)
// ═══════════════════════════════════════════════════════════════════════

export async function toggleTrainingPlan(
    agentId: string,
    moduleId: string,
    year: number,
    planned: boolean
): Promise<{ success: boolean; error?: string }> {
    try {
        // Get or create training plan for this agent/year
        let plan = await prisma.trainingPlan.findUnique({
            where: {
                agentId_year: { agentId, year },
            },
        });

        if (!plan) {
            plan = await prisma.trainingPlan.create({
                data: {
                    agentId,
                    year,
                    status: "DRAFT",
                },
            });
        }

        if (planned) {
            // Add to plan
            await prisma.trainingPlanItem.upsert({
                where: {
                    planId_moduleId: { planId: plan.id, moduleId },
                },
                update: {
                    status: "PLANNED",
                },
                create: {
                    planId: plan.id,
                    moduleId,
                    status: "PLANNED",
                },
            });
        } else {
            // Remove from plan
            await prisma.trainingPlanItem.deleteMany({
                where: {
                    planId: plan.id,
                    moduleId,
                },
            });
        }

        revalidatePath("/skills-planning");
        return { success: true };
    } catch (error) {
        console.error("Error toggling training plan:", error);
        return { success: false, error: "Failed to update training plan" };
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET JOB ROLES WITH REQUIREMENTS
// ═══════════════════════════════════════════════════════════════════════

export interface JobRoleWithRequirements {
    id: string;
    code: string;
    name: string;
    department: string;
    section?: string | null;
    requirements: {
        moduleId: string;
        moduleTitle: string;
        isMandatory: boolean;
        isUniversal: boolean;
    }[];
}

export async function getJobRolesWithRequirements(
    companyId: string
): Promise<JobRoleWithRequirements[]> {
    try {
        const roles = await prisma.jobRole.findMany({
            where: { companyId },
            include: {
                requirements: {
                    include: {
                        trainingModule: {
                            select: { id: true, title: true },
                        },
                    },
                },
            },
            orderBy: [{ department: "asc" }, { name: "asc" }],
        });

        return roles.map((role) => ({
            id: role.id,
            code: role.code,
            name: role.name,
            department: role.department,
            section: role.section,
            requirements: role.requirements.map((req) => ({
                moduleId: req.trainingModule.id,
                moduleTitle: req.trainingModule.title,
                isMandatory: req.isMandatory,
                isUniversal: req.isUniversal,
            })),
        }));
    } catch (error) {
        console.error("Error fetching job roles:", error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET UNIQUE DEPARTMENTS
// ═══════════════════════════════════════════════════════════════════════

export async function getUniqueDepartments(
    companyId: string
): Promise<string[]> {
    try {
        const agents = await prisma.agent.findMany({
            where: { companyId, status: "ACTIVE" },
            select: { department: true },
            distinct: ["department"],
        });
        return agents.map((a) => a.department).sort();
    } catch (error) {
        console.error("Error fetching departments:", error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GET UNIQUE JOB FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════

export async function getUniqueJobFunctions(
    companyId: string,
    department?: string
): Promise<string[]> {
    try {
        const where: any = { companyId, status: "ACTIVE" };
        if (department && department !== "all") {
            where.department = department;
        }

        const agents = await prisma.agent.findMany({
            where,
            select: { function: true },
            distinct: ["function"],
        });
        return agents.map((a) => a.function).sort();
    } catch (error) {
        console.error("Error fetching job functions:", error);
        return [];
    }
}

// ═══════════════════════════════════════════════════════════════════════
// GAP ANALYSIS DATA
// ═══════════════════════════════════════════════════════════════════════

export interface GapAnalysisItem {
    trainingId: string;
    trainingTitle: string;
    category: string;
    durationHours: number;
    totalAgents: number;
    acquiredCount: number;
    plannedCount: number;
    gapCount: number;
    averageLevel: number;
    recommendation: string | null;
}

export async function getGapAnalysis(
    companyId: string,
    year: number,
    department?: string
): Promise<GapAnalysisItem[]> {
    try {
        // Get matrix data without pagination
        const matrixData = await getMatrixData(companyId, year, {
            department,
            page: 1,
            pageSize: 10000, // Get all
        });

        const gapItems: GapAnalysisItem[] = [];

        for (const training of matrixData.trainings) {
            const trainingCells = matrixData.cells.filter(
                (c) => c.moduleId === training.id
            );

            const acquiredCount = trainingCells.filter((c) => c.status === "ACQUIRED").length;
            const plannedCount = trainingCells.filter((c) => c.status === "PLANNED").length;
            const gapCount = trainingCells.filter((c) => c.status === "GAP").length;
            const totalAgents = trainingCells.length;

            const averageLevel =
                totalAgents > 0
                    ? Math.round(((acquiredCount + plannedCount * 0.5) / totalAgents) * 100)
                    : 0;

            let recommendation: string | null = null;
            if (averageLevel < 50) {
                recommendation = `Formation prioritaire requise - ${gapCount} agents en gap`;
            } else if (averageLevel < 75) {
                recommendation = `Planification recommandée - ${gapCount} agents non couverts`;
            }

            gapItems.push({
                trainingId: training.id,
                trainingTitle: training.title,
                category: training.category,
                durationHours: training.durationHours,
                totalAgents,
                acquiredCount,
                plannedCount,
                gapCount,
                averageLevel,
                recommendation,
            });
        }

        return gapItems.sort((a, b) => a.averageLevel - b.averageLevel);
    } catch (error) {
        console.error("Error getting gap analysis:", error);
        return [];
    }
}
