import { Worker } from "bullmq";
import { JobSyncService } from "@/lib/external-jobs/sync-service";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const jobSyncService = new JobSyncService();

const worker = new Worker(
  "job-sync",
  async (job) => {
    console.log(`[WORKER] Processing job sync: ${job.id}`);

    const { source, queries, location, remote } = job.data;

    try {
      const result = await jobSyncService.syncJobs({
        source: source || "ALL",
        queries: queries || [
          "Software Engineer",
          "Product Manager",
          "Data Scientist",
        ],
        location,
        remote,
      });

      console.log(`[WORKER] Job sync completed:`, result);

      return result;
    } catch (error: any) {
      console.error(`[WORKER] Job sync failed:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 1, // Process one sync at a time to avoid rate limits
    limiter: {
      max: 1, // Max 1 job
      duration: 60000, // per 60 seconds
    },
  }
);

worker.on("completed", (job, result) => {
  console.log(`[WORKER] Job ${job.id} completed:`, {
    imported: result.imported,
    updated: result.updated,
    expired: result.expired,
    skipped: result.skipped,
    errors: result.errors.length,
  });
});

worker.on("failed", (job, err) => {
  console.error(`[WORKER] Job ${job?.id} failed:`, err.message);
});

worker.on("error", (err) => {
  console.error("[WORKER] Worker error:", err);
});

console.log("Job sync worker started");

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, closing worker...");
  await worker.close();
});
