import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get external job counts by source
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

    // Get today's added jobs
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAdded = await db.job.count({
      where: {
        source: {
          not: "INTERNAL",
        },
        status: "ACTIVE",
        createdAt: {
          gte: today,
        },
      },
    });

    // Get last sync time
    const lastSync = await db.externalJobSync.findFirst({
      where: {
        status: "COMPLETED",
      },
      orderBy: {
        completedAt: "desc",
      },
    });

    const totalExternal = jobsBySource.reduce(
      (sum, item) => sum + item._count.id,
      0
    );

    return NextResponse.json({
      totalExternal,
      todayAdded,
      sources: jobsBySource.length,
      lastSync: lastSync?.completedAt
        ? new Date(lastSync.completedAt).toLocaleString()
        : null,
      bySource: jobsBySource.reduce((acc, item) => {
        acc[item.source] = item._count.id;
        return acc;
      }, {} as Record<string, number>),
    });
  } catch (error: any) {
    console.error("Get external stats error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
