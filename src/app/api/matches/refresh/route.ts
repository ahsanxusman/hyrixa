import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { queueMatchGeneration } from "@/lib/queue";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, id } = await request.json();

    if (!type || !id) {
      return NextResponse.json(
        { error: "Type and ID are required" },
        { status: 400 }
      );
    }

    // Validate type
    if (!["for-job", "for-candidate"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be for-job or for-candidate" },
        { status: 400 }
      );
    }

    // Queue match generation
    await queueMatchGeneration({ type: type as any, id });

    await logAudit("MATCH_REFRESH_QUEUED", session.user.id, { type, id });

    return NextResponse.json({
      message: "Match refresh queued",
      type,
      id,
    });
  } catch (error: any) {
    console.error("Queue match refresh error:", error);
    return NextResponse.json(
      { error: "Failed to queue match refresh" },
      { status: 500 }
    );
  }
}
