import { NextResponse } from "next/server";
import { seedSkillsMatrixData } from "@/lib/seed/seed-skills-matrix";

// GET /api/seed-skills-matrix?companyId=xxx&year=2026
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get("companyId");
        const year = parseInt(searchParams.get("year") || "2026");

        if (!companyId) {
            return NextResponse.json({
                success: false,
                message: "companyId is required",
            }, { status: 400 });
        }

        console.log(`🌱 Starting Skills Matrix seed for company: ${companyId}, year: ${year}`);

        const result = await seedSkillsMatrixData(companyId, year);

        return NextResponse.json(result);
    } catch (error) {
        console.error("Seed error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Seed failed",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
