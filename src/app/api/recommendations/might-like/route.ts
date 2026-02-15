import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  generateTrendingRecommendations,
  generateActivityBasedRecommendations,
} from "@/lib/recommendations";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "10");

    // Get trending jobs
    const trendingJobIds = await generateTrendingRecommendations(
      session.user.id,
      limit
    );

    // Get jobs
    const jobs = await db.job.findMany({
      where: {
        id: { in: trendingJobIds },
        status: "ACTIVE",
      },
      include: {
        companyProfile: {
          select: {
            companyName: true,
            companyLogo: true,
            companySize: true,
            industry: true,
          },
        },
      },
      take: limit,
    });

    return NextResponse.json({
      jobs: jobs.map((job) => ({
        ...job,
        reason: "Popular on the platform",
      })),
    });
  } catch (error: any) {
    console.error("Might like recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
