import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDashboardStats, getTopJobs } from "@/lib/analytics";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [dashboardStats, topJobs] = await Promise.all([
      getDashboardStats(),
      getTopJobs(10),
    ]);

    return NextResponse.json({
      ...dashboardStats,
      topJobs,
    });
  } catch (error) {
    console.error("Get analytics error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
