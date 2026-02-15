import { db } from "./db";

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);

  if (magnitude === 0) {
    return 0;
  }

  return dotProduct / magnitude;
}

export interface JobSearchFilters {
  jobType?: string[];
  experienceLevel?: string[];
  location?: string;
  remote?: boolean;
  salaryMin?: number;
  salaryMax?: number;
  skills?: string[];
  companySize?: string;
  industry?: string;
}

export async function semanticJobSearch(
  queryEmbedding: number[],
  filters: JobSearchFilters = {},
  limit: number = 20,
  offset: number = 0
): Promise<Array<{ jobId: string; score: number }>> {
  const embeddingString = `[${queryEmbedding.join(",")}]`;

  // Build WHERE clause for filters
  const whereConditions: string[] = ["j.status::text = $2"]; // Cast enum to text
  const params: any[] = [embeddingString, "ACTIVE"];
  let paramIndex = 3;

  if (filters.jobType && filters.jobType.length > 0) {
    whereConditions.push(`j.job_type::text = ANY($${paramIndex}::text[])`); // Cast enum to text
    params.push(filters.jobType);
    paramIndex++;
  }

  if (filters.experienceLevel && filters.experienceLevel.length > 0) {
    whereConditions.push(
      `j.experience_level::text = ANY($${paramIndex}::text[])`
    ); // Cast enum to text
    params.push(filters.experienceLevel);
    paramIndex++;
  }

  if (filters.location) {
    whereConditions.push(`j.location ILIKE $${paramIndex}`);
    params.push(`%${filters.location}%`);
    paramIndex++;
  }

  if (filters.remote !== undefined) {
    whereConditions.push(`j.remote = $${paramIndex}`);
    params.push(filters.remote);
    paramIndex++;
  }

  if (filters.salaryMin !== undefined) {
    whereConditions.push(`j.salary_max >= $${paramIndex}`);
    params.push(filters.salaryMin);
    paramIndex++;
  }

  if (filters.salaryMax !== undefined) {
    whereConditions.push(`j.salary_min <= $${paramIndex}`);
    params.push(filters.salaryMax);
    paramIndex++;
  }

  if (filters.skills && filters.skills.length > 0) {
    whereConditions.push(`j.skills && $${paramIndex}::text[]`);
    params.push(filters.skills);
    paramIndex++;
  }

  // Add company filters via join
  let companyJoin = "";
  if (filters.companySize || filters.industry) {
    companyJoin = 'INNER JOIN "Profile" p ON j.company_profile_id = p.id';

    if (filters.companySize) {
      whereConditions.push(`p.company_size = $${paramIndex}`);
      params.push(filters.companySize);
      paramIndex++;
    }

    if (filters.industry) {
      whereConditions.push(`p.industry ILIKE $${paramIndex}`);
      params.push(`%${filters.industry}%`);
      paramIndex++;
    }
  }

  params.push(limit, offset);

  const whereClause = whereConditions.join(" AND ");

  const query = `
    SELECT 
      j.id as job_id,
      1 - (je.embedding <=> $1::vector) as similarity
    FROM "JobEmbedding" je
    INNER JOIN "Job" j ON je.job_id = j.id
    ${companyJoin}
    WHERE ${whereClause}
    ORDER BY je.embedding <=> $1::vector
    LIMIT $${paramIndex}
    OFFSET $${paramIndex + 1}
  `;

  const results = await db.$queryRawUnsafe<
    Array<{ job_id: string; similarity: number }>
  >(query, ...params);

  // Return with 'score' property instead of 'similarity'
  return results.map((r) => ({
    jobId: r.job_id,
    score: r.similarity,
  }));
}

export async function hybridJobSearch(
  queryEmbedding: number[] | null,
  keywordQuery: string | null,
  filters: JobSearchFilters = {},
  limit: number = 20,
  offset: number = 0
): Promise<Array<{ jobId: string; score: number }>> {
  // If we have embedding, use semantic search
  if (queryEmbedding) {
    return semanticJobSearch(queryEmbedding, filters, limit, offset);
  }

  // Otherwise, use keyword search
  if (keywordQuery) {
    return keywordJobSearch(keywordQuery, filters, limit, offset);
  }

  // No query, just filter
  return filterOnlyJobSearch(filters, limit, offset);
}

