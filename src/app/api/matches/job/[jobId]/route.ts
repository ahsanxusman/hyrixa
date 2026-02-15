import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Await params before accessing
    const { jobId } = await params;

    // Verify job ownership
    const job = await db.job.findUnique({
      where: { id: jobId },
      include: { companyProfile: true },
    });

    if (!job || job.companyProfile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Get matches
    const matches = await db.match.findMany({
      where: { jobId: jobId },
      include: {
        candidate: {
          include: {
            user: {
              select: {
                email: true,
                emailVerified: true,
              },
            },
            skills: true,
            experiences: {
              orderBy: { startDate: "desc" },
              take: 2,
            },
            cvs: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        },
      },
      orderBy: { score: "desc" },
      take: 50,
    });

    // Mark as viewed by company
    await db.match.updateMany({
      where: {
        jobId: jobId,
        viewedByCompany: false,
      },
      data: { viewedByCompany: true },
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
        candidate: {
          id: m.candidate.id,
          fullName: m.candidate.fullName,
          title: m.candidate.title,
          location: m.candidate.location,
          yearsOfExperience: m.candidate.yearsOfExperience,
          bio: m.candidate.bio,
          skills: m.candidate.skills,
          recentExperience: m.candidate.experiences,
          hasCV: m.candidate.cvs.length > 0,
          emailVerified: m.candidate.user?.emailVerified,
        },
      })),
    });
  } catch (error) {
    console.error("Get job matches error:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}
