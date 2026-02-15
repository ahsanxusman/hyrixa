import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { companyProfileSchema } from "@/lib/validations/profile";
import { logAudit } from "@/lib/audit";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        jobs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Get company profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = companyProfileSchema.parse(body);

    const profile = await db.profile.update({
      where: { userId: session.user.id },
      data: {
        fullName: validatedData.fullName,
        phone: validatedData.phone,
        companyName: validatedData.companyName,
        companyWebsite: validatedData.companyWebsite,
        companySize: validatedData.companySize,
        industry: validatedData.industry,
        companyDescription: validatedData.companyDescription,
        foundedYear: validatedData.foundedYear,
        headquarters: validatedData.headquarters,
      },
    });

    await logAudit("PROFILE_UPDATED", session.user.id);

    return NextResponse.json({
      message: "Profile updated successfully",
      profile,
    });
  } catch (error: any) {
    console.error("Update company profile error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
