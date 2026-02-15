import {
  ExternalJobResult,
  ExternalJobSearchParams,
  JobSource,
} from "@/types/next-auth";

interface JSearchJobData {
  job_id: string;
  employer_name: string;
  employer_logo?: string;
  job_title: string;
  job_description: string;
  job_apply_link: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_is_remote: boolean;
  job_employment_type?: string;
  job_required_experience?: {
    required_experience_in_months?: number;
  };
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_posted_at_timestamp?: number;
  job_required_skills?: string[];
  job_highlights?: {
    Qualifications?: string[];
    Responsibilities?: string[];
    Benefits?: string[];
  };
}

interface JSearchResponse {
  status: string;
  data: JSearchJobData[];
  error?: string;
}

export class JSearchService {
  private apiKey: string;
  private apiHost: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.JSEARCH_API_KEY || "";
    this.apiHost = process.env.JSEARCH_API_HOST || "jsearch.p.rapidapi.com";
    this.baseUrl = `https://${this.apiHost}`;

    if (!this.apiKey) {
      throw new Error("JSEARCH_API_KEY is not configured");
    }
  }

  async searchJobs(
    params: ExternalJobSearchParams
  ): Promise<ExternalJobResult[]> {
    try {
      const url = new URL(`${this.baseUrl}/search`);

      // Build query parameters
      url.searchParams.set("query", params.query);

      if (params.location) {
        url.searchParams.set("location", params.location);
      }

      if (params.remote) {
        url.searchParams.set("remote_jobs_only", "true");
      }

      if (params.jobType) {
        url.searchParams.set("employment_types", params.jobType);
      }

      if (params.datePosted) {
        url.searchParams.set("date_posted", params.datePosted);
      }

      if (params.page) {
        url.searchParams.set("page", params.page.toString());
      }

      if (params.numPages) {
        url.searchParams.set("num_pages", params.numPages.toString());
      }

      // Make API request
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": this.apiKey,
          "X-RapidAPI-Host": this.apiHost,
        },
      });

      if (!response.ok) {
        throw new Error(
          `JSearch API error: ${response.status} ${response.statusText}`
        );
      }

      const data: JSearchResponse = await response.json();

      if (data.status !== "OK") {
        throw new Error(`JSearch API returned status: ${data.status}`);
      }

      // Transform results
      return data.data.map((job) => this.transformJob(job));
    } catch (error: any) {
      console.error("JSearch API error:", error);
      throw new Error(`Failed to fetch jobs from JSearch: ${error.message}`);
    }
  }

  private transformJob(job: JSearchJobData): ExternalJobResult {
    // Determine source based on job apply link
    let source: JobSource = "OTHER";
    if (job.job_apply_link?.includes("linkedin.com")) {
      source = "LINKEDIN";
    } else if (job.job_apply_link?.includes("indeed.com")) {
      source = "INDEED";
    } else if (job.job_apply_link?.includes("glassdoor.com")) {
      source = "GLASSDOOR";
    } else if (job.job_apply_link?.includes("ziprecruiter.com")) {
      source = "ZIPRECRUITER";
    }

    // Build location string
    const locationParts = [job.job_city, job.job_state, job.job_country].filter(
      Boolean
    );
    const location = locationParts.join(", ") || "Remote";

    // Extract experience level
    const experienceLevel = this.mapExperienceLevel(
      job.job_required_experience?.required_experience_in_months
    );

    // Extract job type
    const jobType = this.mapJobType(job.job_employment_type);

    // Extract skills
    const skills = job.job_required_skills || [];

    // Extract requirements, responsibilities, benefits
    const requirements = job.job_highlights?.Qualifications?.join("\n• ") || "";
    const responsibilities =
      job.job_highlights?.Responsibilities?.join("\n• ") || "";
    const benefits = job.job_highlights?.Benefits?.join("\n• ") || "";

    // Calculate expiry date (30 days from posted date)
    let expiresAt: Date | undefined;
    if (job.job_posted_at_timestamp) {
      expiresAt = new Date(job.job_posted_at_timestamp * 1000);
      expiresAt.setDate(expiresAt.getDate() + 30);
    }

    return {
      externalId: job.job_id,
      source,
      title: job.job_title,
      description: job.job_description,
      companyName: job.employer_name,
      companyLogo: job.employer_logo,
      location,
      remote: job.job_is_remote,
      jobType,
      experienceLevel,
      salaryMin: job.job_min_salary,
      salaryMax: job.job_max_salary,
      salaryCurrency: job.job_salary_currency || "USD",
      skills,
      requirements,
      responsibilities,
      benefits,
      externalUrl: job.job_apply_link,
      postedAt: job.job_posted_at_timestamp
        ? new Date(job.job_posted_at_timestamp * 1000)
        : undefined,
      expiresAt,
      sourceMetadata: {
        rawData: job,
      },
    };
  }

  private mapExperienceLevel(months?: number): string {
    if (!months) return "MID_LEVEL";

    if (months <= 24) return "ENTRY_LEVEL"; // 0-2 years
    if (months <= 60) return "MID_LEVEL"; // 2-5 years
    if (months <= 96) return "SENIOR_LEVEL"; // 5-8 years
    if (months <= 144) return "LEAD"; // 8-12 years
    return "EXECUTIVE"; // 12+ years
  }

  private mapJobType(employmentType?: string): string {
    if (!employmentType) return "FULL_TIME";

    const type = employmentType.toUpperCase();

    if (type.includes("FULL")) return "FULL_TIME";
    if (type.includes("PART")) return "PART_TIME";
    if (type.includes("CONTRACT")) return "CONTRACT";
    if (type.includes("INTERN")) return "INTERNSHIP";
    if (type.includes("FREELANCE")) return "FREELANCE";

    return "FULL_TIME";
  }

  async getJobDetails(jobId: string): Promise<ExternalJobResult | null> {
    try {
      const url = new URL(`${this.baseUrl}/job-details`);
      url.searchParams.set("job_id", jobId);

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": this.apiKey,
          "X-RapidAPI-Host": this.apiHost,
        },
      });

      if (!response.ok) {
        throw new Error(`JSearch API error: ${response.status}`);
      }

      const data: JSearchResponse = await response.json();

      if (data.status !== "OK" || !data.data || data.data.length === 0) {
        return null;
      }

      return this.transformJob(data.data[0]);
    } catch (error: any) {
      console.error("JSearch job details error:", error);
      return null;
    }
  }
}
