import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Set all CVs to non-primary, then set this one as primary
    await db.$transaction([
      db.cV.updateMany({
        where: { profileId: profile.id },
        data: { isPrimary: false },
      }),
      db.cV.update({
        where: { id, profileId: profile.id },
        data: { isPrimary: true },
      }),
    ]);

    return NextResponse.json({
      message: "Primary CV updated successfully",
    });
  } catch (error) {
    console.error("Set primary CV error:", error);
    return NextResponse.json(
      { error: "Failed to set primary CV" },
      { status: 500 }
    );
  }
}
