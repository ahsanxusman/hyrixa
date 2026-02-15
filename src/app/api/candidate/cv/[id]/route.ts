import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { deleteFile } from "@/lib/upload";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    const { id } = await params;

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership
    const cv = await db.cV.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!cv || cv.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Delete file from storage
    await deleteFile(cv.fileUrl);

    // Delete CV record
    await db.cV.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "CV deleted successfully",
    });
  } catch (error) {
    console.error("Delete CV error:", error);
    return NextResponse.json({ error: "Failed to delete CV" }, { status: 500 });
  }
}