async function keywordJobSearch(
  query: string,
  filters: JobSearchFilters,
  limit: number,
  offset: number
): Promise<Array<{ jobId: string; score: number }>> {
  const searchTerms = query.toLowerCase().split(" ").filter(Boolean);

  const whereConditions: any = {
    status: "ACTIVE",
  };

  // Apply filters
  if (filters.jobType && filters.jobType.length > 0) {
    whereConditions.jobType = { in: filters.jobType };
  }

  if (filters.experienceLevel && filters.experienceLevel.length > 0) {
    whereConditions.experienceLevel = { in: filters.experienceLevel };
  }

  if (filters.location) {
    whereConditions.location = {
      contains: filters.location,
      mode: "insensitive",
    };
  }

  if (filters.remote !== undefined) {
    whereConditions.remote = filters.remote;
  }

  if (filters.salaryMin !== undefined) {
    whereConditions.salaryMax = { gte: filters.salaryMin };
  }

  if (filters.salaryMax !== undefined) {
    whereConditions.salaryMin = { lte: filters.salaryMax };
  }

  if (filters.skills && filters.skills.length > 0) {
    whereConditions.skills = { hasSome: filters.skills };
  }

  // Build OR conditions for keyword search
  const orConditions = searchTerms.flatMap((term) => [
    { title: { contains: term, mode: "insensitive" as const } },
    { description: { contains: term, mode: "insensitive" as const } },
    { requirements: { contains: term, mode: "insensitive" as const } },
  ]);

  const jobs = await db.job.findMany({
    where: {
      ...whereConditions,
      OR: orConditions.length > 0 ? orConditions : undefined,
    },
    select: { id: true },
    take: limit,
    skip: offset,
  });

  // Simple scoring based on keyword matches
  return jobs.map((job) => ({
    jobId: job.id,
    score: 0.7, // Default score for keyword matches
  }));
}

async function filterOnlyJobSearch(
  filters: JobSearchFilters,
  limit: number,
  offset: number
): Promise<Array<{ jobId: string; score: number }>> {
  const whereConditions: any = {
    status: "ACTIVE",
  };

  if (filters.jobType && filters.jobType.length > 0) {
    whereConditions.jobType = { in: filters.jobType };
  }

  if (filters.experienceLevel && filters.experienceLevel.length > 0) {
    whereConditions.experienceLevel = { in: filters.experienceLevel };
  }

  if (filters.location) {
    whereConditions.location = {
      contains: filters.location,
      mode: "insensitive",
    };
  }

  if (filters.remote !== undefined) {
    whereConditions.remote = filters.remote;
  }

  if (filters.salaryMin !== undefined) {
    whereConditions.salaryMax = { gte: filters.salaryMin };
  }

  if (filters.salaryMax !== undefined) {
    whereConditions.salaryMin = { lte: filters.salaryMax };
  }

  if (filters.skills && filters.skills.length > 0) {
    whereConditions.skills = { hasSome: filters.skills };
  }

  const jobs = await db.job.findMany({
    where: whereConditions,
    select: { id: true },
    orderBy: { postedAt: "desc" },
    take: limit,
    skip: offset,
  });

  return jobs.map((job) => ({
    jobId: job.id,
    score: 0.5, // Neutral score for filter-only results
  }));
}

export async function findSimilarJobs(
  embedding: number[],
  limit: number = 10,
  threshold: number = 0.6
): Promise<Array<{ jobId: string; similarity: number }>> {
  // Using raw SQL for vector similarity search with pgvector
  const embeddingString = `[${embedding.join(",")}]`;

  const results = await db.$queryRawUnsafe<
    Array<{ job_id: string; similarity: number }>
  >(
    `
    SELECT 
      job_id,
      1 - (embedding <=> $1::vector) as similarity
    FROM "JobEmbedding"
    WHERE 1 - (embedding <=> $1::vector) >= $2
    ORDER BY embedding <=> $1::vector
    LIMIT $3
    `,
    embeddingString,
    threshold,
    limit
  );

  return results.map((r) => ({
    jobId: r.job_id,
    similarity: r.similarity,
  }));
}

export async function findSimilarCandidates(
  embedding: number[],
  limit: number = 10,
  threshold: number = 0.6
): Promise<Array<{ profileId: string; similarity: number }>> {
  const embeddingString = `[${embedding.join(",")}]`;

  const results = await db.$queryRawUnsafe<
    Array<{ profile_id: string; similarity: number }>
  >(
    `
    SELECT 
      profile_id,
      1 - (embedding <=> $1::vector) as similarity
    FROM "ProfileEmbedding"
    WHERE 1 - (embedding <=> $1::vector) >= $2
    ORDER BY embedding <=> $1::vector
    LIMIT $3
    `,
    embeddingString,
    threshold,
    limit
  );

  return results.map((r) => ({
    profileId: r.profile_id,
    similarity: r.similarity,
  }));
}
