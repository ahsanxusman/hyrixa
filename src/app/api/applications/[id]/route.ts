import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const application = await db.application.findUnique({
      where: { id: params.id },
      include: {
        job: {
          include: {
            companyProfile: {
              select: {
                userId: true,
                companyName: true,
                companyLogo: true,
                companySize: true,
                industry: true,
              },
            },
          },
        },
        candidate: {
          include: {
            user: {
              select: {
                email: true,
              },
            },
            skills: true,
            experiences: {
              orderBy: { startDate: "desc" },
              take: 3,
            },
            educations: {
              orderBy: { startDate: "desc" },
              take: 2,
            },
          },
        },
        cv: true,
        timeline: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Verify access
    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    const hasAccess =
      (session.user.role === "CANDIDATE" &&
        application.candidateId === profile?.id) ||
      (session.user.role === "COMPANY" &&
        application.job.companyProfile.userId === session.user.id) ||
      session.user.role === "ADMIN";

    if (!hasAccess) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error("Get application error:", error);
    return NextResponse.json(
      { error: "Failed to fetch application" },
      { status: 500 }
    );
  }
}
