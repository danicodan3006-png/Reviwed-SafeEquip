import { NextResponse } from "next/server";
import { seedCapacityPlannerData } from "@/lib/seed/seed-capacity-planner";

// GET /api/seed-capacity
export async function GET(request: Request) {
    try {
        // Get companyId from query or use demo
        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get("companyId") || "demo-company-epsylon";

        console.log(`🌱 Starting capacity planner seed for company: ${companyId}`);

        const result = await seedCapacityPlannerData(companyId);

        return NextResponse.json({
            success: true,
            message: "Seed completed successfully",
            data: result,
        });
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
