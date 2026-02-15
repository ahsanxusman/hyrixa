import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { generateEmbedding } from "@/lib/openrouter";
import { hybridJobSearch } from "@/lib/vector";
import { calculateMatchScore } from "@/lib/matching";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const searchParams = request.nextUrl.searchParams;

    const query = searchParams.get("q") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Filters
    const jobType = searchParams.getAll("jobType");
    const experienceLevel = searchParams.getAll("experienceLevel");
    const location = searchParams.get("location");
    const remote = searchParams.get("remote");
    const salaryMin = searchParams.get("salaryMin");
    const salaryMax = searchParams.get("salaryMax");
    const skills = searchParams.getAll("skills");
    const source = searchParams.get("source");

    // Build filters object
    const filters: any = {
      status: "ACTIVE",
    };

    if (jobType.length > 0) {
      filters.jobType = { in: jobType };
    }

    if (experienceLevel.length > 0) {
      filters.experienceLevel = { in: experienceLevel };
    }

    if (location) {
      filters.location = { contains: location, mode: "insensitive" };
    }

    if (remote === "true") {
      filters.remote = true;
    }

    if (salaryMin) {
      filters.salaryMin = { gte: parseInt(salaryMin) };
    }

    if (salaryMax) {
      filters.salaryMax = { lte: parseInt(salaryMax) };
    }

    if (skills.length > 0) {
      filters.skills = { hasSome: skills };
    }

    // Source filter
    if (source) {
      if (source === "INTERNAL") {
        filters.source = "INTERNAL";
      } else if (source === "EXTERNAL") {
        filters.source = { not: "INTERNAL" };
      } else {
        filters.source = source;
      }
    }

    let results: any[];
    let matchScores: Record<string, number> = {};

    if (query) {
      // Generate embedding for semantic search
      const queryEmbedding = await generateEmbedding(query);

      // Use hybrid search with correct argument order
      const searchResults = await hybridJobSearch(
        queryEmbedding, // queryEmbedding
        query, // keywordQuery
        filters, // filters
        limit, // limit
        offset // offset
      );

      // searchResults is Array<{ jobId: string; score: number }>
      // Now fetch full job details
      const jobIds = searchResults.map((r) => r.jobId);

      results = await db.job.findMany({
        where: {
          id: { in: jobIds },
          ...filters,
        },
        include: {
          companyProfile: {
            select: {
              companyName: true,
              companyLogo: true,
              companySize: true,
              industry: true,
            },
          },
        },
      });

      // Map scores to results
      searchResults.forEach((result) => {
        matchScores[result.jobId] = result.score;
      });

      // Sort results by score (highest first)
      results.sort((a, b) => {
        const scoreA = matchScores[a.id] || 0;
        const scoreB = matchScores[b.id] || 0;
        return scoreB - scoreA;
      });
    } else {
      // No query - just filter
      results = await db.job.findMany({
        where: filters,
        include: {
          companyProfile: {
            select: {
              companyName: true,
              companyLogo: true,
              companySize: true,
              industry: true,
            },
          },
        },
        orderBy: { postedAt: "desc" },
        take: limit,
        skip: offset,
      });
    }

    // Get candidate's profile for personalized match scores (if logged in)
    if (session?.user?.role === "CANDIDATE") {
      const profile = await db.profile.findUnique({
        where: { userId: session.user.id },
        include: {
          embedding: true,
          skills: true,
          experiences: true,
        },
      });

      if (profile) {
        // Calculate match scores for each job
        for (const job of results) {
          if (job && job.id) {
            try {
              const embeddingSimilarity = matchScores[job.id] || 0.5;

              // Correct argument order: (profile, job, embeddingSimilarity)
              const matchResult = calculateMatchScore(
                profile, // profile (first argument)
                job, // job (second argument)
                embeddingSimilarity // embeddingSimilarity (third argument)
              );

              // Extract the 'total' property (not 'score')
              matchScores[job.id] = matchResult.total;
            } catch (error) {
              console.error(
                `Failed to calculate match score for job ${job.id}:`,
                error
              );
              // Keep existing similarity score or default to 0.5
              matchScores[job.id] = matchScores[job.id] || 0.5;
            }
          }
        }
      }
    }

    // Count total results
    const total = await db.job.count({ where: filters });

    // Format results with source information
    const formattedResults = results.map((job: any) => ({
      ...job,
      matchScore: matchScores[job.id] || null,
      // Add display name for company (internal or external)
      displayCompanyName:
        job.source === "INTERNAL"
          ? job.companyProfile?.companyName
          : job.externalCompanyName,
      displayCompanyLogo:
        job.source === "INTERNAL"
          ? job.companyProfile?.companyLogo
          : job.externalCompanyLogo,
    }));

    // Save search history if logged in
    if (session?.user && query) {
      try {
        await db.searchHistory.create({
          data: {
            userId: session.user.id,
            query,
            filters: filters as any,
            resultsCount: total,
          },
        });
      } catch (error) {
        console.error("Failed to save search history:", error);
      }
    }

    return NextResponse.json({
      jobs: formattedResults,
      pagination: {
        page,
        limit,
        total,
        hasNext: offset + limit < total,
      },
    });
  } catch (error: any) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to search jobs" },
      { status: 500 }
    );
  }
}
