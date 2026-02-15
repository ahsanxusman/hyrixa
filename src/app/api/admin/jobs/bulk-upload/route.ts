import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { parseJobCSV } from "@/lib/bulk-upload";
import { logAdminAction } from "@/lib/admin-actions";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";
import { ExperienceLevel, JobStatus, JobType } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const companyProfileId = formData.get("companyProfileId") as string;

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    if (!companyProfileId) {
      return NextResponse.json(
        { error: "Company profile ID is required" },
        { status: 400 }
      );
    }

    // Verify company profile exists
    const companyProfile = await db.profile.findUnique({
      where: { id: companyProfileId },
    });

    if (!companyProfile) {
      return NextResponse.json(
        { error: "Company profile not found" },
        { status: 404 }
      );
    }

    // Read and parse CSV
    const csvContent = await file.text();
    const parsed = parseJobCSV(csvContent);

    if (parsed.valid.length === 0) {
      return NextResponse.json(
        {
          error: "No valid jobs found in CSV",
          invalid: parsed.invalid,
        },
        { status: 400 }
      );
    }

    // Create jobs
    const createdJobs = await db.$transaction(
      parsed.valid.map((jobData) =>
        db.job.create({
          data: {
            ...jobData,
            jobType: jobData.jobType as JobType,
            experienceLevel: jobData.experienceLevel as ExperienceLevel,
            status: jobData.status as JobStatus,
            companyProfileId,
            postedAt: jobData.status === "ACTIVE" ? new Date() : null,
          },
        })
      )
    );

    // Queue embeddings and matches for active jobs
    for (const job of createdJobs) {
      if (job.status === "ACTIVE") {
        await queueEmbeddingGeneration({ type: "job", id: job.id });
        await queueMatchGeneration({ type: "for-job", id: job.id });
      }
    }

    // Log admin action
    await logAdminAction({
      adminId: session.user.id,
      action: "BULK_JOB_UPLOAD",
      targetType: "Job",
      changes: {
        count: createdJobs.length,
        companyProfileId,
      },
      ipAddress:
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        undefined,
    });

    return NextResponse.json({
      created: createdJobs.length,
      invalid: parsed.invalid.length,
      jobs: createdJobs,
      invalidRows: parsed.invalid,
    });
  } catch (error: any) {
    console.error("Bulk upload error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload jobs" },
      { status: 500 }
    );
  }
}
