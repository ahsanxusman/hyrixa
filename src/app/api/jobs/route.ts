import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { jobSchema } from "@/lib/validations/job";
import { logAudit } from "@/lib/audit";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};

    // If company, show only their jobs
    if (session?.user?.role === "COMPANY") {
      const profile = await db.profile.findUnique({
        where: { userId: session.user.id },
      });

      if (profile) {
        where.companyProfileId = profile.id;
      }
    } else {
      // For candidates, show only active jobs
      where.status = "ACTIVE";
    }

    if (status && session?.user?.role === "COMPANY") {
      where.status = status;
    }

    const [jobs, total] = await Promise.all([
      db.job.findMany({
        where,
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
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.job.count({ where }),
    ]);

    return NextResponse.json({
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get jobs error:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = jobSchema.parse(body);

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const job = await db.job.create({
      data: {
        companyProfileId: profile.id,
        title: validatedData.title,
        description: validatedData.description,
        requirements: validatedData.requirements,
        responsibilities: validatedData.responsibilities,
        benefits: validatedData.benefits,
        jobType: validatedData.jobType,
        experienceLevel: validatedData.experienceLevel,
        location: validatedData.location,
        remote: validatedData.remote,
        salaryMin: validatedData.salaryMin,
        salaryMax: validatedData.salaryMax,
        salaryCurrency: validatedData.salaryCurrency,
        skills: validatedData.skills,
        status: validatedData.status,
        expiresAt: validatedData.expiresAt
          ? new Date(validatedData.expiresAt)
          : null,
        postedAt: validatedData.status === "ACTIVE" ? new Date() : null,
      },
      include: {
        companyProfile: true,
      },
    });

    await logAudit("JOB_CREATED", session.user.id, { jobId: job.id });

    await queueEmbeddingGeneration({ type: "job", id: job.id });
    await queueMatchGeneration({ type: "for-job", id: job.id });

    return NextResponse.json({
      message: "Job created successfully",
      job,
    });
  } catch (error: any) {
    console.error("Create job error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 500 }
    );
  }
}
