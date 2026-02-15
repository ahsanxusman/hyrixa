import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { queueEmbeddingGeneration } from "@/lib/queue";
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
    if (!["cv", "profile", "job"].includes(type)) {
      return NextResponse.json(
        { error: "Invalid type. Must be cv, profile, or job" },
        { status: 400 }
      );
    }

    // Queue embedding generation
    await queueEmbeddingGeneration({ type: type as any, id });

    await logAudit("EMBEDDING_QUEUED", session.user.id, { type, id });

    return NextResponse.json({
      message: "Embedding generation queued",
      type,
      id,
    });
  } catch (error: any) {
    console.error("Queue embedding error:", error);
    return NextResponse.json(
      { error: "Failed to queue embedding generation" },
      { status: 500 }
    );
  }
}
