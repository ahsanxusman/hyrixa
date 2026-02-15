import { Queue } from "bullmq";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

export const embeddingQueue = new Queue("embeddings", { connection });
export const matchingQueue = new Queue("matching", { connection });
export const notificationQueue = new Queue("notifications", { connection });
export const jobSyncQueue = new Queue("job-sync", { connection });

export interface SendNotificationEmailJob {
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  link?: string;
}

// Job types
export interface GenerateEmbeddingJob {
  type: "cv" | "profile" | "job";
  id: string;
}

export interface GenerateMatchesJob {
  type: "for-job" | "for-candidate";
  id: string;
}

export async function queueEmbeddingGeneration(job: GenerateEmbeddingJob) {
  await embeddingQueue.add("generate-embedding", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  });
}

export async function queueMatchGeneration(job: GenerateMatchesJob) {
  await matchingQueue.add("generate-matches", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  });
}

export async function queueNotificationEmail(job: SendNotificationEmailJob) {
  await notificationQueue.add("send-notification-email", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
  });
}

export interface JobSyncJob {
  source?: "LINKEDIN" | "INDEED" | "GLASSDOOR" | "ALL";
  queries: string[];
  location?: string;
  remote?: boolean;
}

export async function queueJobSync(job: JobSyncJob) {
  await jobSyncQueue.add("sync-external-jobs", job, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: {
      age: 86400, // Keep completed jobs for 24 hours
      count: 100,
    },
    removeOnFail: {
      age: 604800, // Keep failed jobs for 7 days
    },
  });
}
