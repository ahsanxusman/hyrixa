import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log("[CRON] Checking for expired jobs...");

    const now = new Date();

    // Mark external jobs as CLOSED if they've expired
    const result = await db.job.updateMany({
      where: {
        source: {
          not: "INTERNAL",
        },
        status: "ACTIVE",
        expiresAt: {
          lte: now,
        },
      },
      data: {
        status: "CLOSED",
      },
    });

    console.log(`[CRON] Marked ${result.count} jobs as expired`);

    return NextResponse.json({
      success: true,
      expired: result.count,
    });
  } catch (error: any) {
    console.error("[CRON] Failed to expire jobs:", error);
    return NextResponse.json(
      { error: error.message || "Failed to expire jobs" },
      { status: 500 }
    );
  }
}
