import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { educationSchema } from "@/lib/validations/profile";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = educationSchema.parse(body);

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const education = await db.education.create({
      data: {
        profileId: profile.id,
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
      message: "Education added successfully",
      education,
    });
  } catch (error: any) {
    console.error("Add education error:", error);

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to add education" },
      { status: 500 }
    );
  }
}
