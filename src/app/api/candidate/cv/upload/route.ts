import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { uploadCV } from "@/lib/upload";
import { logAudit } from "@/lib/audit";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Upload file
    const fileUrl = await uploadCV(file, session.user.id);

    // Create CV record
    const cv = await db.cV.create({
      data: {
        profileId: profile.id,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        mimeType: file.type,
        isPrimary: false, // User can set primary later
      },
    });

    await logAudit("CV_UPLOADED", session.user.id, { cvId: cv.id });

    await queueEmbeddingGeneration({ type: "cv", id: cv.id });
    await queueMatchGeneration({ type: "for-candidate", id: profile.id });

    return NextResponse.json({
      message: "CV uploaded successfully",
      cv,
    });
  } catch (error: any) {
    console.error("Upload CV error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload CV" },
      { status: 500 }
    );
  }
}
