import { JSearchService } from "./jsearch";
import { JobNormalizer } from "./normalizer";
import { ExternalJobSearchParams, NormalizedJob } from "./types";

export class ExternalJobService {
  private jsearch: JSearchService;
  private normalizer: JobNormalizer;

  constructor() {
    this.jsearch = new JSearchService();
    this.normalizer = new JobNormalizer();
  }

  async searchJobs(params: ExternalJobSearchParams): Promise<NormalizedJob[]> {
    try {
      console.log("Searching external jobs:", params);

      // Fetch from JSearch
      const results = await this.jsearch.searchJobs(params);

      console.log(`Found ${results.length} jobs from JSearch`);

      // Normalize the results
      const normalized = this.normalizer.batchNormalize(results);

      return normalized;
    } catch (error: any) {
      console.error("External job search error:", error);
      throw error;
    }
  }

  async getJobDetails(jobId: string): Promise<NormalizedJob | null> {
    try {
      const result = await this.jsearch.getJobDetails(jobId);

      if (!result) {
        return null;
      }

      return this.normalizer.normalize(result);
    } catch (error: any) {
      console.error("External job details error:", error);
      return null;
    }
  }

  async searchBySource(
    source: "LINKEDIN" | "INDEED" | "GLASSDOOR",
    params: ExternalJobSearchParams
  ): Promise<NormalizedJob[]> {
    // Search and filter by source
    const results = await this.searchJobs(params);

    return results.filter((job) => job.source === source);
  }
}

// Export types
export * from "./types";
export { JSearchService } from "./jsearch";
export { JobNormalizer } from "./normalizer";
