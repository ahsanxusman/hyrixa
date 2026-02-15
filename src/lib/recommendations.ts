import { db } from "./db";

export interface RecommendationOptions {
  userId: string;
  limit?: number;
  includeViewed?: boolean;
  includeSaved?: boolean;
}

export async function generatePersonalizedRecommendations(
  options: RecommendationOptions
): Promise<string[]> {
  const {
    userId,
    limit = 20,
    includeViewed = false,
    includeSaved = true,
  } = options;

  // Get user profile with all relations
  const profile = await db.profile.findUnique({
    where: { userId },
    include: {
      skills: true,
      experiences: true,
      educations: true,
    },
  });

  if (!profile) {
    return [];
  }

  // Get profile embedding
  const profileEmbedding = await db.$queryRawUnsafe<
    Array<{ embedding: string }>
  >(
    `SELECT embedding::text FROM "ProfileEmbedding" WHERE profile_id = $1`,
    profile.id
  );

  if (!profileEmbedding || profileEmbedding.length === 0) {
    // No embedding yet, fallback to skill-based recommendations
    return getSkillBasedRecommendations(profile.id, limit);
  }

  const embedding = JSON.parse(profileEmbedding[0].embedding);

  // Get jobs to exclude
  const excludeJobIds: string[] = [];

  if (!includeViewed) {
    const viewedJobs = await db.jobView.findMany({
      where: { userId },
      select: { jobId: true },
      distinct: ["jobId"],
    });
    excludeJobIds.push(...viewedJobs.map((v) => v.jobId));
  }

  if (!includeSaved) {
    const savedJobs = await db.savedJob.findMany({
      where: { userId },
      select: { jobId: true },
    });
    excludeJobIds.push(...savedJobs.map((s) => s.jobId));
  }

  // Vector similarity search
  const embeddingString = `[${embedding.join(",")}]`;

  const excludeClause =
    excludeJobIds.length > 0
      ? `AND j.id NOT IN (${excludeJobIds
          .map((_, i) => `$${i + 3}`)
          .join(",")})`
      : "";

  const params = [embeddingString, "ACTIVE", limit, ...excludeJobIds];

  const results = await db.$queryRawUnsafe<
    Array<{ job_id: string; similarity: number }>
  >(
    `
    SELECT 
      j.id as job_id,
      1 - (je.embedding <=> $1::vector) as similarity
    FROM "JobEmbedding" je
    INNER JOIN "Job" j ON je.job_id = j.id
    WHERE j.status::text = $2
    ${excludeClause}
    ORDER BY je.embedding <=> $1::vector
    LIMIT $3
    `,
    ...params
  );

  // Store recommendations
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24); // Expire after 24 hours

  for (const result of results) {
    await db.jobRecommendation.upsert({
      where: {
        userId_jobId: {
          userId,
          jobId: result.job_id,
        },
      },
      create: {
        userId,
        jobId: result.job_id,
        score: result.similarity,
        reason: "profile_match",
        expiresAt,
      },
      update: {
        score: result.similarity,
        expiresAt,
      },
    });
  }

  return results.map((r) => r.job_id);
}

async function getSkillBasedRecommendations(
  profileId: string,
  limit: number
): Promise<string[]> {
  const profile = await db.profile.findUnique({
    where: { id: profileId },
    include: { skills: true },
  });

  if (!profile || profile.skills.length === 0) {
    return [];
  }

  const skillNames = profile.skills.map((s) => s.name.toLowerCase());

  const jobs = await db.job.findMany({
    where: {
      status: "ACTIVE",
      skills: {
        hasSome: skillNames,
      },
    },
    select: { id: true },
    take: limit,
    orderBy: { postedAt: "desc" },
  });

  return jobs.map((j) => j.id);
}

export async function generateActivityBasedRecommendations(
  userId: string,
  limit: number = 10
): Promise<string[]> {
  // Get user's recent job views
  const recentViews = await db.jobView.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      job: {
        select: {
          skills: true,
          jobType: true,
          experienceLevel: true,
          location: true,
        },
      },
    },
  });

  if (recentViews.length === 0) {
    return [];
  }

  // Extract patterns from viewed jobs
  const skillCounts = new Map<string, number>();
  const jobTypes = new Map<string, number>();
  const experienceLevels = new Map<string, number>();

  recentViews.forEach((view) => {
    view.job.skills.forEach((skill) => {
      skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
    });
    jobTypes.set(view.job.jobType, (jobTypes.get(view.job.jobType) || 0) + 1);
    experienceLevels.set(
      view.job.experienceLevel,
      (experienceLevels.get(view.job.experienceLevel) || 0) + 1
    );
  });

  // Get most common skills (top 5)
  const topSkills = Array.from(skillCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([skill]) => skill);

  // Get most common job type
  const topJobType = Array.from(jobTypes.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  // Find similar jobs
  const whereConditions: any = {
    status: "ACTIVE",
    id: {
      notIn: recentViews.map((v) => v.jobId),
    },
  };

  if (topSkills.length > 0) {
    whereConditions.skills = { hasSome: topSkills };
  }

  if (topJobType) {
    whereConditions.jobType = topJobType;
  }

  const jobs = await db.job.findMany({
    where: whereConditions,
    select: { id: true },
    take: limit,
    orderBy: { postedAt: "desc" },
  });

  // Store recommendations
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 12);

  for (const job of jobs) {
    await db.jobRecommendation.upsert({
      where: {
        userId_jobId: {
          userId,
          jobId: job.id,
        },
      },
      create: {
        userId,
        jobId: job.id,
        score: 0.7,
        reason: "activity_based",
        expiresAt,
      },
      update: {
        score: 0.7,
        expiresAt,
      },
    });
  }

  return jobs.map((j) => j.id);
}

export async function generateTrendingRecommendations(
  userId: string,
  limit: number = 10
): Promise<string[]> {
  // Get jobs with most views in last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const trendingJobs = await db.jobView.groupBy({
    by: ["jobId"],
    where: {
      createdAt: { gte: sevenDaysAgo },
      job: { status: "ACTIVE" },
    },
    _count: { jobId: true },
    orderBy: { _count: { jobId: "desc" } },
    take: limit,
  });

  const jobIds = trendingJobs.map((t) => t.jobId);

  // Store recommendations
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 6);

  for (const jobId of jobIds) {
    await db.jobRecommendation.upsert({
      where: {
        userId_jobId: {
          userId,
          jobId,
        },
      },
      create: {
        userId,
        jobId,
        score: 0.6,
        reason: "trending",
        expiresAt,
      },
      update: {
        score: 0.6,
        expiresAt,
      },
    });
  }

  return jobIds;
}
