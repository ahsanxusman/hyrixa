import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const savedJobs = await db.savedJob.findMany({
      where: { userId: session.user.id },
      include: {
        job: {
          include: {
            companyProfile: {
              select: {
                companyName: true,
                companyLogo: true,
                companySize: true,
                industry: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      savedJobs: savedJobs.map((s) => ({
        ...s.job,
        savedAt: s.createdAt,
        note: s.note,
      })),
    });
  } catch (error) {
    console.error("Get saved jobs error:", error);
    return NextResponse.json(
      { error: "Failed to fetch saved jobs" },
      { status: 500 }
    );
  }
}
