import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { jobSchema } from "@/lib/validations/job";
import { logAudit } from "@/lib/audit";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const jobId = params.id;

    const job = await db.job.findUnique({
      where: { id: jobId },
      include: {
        companyProfile: {
          select: {
            companyName: true,
            companyLogo: true,
            companySize: true,
            industry: true,
            companyDescription: true,
            companyWebsite: true,
            headquarters: true,
            foundedYear: true,
          },
        },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json(job);
  } catch (error) {
    console.error("Get job error:", error);
    return NextResponse.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = await context.params;
    const jobId = params.id;

    // Verify ownership
    const existingJob = await db.job.findUnique({
      where: { id: jobId },
      include: { companyProfile: true },
    });

    if (!existingJob || existingJob.companyProfile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await request.json();

    // Validate input
    const validation = jobSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Update posted date if status changed to ACTIVE
    const updateData: any = {
      ...data,
    };

    if (data.status === "ACTIVE" && existingJob.status !== "ACTIVE") {
      updateData.postedAt = new Date();
    }

    const updated = await db.job.update({
      where: { id: jobId },
      data: updateData,
    });

    await logAudit("JOB_UPDATED", session.user.id, { jobId: updated.id });

    // Queue embedding and match generation
    await queueEmbeddingGeneration({ type: "job", id: updated.id });
    await queueMatchGeneration({ type: "for-job", id: updated.id });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update job error:", error);
    return NextResponse.json(
      { error: "Failed to update job" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const params = await context.params;
    const jobId = params.id;

    // Verify ownership
    const job = await db.job.findUnique({
      where: { id: jobId },
      include: { companyProfile: true },
    });

    if (!job || job.companyProfile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db.job.delete({
      where: { id: jobId },
    });

    await logAudit("JOB_DELETED", session.user.id, { jobId });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete job error:", error);
    return NextResponse.json(
      { error: "Failed to delete job" },
      { status: 500 }
    );
  }
}
