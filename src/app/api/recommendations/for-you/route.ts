import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  generatePersonalizedRecommendations,
  generateActivityBasedRecommendations,
} from "@/lib/recommendations";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "20");
    const refresh = searchParams.get("refresh") === "true";

    // Check for existing valid recommendations
    if (!refresh) {
      const existingRecommendations = await db.jobRecommendation.findMany({
        where: {
          userId: session.user.id,
          expiresAt: { gt: new Date() },
        },
        include: {
          job: {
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
          },
        },
        orderBy: { score: "desc" },
        take: limit,
      });

      if (existingRecommendations.length >= limit) {
        return NextResponse.json({
          jobs: existingRecommendations.map((r) => ({
            ...r.job,
            recommendationScore: r.score,
            recommendationReason: r.reason,
          })),
        });
      }
    }

    // Generate new recommendations
    const profileJobIds = await generatePersonalizedRecommendations({
      userId: session.user.id,
      limit: Math.ceil(limit * 0.7), // 70% profile-based
    });

    const activityJobIds = await generateActivityBasedRecommendations(
      session.user.id,
      Math.ceil(limit * 0.3) // 30% activity-based
    );

    // Combine and deduplicate
    const allJobIds = [...new Set([...profileJobIds, ...activityJobIds])];

    // Get jobs with scores
    const recommendations = await db.jobRecommendation.findMany({
      where: {
        userId: session.user.id,
        jobId: { in: allJobIds },
      },
      include: {
        job: {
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
        },
      },
      orderBy: { score: "desc" },
      take: limit,
    });

    return NextResponse.json({
      jobs: recommendations.map((r) => ({
        ...r.job,
        recommendationScore: r.score,
        recommendationReason: r.reason,
      })),
    });
  } catch (error: any) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
