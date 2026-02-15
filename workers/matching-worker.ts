import { Worker } from "bullmq";
import { db } from "@/lib/db";
import { findSimilarCandidates, findSimilarJobs } from "@/lib/vector";
import { calculateMatchScore } from "@/lib/matching";
import { Prisma } from "@prisma/client";
import Redis from "ioredis";
import { notifyNewMatch } from "@/lib/notifications";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const MATCH_THRESHOLD = parseFloat(process.env.MATCH_THRESHOLD || "0.6");
const MAX_MATCHES = parseInt(process.env.MAX_MATCHES_PER_JOB || "50");

const worker = new Worker(
  "matching",
  async (job) => {
    const { type, id } = job.data;

    console.log(`Processing match generation: ${type} ${id}`);

    try {
      if (type === "for-job") {
        await generateMatchesForJob(id);
      } else if (type === "for-candidate") {
        await generateMatchesForCandidate(id);
      }

      console.log(`Successfully generated matches: ${type} ${id}`);
    } catch (error) {
      console.error(`Failed to generate matches: ${type} ${id}`, error);
      throw error;
    }
  },
  { connection }
);

async function generateMatchesForJob(jobId: string) {
  console.log(`Generating matches for job: ${jobId}`);

  const job = await db.job.findUnique({
    where: { id: jobId },
    include: {
      embedding: true,
      companyProfile: {
        select: {
          companyName: true,
        },
      },
    },
  });

  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  if (!job.embedding) {
    console.log(`Job ${jobId} has no embedding yet, skipping match generation`);
    return;
  }

  // Log if this is an external job
  if (job.source !== "INTERNAL") {
    console.log(
      `Generating matches for external job from ${job.source}: ${job.title}`
    );
  }

  // Get embedding as number array using raw query
  const embeddingResult = await db.$queryRaw<Array<{ embedding: string }>>`
    SELECT embedding::text as embedding 
    FROM "JobEmbedding" 
    WHERE "jobId" = ${jobId}
  `;

  if (!embeddingResult || embeddingResult.length === 0) {
    console.log(`Job ${jobId} has no embedding vector, skipping`);
    return;
  }

  const embedding = JSON.parse(embeddingResult[0].embedding) as number[];

  // Find similar candidates
  const similarCandidates = await findSimilarCandidates(
    embedding,
    MAX_MATCHES * 2,
    MATCH_THRESHOLD * 0.5
  );

  console.log(`Found ${similarCandidates.length} potential candidate matches`);

  const matches: Array<{
    jobId: string;
    candidateId: string;
    score: number;
    skillMatch: number;
    experienceMatch: number;
    locationMatch: number;
    explanation: Prisma.InputJsonValue;
  }> = [];

  for (const candidate of similarCandidates) {
    // Fix: Use profileId from findSimilarCandidates
    const profile = await db.profile.findUnique({
      where: { id: candidate.profileId },
      include: {
        skills: true,
        experiences: true,
      },
    });

    if (!profile) continue;

    // Call with correct argument order (profile, job, embeddingSimilarity)
    const matchResult = calculateMatchScore(profile, job, candidate.similarity);

    // Use matchResult.total
    if (matchResult.total >= MATCH_THRESHOLD) {
      matches.push({
        jobId,
        candidateId: candidate.profileId, // Fix: Use profileId
        score: matchResult.total,
        skillMatch: matchResult.skillMatch,
        experienceMatch: matchResult.experienceMatch,
        locationMatch: matchResult.locationMatch,
        explanation:
          matchResult.explanation as unknown as Prisma.InputJsonValue,
      });
    }
  }

  // Sort by score and limit
  matches.sort((a, b) => b.score - a.score);
  const topMatches = matches.slice(0, MAX_MATCHES);

  // Delete old matches for this job
  await db.match.deleteMany({
    where: { jobId },
  });

  // Create new matches
  if (topMatches.length > 0) {
    await db.match.createMany({
      data: topMatches,
    });

    console.log(`✓ Created ${topMatches.length} matches for job ${jobId}`);

    // Notify candidates about top matches (only if internal job or high match score)
    const shouldNotify = job.source === "INTERNAL" || job.source === "LINKEDIN";
    if (shouldNotify) {
      for (const match of topMatches.slice(0, 5)) {
        if (match.score >= 0.75) {
          try {
            const profile = await db.profile.findUnique({
              where: { id: match.candidateId },
            });

            if (profile) {
              await notifyNewMatch({
                userId: profile.userId,
                jobId,
                jobTitle: job.title,
                companyName:
                  job.source === "INTERNAL"
                    ? job.companyProfile?.companyName || "Company"
                    : job.externalCompanyName || "Company",
                matchScore: match.score,
              });
            }
          } catch (error) {
            console.error(
              `Failed to notify candidate ${match.candidateId}:`,
              error
            );
          }
        }
      }
    }
  } else {
    console.log(`No matches above threshold for job ${jobId}`);
  }
}

