import { db } from "@/lib/db";
import { ExternalJobService, NormalizedJob, SyncResult } from "./index";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";
import { JobSource, JobType, ExperienceLevel, Prisma } from "@prisma/client";

interface SyncJobsParams {
  source?: "LINKEDIN" | "INDEED" | "GLASSDOOR" | "ALL";
  queries: string[];
  location?: string;
  remote?: boolean;
}

export class JobSyncService {
  private externalJobService: ExternalJobService;

  constructor() {
    this.externalJobService = new ExternalJobService();
  }

  async syncJobs(params: SyncJobsParams): Promise<SyncResult> {
    const syncId = await this.createSyncRecord(params);

    const result: SyncResult = {
      imported: 0,
      updated: 0,
      expired: 0,
      skipped: 0,
      errors: [],
    };

    try {
      console.log(`[SYNC ${syncId}] Starting job sync...`);

      // Process each search query
      for (const query of params.queries) {
        try {
          console.log(`[SYNC ${syncId}] Fetching jobs for query: "${query}"`);

          const jobs = await this.externalJobService.searchJobs({
            query,
            location: params.location,
            remote: params.remote,
            page: 1,
            numPages: 1,
          });

          console.log(
            `[SYNC ${syncId}] Found ${jobs.length} jobs for "${query}"`
          );

          // Filter by source if specified
          const filteredJobs =
            params.source && params.source !== "ALL"
              ? jobs.filter((job) => job.source === params.source)
              : jobs;

          // Process each job
          for (const job of filteredJobs) {
            try {
              const syncResult = await this.syncJob(job);

              if (syncResult === "imported") result.imported++;
              else if (syncResult === "updated") result.updated++;
              else if (syncResult === "skipped") result.skipped++;
            } catch (error: any) {
              console.error(
                `[SYNC ${syncId}] Failed to sync job ${job.externalId}:`,
                error
              );
              result.errors.push(`Job ${job.externalId}: ${error.message}`);
            }
          }
        } catch (error: any) {
          console.error(
            `[SYNC ${syncId}] Failed to fetch jobs for "${query}":`,
            error
          );
          result.errors.push(`Query "${query}": ${error.message}`);
        }
      }

      // Mark expired jobs
      const expiredCount = await this.markExpiredJobs();
      result.expired = expiredCount;

      console.log(`[SYNC ${syncId}] Sync completed:`, result);

      // Update sync record
      await this.completeSyncRecord(syncId, result, "COMPLETED");

      return result;
    } catch (error: any) {
      console.error(`[SYNC ${syncId}] Sync failed:`, error);
      result.errors.push(`Sync failed: ${error.message}`);

      await this.completeSyncRecord(syncId, result, "FAILED");

      throw error;
    }
  }

  private async syncJob(
    job: NormalizedJob
  ): Promise<"imported" | "updated" | "skipped"> {
    // Check if job already exists using the named unique constraint
    const existingJob = await db.job.findUnique({
      where: {
        source_externalId: {
          source: job.source as JobSource,
          externalId: job.externalId,
        },
      },
    });

    if (existingJob) {
      // Check if job needs updating
      if (this.shouldUpdateJob(existingJob, job)) {
        await this.updateJob(existingJob.id, job);
        return "updated";
      } else {
        // Just update the lastSyncedAt timestamp
        await db.job.update({
          where: { id: existingJob.id },
          data: { lastSyncedAt: new Date() },
        });
        return "skipped";
      }
    } else {
      // Import new job
      await this.importJob(job);
      return "imported";
    }
  }

  private shouldUpdateJob(existingJob: any, newJob: NormalizedJob): boolean {
    // Check if significant fields have changed
    const fieldsToCheck = [
      "title",
      "description",
      "location",
      "remote",
      "salaryMin",
      "salaryMax",
      "jobType",
      "experienceLevel",
    ];

    for (const field of fieldsToCheck) {
      if (existingJob[field] !== newJob[field as keyof NormalizedJob]) {
        return true;
      }
    }

    // Check if skills changed
    const existingSkills = new Set(existingJob.skills);
    const newSkills = new Set(newJob.skills);

    if (existingSkills.size !== newSkills.size) {
      return true;
    }

    for (const skill of newSkills) {
      if (!existingSkills.has(skill)) {
        return true;
      }
    }

    return false;
  }

