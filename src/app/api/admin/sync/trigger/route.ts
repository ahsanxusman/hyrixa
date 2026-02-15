import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { queueJobSync } from "@/lib/queue";
import { logAdminAction } from "@/lib/admin-actions";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { source, queries, location, remote } = body;

    if (!queries || queries.length === 0) {
      return NextResponse.json(
        { error: "At least one search query is required" },
        { status: 400 }
      );
    }

    // Queue the sync job
    await queueJobSync({
      source: source || "ALL",
      queries,
      location,
      remote,
    });

    // Log admin action
    await logAdminAction({
      adminId: session.user.id,
      action: "TRIGGER_JOB_SYNC",
      targetType: "ExternalJobSync",
      changes: {
        source,
        queries,
        location,
        remote,
      },
      ipAddress:
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        undefined,
    });

    return NextResponse.json({
      success: true,
      message: "Job sync triggered",
      queries: queries.length,
    });
  } catch (error: any) {
    console.error("Trigger sync error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to trigger sync" },
      { status: 500 }
    );
  }
}
