import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { candidateProfileSchema } from "@/lib/validations/profile";
import { logAudit } from "@/lib/audit";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        skills: true,
        experiences: {
          orderBy: { startDate: "desc" },
        },
        educations: {
          orderBy: { startDate: "desc" },
        },
        cvs: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Get candidate profile error:", error);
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

    if (session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = candidateProfileSchema.parse(body);

    // Update profile in transaction
    const result = await db.$transaction(async (tx) => {
      // Update basic profile
      const profile = await tx.profile.update({
        where: { userId: session.user.id },
        data: {
          fullName: validatedData.fullName,
          phone: validatedData.phone,
          title: validatedData.title,
          bio: validatedData.bio,
          location: validatedData.location,
          linkedInUrl: validatedData.linkedInUrl,
          githubUrl: validatedData.githubUrl,
          portfolioUrl: validatedData.portfolioUrl,
          yearsOfExperience: validatedData.yearsOfExperience,
        },
      });

      // Update skills - delete all and recreate
      if (validatedData.skills) {
        await tx.skill.deleteMany({
          where: { profileId: profile.id },
        });

        if (validatedData.skills.length > 0) {
          await tx.skill.createMany({
            data: validatedData.skills.map((skill) => ({
              profileId: profile.id,
              name: skill.name,
              level: skill.level,
            })),
          });
        }
      }

      await queueEmbeddingGeneration({ type: "profile", id: profile.id });
      await queueMatchGeneration({ type: "for-candidate", id: profile.id });

      return profile;
    });

    await logAudit("PROFILE_UPDATED", session.user.id);

    return NextResponse.json({
      message: "Profile updated successfully",
      profile: result,
    });
  } catch (error: any) {
    console.error("Update candidate profile error:", error);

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
