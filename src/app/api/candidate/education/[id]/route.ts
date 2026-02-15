import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { educationSchema } from "@/lib/validations/profile";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = educationSchema.parse(body);

    // Verify ownership
    const education = await db.education.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!education || education.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updated = await db.education.update({
      where: { id },
      data: {
        institution: validatedData.institution,
        degree: validatedData.degree,
        fieldOfStudy: validatedData.fieldOfStudy,
        startDate: new Date(validatedData.startDate),
        endDate: validatedData.endDate ? new Date(validatedData.endDate) : null,
        current: validatedData.current,
        grade: validatedData.grade,
        description: validatedData.description,
      },
    });

    return NextResponse.json({
      message: "Education updated successfully",
      education: updated,
    });
  } catch (error: any) {
    console.error("Update education error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update education" },
      { status: 500 }
    );
  }
}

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
    const education = await db.education.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!education || education.profile.userId !== session.user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await db.education.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      message: "Education deleted successfully",
    });
  } catch (error) {
    console.error("Delete education error:", error);
    return NextResponse.json(
      { error: "Failed to delete education" },
      { status: 500 }
    );
  }
}
