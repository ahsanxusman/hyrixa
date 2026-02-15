import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "CANDIDATE") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const application = await db.application.findUnique({
      where: { id: params.id },
      include: {
        candidate: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (application.candidate.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Update application
    const updated = await db.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id: params.id },
        data: {
          status: "WITHDRAWN",
          withdrawnAt: new Date(),
        },
      });

      // Add timeline entry
      await tx.applicationTimeline.create({
        data: {
          applicationId: params.id,
          status: "WITHDRAWN",
          notes: "Application withdrawn by candidate",
        },
      });

      return app;
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Withdraw application error:", error);
    return NextResponse.json(
      { error: "Failed to withdraw application" },
      { status: 500 }
    );
  }
}