async function generateMatchesForCandidate(profileId: string) {
  console.log(`Generating matches for candidate: ${profileId}`);

  // Get profile with embedding
  const profile = await db.profile.findUnique({
    where: { id: profileId },
    include: {
      embedding: true,
      skills: true,
      experiences: true,
    },
  });

  if (!profile) {
    throw new Error(`Profile ${profileId} not found`);
  }

  if (!profile.embedding) {
    console.log(
      `Profile ${profileId} has no embedding yet, skipping match generation`
    );
    return;
  }

  // Get embedding as number array using raw query
  const embeddingResult = await db.$queryRaw<Array<{ embedding: string }>>`
    SELECT embedding::text as embedding 
    FROM "ProfileEmbedding" 
    WHERE "profileId" = ${profileId}
  `;

  if (!embeddingResult || embeddingResult.length === 0) {
    console.log(`Profile ${profileId} has no embedding vector, skipping`);
    return;
  }

  const embedding = JSON.parse(embeddingResult[0].embedding) as number[];

  // Find similar jobs
  const similarJobs = await findSimilarJobs(
    embedding,
    MAX_MATCHES * 2,
    MATCH_THRESHOLD * 0.5
  );

  console.log(`Found ${similarJobs.length} potential job matches`);

  if (similarJobs.length === 0) {
    console.log(`No jobs found for candidate ${profileId}`);
    return;
  }

  // Get job details
  const jobIds = similarJobs.map((j) => j.jobId);
  const jobs = await db.job.findMany({
    where: {
      id: { in: jobIds },
      status: "ACTIVE",
    },
  });

  // Calculate match scores
  const matches: Array<{
    jobId: string;
    candidateId: string;
    score: number;
    skillMatch: number;
    experienceMatch: number;
    locationMatch: number;
    explanation: Prisma.InputJsonValue;
  }> = jobs.map((job) => {
    const similarity =
      similarJobs.find((j) => j.jobId === job.id)?.similarity || 0;

    // Call with correct argument order (profile, job, embeddingSimilarity)
    const matchResult = calculateMatchScore(profile, job, similarity);

    return {
      jobId: job.id,
      candidateId: profileId,
      score: matchResult.total,
      skillMatch: matchResult.skillMatch,
      experienceMatch: matchResult.experienceMatch,
      locationMatch: matchResult.locationMatch,
      explanation: matchResult.explanation as unknown as Prisma.InputJsonValue,
    };
  });

  // Filter by threshold and sort
  const validMatches = matches
    .filter((m) => m.score >= MATCH_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_MATCHES);

  // Delete old matches for this candidate
  await db.match.deleteMany({
    where: { candidateId: profileId },
  });

  // Create new matches
  if (validMatches.length > 0) {
    await db.match.createMany({
      data: validMatches,
    });

    console.log(
      `✓ Created ${validMatches.length} matches for candidate ${profileId}`
    );
  } else {
    console.log(`No matches above threshold for candidate ${profileId}`);
  }
}

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("Matching worker started");
