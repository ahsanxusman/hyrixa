import { Worker } from "bullmq";
import { db } from "@/lib/db";
import {
  generatePersonalizedRecommendations,
  generateActivityBasedRecommendations,
  generateTrendingRecommendations,
} from "@/lib/recommendations";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const worker = new Worker(
  "recommendations",
  async (job) => {
    console.log("Processing recommendation generation");

    try {
      // Get all active candidates
      const candidates = await db.user.findMany({
        where: {
          role: "CANDIDATE",
          emailVerified: { not: null },
        },
        select: { id: true },
      });

      for (const candidate of candidates) {
        // Generate personalized recommendations
        await generatePersonalizedRecommendations({
          userId: candidate.id,
          limit: 20,
        });

        // Generate activity-based recommendations
        await generateActivityBasedRecommendations(candidate.id, 10);

        // Generate trending recommendations
        await generateTrendingRecommendations(candidate.id, 10);
      }

      console.log(
        `Generated recommendations for ${candidates.length} candidates`
      );
    } catch (error) {
      console.error("Failed to generate recommendations:", error);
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

console.log("Recommendation worker started");
