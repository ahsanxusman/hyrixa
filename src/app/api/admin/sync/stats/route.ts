import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { JobSyncService } from "@/lib/external-jobs/sync-service";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const syncService = new JobSyncService();
    const stats = await syncService.getSyncStats();

    // Get external jobs count by source
    const jobsBySource = await db.job.groupBy({
      by: ["source"],
      where: {
        source: {
          not: "INTERNAL",
        },
        status: "ACTIVE",
      },
      _count: {
        id: true,
      },
    });

    const sourceStats = jobsBySource.reduce((acc, item) => {
      acc[item.source] = item._count.id;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      ...stats,
      jobsBySource: sourceStats,
    });
  } catch (error: any) {
    console.error("Get sync stats error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch sync stats" },
      { status: 500 }
    );
  }
}
