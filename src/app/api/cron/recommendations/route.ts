import { NextRequest, NextResponse } from "next/server";
import { Queue } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const recommendationQueue = new Queue("recommendations", { connection });

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await recommendationQueue.add(
      "generate-daily-recommendations",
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
    console.error("Failed to queue recommendations:", error);
    return NextResponse.json(
      { error: "Failed to queue recommendations" },
      { status: 500 }
    );
  }
}