  private async importJob(job: NormalizedJob): Promise<void> {
    console.log(`Importing new job: ${job.title} from ${job.source}`);

    // Properly handle sourceMetadata - convert null to Prisma.JsonNull
    const sourceMetadata =
      job.sourceMetadata === null
        ? Prisma.JsonNull
        : job.sourceMetadata === undefined
        ? undefined
        : (job.sourceMetadata as Prisma.InputJsonValue);

    // Create job in database with proper type casting
    const createdJob = await db.job.create({
      data: {
        title: job.title,
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        benefits: job.benefits,
        jobType: job.jobType as JobType,
        experienceLevel: job.experienceLevel as ExperienceLevel,
        location: job.location,
        remote: job.remote,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        skills: job.skills,
        status: "ACTIVE",
        source: job.source as JobSource,
        externalId: job.externalId,
        externalUrl: job.externalUrl,
        externalCompanyName: job.externalCompanyName,
        externalCompanyLogo: job.externalCompanyLogo,
        sourceMetadata,
        postedAt: job.postedAt || new Date(),
        expiresAt: job.expiresAt,
        lastSyncedAt: new Date(),
      },
    });

    // Queue embedding generation
    await queueEmbeddingGeneration({
      type: "job",
      id: createdJob.id,
    });

    // Queue match generation
    await queueMatchGeneration({
      type: "for-job",
      id: createdJob.id,
    });

    console.log(`✓ Imported job ${createdJob.id} from ${job.source}`);
  }

  private async updateJob(jobId: string, job: NormalizedJob): Promise<void> {
    console.log(`Updating job ${jobId}: ${job.title}`);

    // Properly handle sourceMetadata - convert null to Prisma.JsonNull
    const sourceMetadata =
      job.sourceMetadata === null
        ? Prisma.JsonNull
        : job.sourceMetadata === undefined
        ? undefined
        : (job.sourceMetadata as Prisma.InputJsonValue);

    // Update job in database with proper type casting
    await db.job.update({
      where: { id: jobId },
      data: {
        title: job.title,
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities,
        benefits: job.benefits,
        jobType: job.jobType as JobType,
        experienceLevel: job.experienceLevel as ExperienceLevel,
        location: job.location,
        remote: job.remote,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryCurrency: job.salaryCurrency,
        skills: job.skills,
        externalCompanyName: job.externalCompanyName,
        externalCompanyLogo: job.externalCompanyLogo,
        sourceMetadata,
        expiresAt: job.expiresAt,
        lastSyncedAt: new Date(),
      },
    });

    // Regenerate embedding since content changed
    await queueEmbeddingGeneration({
      type: "job",
      id: jobId,
    });

    // Regenerate matches
    await queueMatchGeneration({
      type: "for-job",
      id: jobId,
    });

    console.log(`✓ Updated job ${jobId}`);
  }

  private async markExpiredJobs(): Promise<number> {
    console.log("Checking for expired jobs...");

    const now = new Date();

    // Mark jobs as CLOSED if they've expired
    const result = await db.job.updateMany({
      where: {
        source: {
          not: "INTERNAL",
        },
        status: "ACTIVE",
        expiresAt: {
          lte: now,
        },
      },
      data: {
        status: "CLOSED",
      },
    });

    console.log(`✓ Marked ${result.count} jobs as expired`);

    return result.count;
  }

  private async createSyncRecord(params: SyncJobsParams): Promise<string> {
    const sync = await db.externalJobSync.create({
      data: {
        source:
          params.source === "ALL" ? "LINKEDIN" : params.source || "LINKEDIN",
        searchQuery: params.queries.join(", "),
        location: params.location,
        status: "RUNNING",
      },
    });

    return sync.id;
  }

  private async completeSyncRecord(
    syncId: string,
    result: SyncResult,
    status: "COMPLETED" | "FAILED" | "PARTIAL"
  ): Promise<void> {
    // Properly handle JSON field for errors
    const errorsJson =
      result.errors.length > 0
        ? ({ errors: result.errors } as Prisma.JsonObject)
        : Prisma.JsonNull;

    await db.externalJobSync.update({
      where: { id: syncId },
      data: {
        jobsImported: result.imported,
        jobsUpdated: result.updated,
        jobsExpired: result.expired,
        jobsSkipped: result.skipped,
        errors: errorsJson,
        status,
        completedAt: new Date(),
      },
    });
  }

  async getSyncHistory(limit: number = 20): Promise<any[]> {
    return db.externalJobSync.findMany({
      orderBy: { startedAt: "desc" },
      take: limit,
    });
  }

  async getSyncStats(): Promise<{
    totalSyncs: number;
    successfulSyncs: number;
    failedSyncs: number;
    totalJobsImported: number;
    totalJobsUpdated: number;
    lastSyncAt: Date | null;
  }> {
    const [totalSyncs, successfulSyncs, failedSyncs, aggregates, lastSync] =
      await Promise.all([
        db.externalJobSync.count(),
        db.externalJobSync.count({ where: { status: "COMPLETED" } }),
        db.externalJobSync.count({ where: { status: "FAILED" } }),
        db.externalJobSync.aggregate({
          _sum: {
            jobsImported: true,
            jobsUpdated: true,
          },
        }),
        db.externalJobSync.findFirst({
          orderBy: { completedAt: "desc" },
          where: { status: "COMPLETED" },
        }),
      ]);

    return {
      totalSyncs,
      successfulSyncs,
      failedSyncs,
      totalJobsImported: aggregates._sum.jobsImported || 0,
      totalJobsUpdated: aggregates._sum.jobsUpdated || 0,
      lastSyncAt: lastSync?.completedAt || null,
    };
  }
}
