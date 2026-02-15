import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { notifyApplicationStatus } from "@/lib/notifications";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status, notes } = await request.json();

    // Get application
    const application = await db.application.findUnique({
      where: { id: params.id },
      include: {
        job: {
          include: {
            companyProfile: {
              select: {
                userId: true,
                companyName: true,
              },
            },
          },
        },
        candidate: {
          select: {
            userId: true,
            fullName: true,
          },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Verify ownership
    if (application.job.companyProfile.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Update application
    const updated = await db.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id: params.id },
        data: { status },
      });

      // Add timeline entry
      await tx.applicationTimeline.create({
        data: {
          applicationId: params.id,
          status,
          notes,
          createdBy: session.user.id,
        },
      });

      return app;
    });

    // Get status message
    const statusMessages: Record<string, string> = {
      PENDING: "Your application is being reviewed",
      REVIEWING: "Your application is currently under review",
      SHORTLISTED: "Congratulations! You have been shortlisted",
      INTERVIEW_SCHEDULED: "An interview has been scheduled",
      INTERVIEWED: "Thank you for interviewing with us",
      OFFER_EXTENDED: "🎉 Congratulations! We would like to extend an offer",
      ACCEPTED: "We look forward to having you on the team",
      REJECTED:
        "Thank you for your interest. We have decided to move forward with other candidates",
    };

    // Notify candidate
    await notifyApplicationStatus({
      userId: application.candidate.userId,
      applicationId: application.id,
      jobTitle: application.job.title,
      companyName: application.job.companyProfile.companyName as string,
      status,
      statusMessage:
        statusMessages[status] || "Your application status has been updated",
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update application status error:", error);
    return NextResponse.json(
      { error: "Failed to update application status" },
      { status: 500 }
    );
  }
}
