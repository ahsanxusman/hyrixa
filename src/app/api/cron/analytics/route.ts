import { NextRequest, NextResponse } from "next/server";
import { Queue } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const analyticsQueue = new Queue("analytics", { connection });

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await analyticsQueue.add(
      "update-daily-stats",
      {},
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to queue analytics update:", error);
    return NextResponse.json(
      { error: "Failed to queue analytics update" },
      { status: 500 }
    );
  }
}
