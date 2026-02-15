import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { uploadLogo, deleteFile } from "@/lib/upload";
import { logAudit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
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

    // Delete old logo if exists
    if (profile.companyLogo) {
      await deleteFile(profile.companyLogo);
    }

    // Upload new logo
    const logoUrl = await uploadLogo(file, session.user.id);

    // Update profile with logo URL
    const updatedProfile = await db.profile.update({
      where: { userId: session.user.id },
      data: { companyLogo: logoUrl },
    });

    await logAudit("LOGO_UPLOADED", session.user.id);

    return NextResponse.json({
      message: "Logo uploaded successfully",
      logoUrl,
    });
  } catch (error: any) {
    console.error("Upload logo error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload logo" },
      { status: 500 }
    );
  }
}
