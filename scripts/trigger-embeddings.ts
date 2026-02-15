import { PrismaClient } from "@prisma/client";
import { queueEmbeddingGeneration, queueMatchGeneration } from "@/lib/queue";

const prisma = new PrismaClient();

async function triggerEmbeddings() {
  console.log("🚀 Triggering embedding generation for all data...\n");

  try {
    // Get all CVs
    const cvs = await prisma.cV.findMany({
      select: { id: true },
    });

    console.log(`Found ${cvs.length} CVs`);
    for (const cv of cvs) {
      await queueEmbeddingGeneration({ type: "cv", id: cv.id });
      console.log(`✓ Queued CV embedding: ${cv.id}`);
    }

    // Get all candidate profiles
    const candidateProfiles = await prisma.profile.findMany({
      where: {
        user: { role: "CANDIDATE" },
      },
      select: { id: true },
    });

    console.log(`\nFound ${candidateProfiles.length} candidate profiles`);
    for (const profile of candidateProfiles) {
      await queueEmbeddingGeneration({ type: "profile", id: profile.id });
      console.log(`✓ Queued profile embedding: ${profile.id}`);
    }

    // Get all active jobs
    const jobs = await prisma.job.findMany({
      where: { status: "ACTIVE" },
      select: { id: true },
    });

    console.log(`\nFound ${jobs.length} active jobs`);
    for (const job of jobs) {
      await queueEmbeddingGeneration({ type: "job", id: job.id });
      console.log(`✓ Queued job embedding: ${job.id}`);
    }

    console.log("\n⏳ Waiting for embeddings to complete (30 seconds)...");
    await new Promise((resolve) => setTimeout(resolve, 30000));

    // Trigger matching
    console.log("\n🎯 Triggering match generation...\n");

    for (const job of jobs) {
      await queueMatchGeneration({ type: "for-job", id: job.id });
      console.log(`✓ Queued job matches: ${job.id}`);
    }

    for (const profile of candidateProfiles) {
      await queueMatchGeneration({ type: "for-candidate", id: profile.id });
      console.log(`✓ Queued candidate matches: ${profile.id}`);
    }

    console.log("\n✅ All embeddings and matches queued!");
    console.log("\n⏳ Processing will take a few minutes...");
    console.log("   Monitor worker logs to see progress.");
    console.log("   Check Redis to see job queue status.");
  } catch (error) {
    console.error("Error:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

triggerEmbeddings();
