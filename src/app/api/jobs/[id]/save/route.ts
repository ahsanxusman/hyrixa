import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Await params in Next.js 15
    const params = await context.params;
    const jobId = params.id;

    const body = await request.json();
    const { note } = body;

    // Verify job exists
    const job = await db.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const savedJob = await db.savedJob.create({
      data: {
        userId: session.user.id,
        jobId: jobId,
        note: note || null,
      },
    });

    return NextResponse.json(savedJob);
  } catch (error: any) {
    console.error("Save job error:", error);

    if (error.code === "P2002") {
      return NextResponse.json({ error: "Job already saved" }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to save job" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Await params in Next.js 15
    const params = await context.params;
    const jobId = params.id;

    await db.savedJob.delete({
      where: {
        userId_jobId: {
          userId: session.user.id,
          jobId: jobId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Unsave job error:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Saved job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: "Failed to unsave job" },
      { status: 500 }
    );
  }
}
