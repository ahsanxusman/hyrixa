import { Worker } from "bullmq";
import { db } from "@/lib/db";
import { generateEmbedding } from "@/lib/openrouter";
import {
  prepareProfileContent,
  prepareJobContent,
  prepareCVContent,
} from "@/lib/embedding-content";
import { extractTextFromCV } from "@/lib/cv-extraction";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const worker = new Worker(
  "embeddings",
  async (job) => {
    const { type, id } = job.data;

    console.log(`Processing embedding generation: ${type} ${id}`);

    try {
      if (type === "cv") {
        await generateCVEmbedding(id);
      } else if (type === "profile") {
        await generateProfileEmbedding(id);
      } else if (type === "job") {
        await generateJobEmbedding(id);
      } else {
        throw new Error(`Unknown embedding type: ${type}`);
      }

      console.log(`Successfully generated ${type} embedding for ${id}`);
    } catch (error) {
      console.error(`Failed to generate ${type} embedding for ${id}:`, error);
      throw error;
    }
  },
  { connection }
);

async function generateCVEmbedding(cvId: string) {
  const cv = await db.cV.findUnique({
    where: { id: cvId },
    include: {
      profile: {
        include: {
          skills: true,
          experiences: true,
          educations: true,
        },
      },
    },
  });

  if (!cv) {
    throw new Error("CV not found");
  }

  // Extract text if not already done
  let extractedText = cv.extractedText;
  if (!extractedText) {
    extractedText = await extractTextFromCV(cv.fileUrl);

    // Save extracted text
    await db.cV.update({
      where: { id: cvId },
      data: { extractedText },
    });
  }

  // Prepare content
  const content = prepareCVContent(extractedText, cv.profile);

  // Generate embedding
  const embedding = await generateEmbedding(content);

  // Store embedding
  await db.$executeRawUnsafe(
    `
    INSERT INTO "CVEmbedding" (id, cv_id, embedding, content, created_at, updated_at)
    VALUES ($1, $2, $3::vector, $4, NOW(), NOW())
    ON CONFLICT (cv_id)
    DO UPDATE SET embedding = $3::vector, content = $4, updated_at = NOW()
    `,
    `cv_emb_${cvId}`,
    cvId,
    `[${embedding.join(",")}]`,
    content
  );
}

async function generateProfileEmbedding(profileId: string) {
  const profile = await db.profile.findUnique({
    where: { id: profileId },
    include: {
      skills: true,
      experiences: true,
      educations: true,
    },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  // Prepare content
  const content = prepareProfileContent(profile);

  // Generate embedding
  const embedding = await generateEmbedding(content);

  // Store embedding
  await db.$executeRawUnsafe(
    `
    INSERT INTO "ProfileEmbedding" (id, profile_id, embedding, content, created_at, updated_at)
    VALUES ($1, $2, $3::vector, $4, NOW(), NOW())
    ON CONFLICT (profile_id)
    DO UPDATE SET embedding = $3::vector, content = $4, updated_at = NOW()
    `,
    `prof_emb_${profileId}`,
    profileId,
    `[${embedding.join(",")}]`,
    content
  );
}

async function generateJobEmbedding(jobId: string) {
  console.log(`Generating embedding for job: ${jobId}`);

  const job = await db.job.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error(`Job ${jobId} not found`);
  }

  // Log if this is an external job
  if (job.source !== "INTERNAL") {
    console.log(`Processing external job from ${job.source}: ${job.title}`);
  }

  const content = prepareJobContent(job);
  const embedding = await generateEmbedding(content);

  // Upsert embedding using raw SQL to handle vector type
  await db.$executeRaw`
    INSERT INTO "JobEmbedding" ("id", "jobId", "embedding", "createdAt", "updatedAt")
    VALUES (gen_random_uuid(), ${jobId}, ${embedding}::vector, NOW(), NOW())
    ON CONFLICT ("jobId") 
    DO UPDATE SET 
      "embedding" = ${embedding}::vector,
      "updatedAt" = NOW()
  `;

  console.log(`✓ Generated embedding for job ${jobId} (${job.source})`);
}

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("Embedding worker started");
