import { NextRequest, NextResponse } from "next/server";
import { queueJobSync } from "@/lib/queue";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // 5 minutes

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log("[CRON] Starting scheduled job sync...");

    // Define search queries based on popular job titles
    const queries = [
      "Software Engineer",
      "Senior Software Engineer",
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "Data Scientist",
      "Data Engineer",
      "Product Manager",
      "UX Designer",
      "DevOps Engineer",
      "Machine Learning Engineer",
      "QA Engineer",
      "Business Analyst",
      "Project Manager",
      "Marketing Manager",
    ];

    // Queue the sync job
    await queueJobSync({
      source: "ALL",
      queries,
      remote: undefined, // Get both remote and on-site
    });

    console.log("[CRON] Job sync queued successfully");

    return NextResponse.json({
      success: true,
      message: "Job sync queued",
      queries: queries.length,
    });
  } catch (error: any) {
    console.error("[CRON] Failed to queue job sync:", error);
    return NextResponse.json(
      { error: error.message || "Failed to queue job sync" },
      { status: 500 }
    );
  }
}
