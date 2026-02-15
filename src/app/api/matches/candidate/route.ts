import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile
    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get matches
    const matches = await db.match.findMany({
      where: { candidateId: profile.id },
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
      take: 50,
    });

    // Mark as viewed by candidate
    await db.match.updateMany({
      where: {
        candidateId: profile.id,
        viewedByCandidate: false,
      },
      data: { viewedByCandidate: true },
    });

    return NextResponse.json({
      matches: matches.map((m) => ({
        id: m.id,
        score: m.score,
        skillMatch: m.skillMatch,
        experienceMatch: m.experienceMatch,
        locationMatch: m.locationMatch,
        explanation: m.explanation,
        createdAt: m.createdAt,
        job: {
          id: m.job.id,
          title: m.job.title,
          jobType: m.job.jobType,
          experienceLevel: m.job.experienceLevel,
          location: m.job.location,
          remote: m.job.remote,
          salaryMin: m.job.salaryMin,
          salaryMax: m.job.salaryMax,
          salaryCurrency: m.job.salaryCurrency,
          description: m.job.description,
          skills: m.job.skills,
          postedAt: m.job.postedAt,
          company: m.job.companyProfile,
        },
      })),
    });
  } catch (error) {
    console.error("Get candidate matches error:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}
