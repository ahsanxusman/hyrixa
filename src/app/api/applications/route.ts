import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import {
  notifyNewApplication,
  notifyApplicationStatus,
} from "@/lib/notifications";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { jobId, cvId, coverLetter, answers } = body;

    // Get candidate profile
    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Check if already applied
    const existingApplication = await db.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId,
          candidateId: profile.id,
        },
      },
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: "Already applied to this job" },
        { status: 400 }
      );
    }

    // Get job and match score
    const job = await db.job.findUnique({
      where: { id: jobId },
      include: {
        companyProfile: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!job || job.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Job not found or inactive" },
        { status: 404 }
      );
    }

    // Get match score if exists
    const match = await db.match.findUnique({
      where: {
        jobId_candidateId: {
          jobId,
          candidateId: profile.id,
        },
      },
    });

    // Create application in transaction
    const application = await db.$transaction(async (tx) => {
      const app = await tx.application.create({
        data: {
          jobId,
          candidateId: profile.id,
          cvId,
          coverLetter,
          answers,
          matchScore: match?.score || null,
          status: "PENDING",
        },
      });

      // Create initial timeline entry
      await tx.applicationTimeline.create({
        data: {
          applicationId: app.id,
          status: "PENDING",
          notes: "Application submitted",
        },
      });

      return app;
    });

    // Notify company
    await notifyNewApplication({
      userId: job.companyProfile.userId,
      applicationId: application.id,
      candidateName: profile.fullName,
      jobTitle: job.title,
      matchScore: match?.score || 0,
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error: any) {
    console.error("Create application error:", error);
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");

    let whereClause: any = {};

    if (session.user.role === "CANDIDATE") {
      const profile = await db.profile.findUnique({
        where: { userId: session.user.id },
      });

      if (!profile) {
        return NextResponse.json({ applications: [] });
      }

      whereClause.candidateId = profile.id;
    } else if (session.user.role === "COMPANY") {
      const profile = await db.profile.findUnique({
        where: { userId: session.user.id },
      });

      if (!profile) {
        return NextResponse.json({ applications: [] });
      }

      whereClause.job = {
        companyProfileId: profile.id,
      };
    }

    if (status) {
      whereClause.status = status;
    }

    const applications = await db.application.findMany({
      where: whereClause,
      include: {
        job: {
          include: {
            companyProfile: {
              select: {
                companyName: true,
                companyLogo: true,
              },
            },
          },
        },
        candidate: {
          select: {
            fullName: true,
            title: true,
            location: true,
            yearsOfExperience: true,
            skills: true,
          },
        },
        cv: {
          select: {
            fileName: true,
            fileUrl: true,
          },
        },
        timeline: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error("Get applications error:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}
