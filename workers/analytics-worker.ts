import { Worker } from "bullmq";
import { updateDailyStats } from "@/lib/analytics";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const worker = new Worker(
  "analytics",
  async (job) => {
    console.log("Processing daily analytics update");

    try {
      await updateDailyStats();
      console.log("Successfully updated daily stats");
    } catch (error) {
      console.error("Failed to update daily stats:", error);
      throw error;
    }
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("Analytics worker started");
