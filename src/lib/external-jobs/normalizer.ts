import { ExternalJobResult, NormalizedJob } from "@/types/next-auth";
import { ensureExperienceLevel, ensureJobType } from "./type-guards";

export class JobNormalizer {
  normalize(externalJob: ExternalJobResult): NormalizedJob {
    return {
      title: this.normalizeTitle(externalJob.title),
      description: this.normalizeDescription(externalJob.description),
      requirements: this.normalizeRequirements(externalJob.requirements),
      responsibilities: this.normalizeResponsibilities(
        externalJob.responsibilities
      ),
      benefits: this.normalizeBenefits(externalJob.benefits),
      jobType: ensureJobType(this.normalizeJobType(externalJob.jobType)),
      experienceLevel: ensureExperienceLevel(
        this.normalizeExperienceLevel(externalJob.experienceLevel)
      ),
      location: this.normalizeLocation(externalJob.location),
      remote: externalJob.remote,
      salaryMin: externalJob.salaryMin,
      salaryMax: externalJob.salaryMax,
      salaryCurrency: externalJob.salaryCurrency || "USD",
      skills: this.normalizeSkills(externalJob.skills),
      source: externalJob.source,
      externalId: externalJob.externalId,
      externalUrl: externalJob.externalUrl,
      externalCompanyName: externalJob.companyName,
      externalCompanyLogo: externalJob.companyLogo,
      sourceMetadata: externalJob.sourceMetadata,
      postedAt: externalJob.postedAt,
      expiresAt: externalJob.expiresAt,
    };
  }

  private normalizeTitle(title: string): string {
    // Clean up title
    return title.trim().replace(/\s+/g, " ").substring(0, 200); // Limit length
  }

  private normalizeDescription(description: string): string {
    // Clean up description
    let cleaned = description
      .trim()
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n");

    // Remove common HTML entities
    cleaned = cleaned
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"');

    return cleaned;
  }

  private normalizeRequirements(requirements?: string): string {
    if (!requirements) return "Requirements not specified";

    let cleaned = requirements.trim();

    // If it's a list, format it properly
    if (cleaned.includes("\n•") || cleaned.includes("\n-")) {
      return cleaned;
    }

    // If it's a paragraph, break it up
    if (cleaned.length > 200 && !cleaned.includes("\n")) {
      // Try to split on common delimiters
      const sentences = cleaned
        .split(/[.;]/)
        .filter((s) => s.trim().length > 0);
      if (sentences.length > 1) {
        return sentences.map((s) => `• ${s.trim()}`).join("\n");
      }
    }

    return cleaned;
  }

  private normalizeResponsibilities(
    responsibilities?: string
  ): string | undefined {
    if (!responsibilities) return undefined;

    let cleaned = responsibilities.trim();

    // Format as list if not already
    if (!cleaned.includes("\n•") && !cleaned.includes("\n-")) {
      const sentences = cleaned
        .split(/[.;]/)
        .filter((s) => s.trim().length > 0);
      if (sentences.length > 1) {
        return sentences.map((s) => `• ${s.trim()}`).join("\n");
      }
    }

    return cleaned;
  }

  private normalizeBenefits(benefits?: string): string | undefined {
    if (!benefits) return undefined;

    let cleaned = benefits.trim();

    // Format as list if not already
    if (!cleaned.includes("\n•") && !cleaned.includes("\n-")) {
      const items = cleaned.split(/[,;]/).filter((s) => s.trim().length > 0);
      if (items.length > 1) {
        return items.map((s) => `• ${s.trim()}`).join("\n");
      }
    }

    return cleaned;
  }

  private normalizeJobType(jobType?: string): string {
    if (!jobType) return "FULL_TIME";

    const type = jobType.toUpperCase().replace(/[^A-Z_]/g, "");

    const validTypes = [
      "FULL_TIME",
      "PART_TIME",
      "CONTRACT",
      "INTERNSHIP",
      "FREELANCE",
    ];
    if (validTypes.includes(type)) {
      return type;
    }

    return "FULL_TIME";
  }

  private normalizeExperienceLevel(level?: string): string {
    if (!level) return "MID_LEVEL";

    const normalized = level.toUpperCase().replace(/[^A-Z_]/g, "");

    const validLevels = [
      "ENTRY_LEVEL",
      "MID_LEVEL",
      "SENIOR_LEVEL",
      "LEAD",
      "EXECUTIVE",
    ];
    if (validLevels.includes(normalized)) {
      return normalized;
    }

    return "MID_LEVEL";
  }

  private normalizeLocation(location: string): string {
    // Clean up location
    let cleaned = location.trim().replace(/\s+/g, " ").replace(/,\s*,/g, ",");

    // If it's just "Remote" or similar, standardize it
    if (/^remote$/i.test(cleaned)) {
      return "Remote";
    }

    return cleaned.substring(0, 200);
  }

  private normalizeSkills(skills: string[]): string[] {
    // Clean up and deduplicate skills
    const normalized = skills
      .map((skill) => skill.trim())
      .filter((skill) => skill.length > 0 && skill.length < 50)
      .map((skill) => {
        // Standardize common variations
        const lower = skill.toLowerCase();
        if (lower === "javascript" || lower === "js") return "JavaScript";
        if (lower === "typescript" || lower === "ts") return "TypeScript";
        if (lower === "python" || lower === "py") return "Python";
        if (lower === "react" || lower === "reactjs" || lower === "react.js")
          return "React";
        if (lower === "node" || lower === "nodejs" || lower === "node.js")
          return "Node.js";
        return skill;
      });

    // Remove duplicates (case-insensitive)
    const unique = Array.from(
      new Map(normalized.map((s) => [s.toLowerCase(), s])).values()
    );

    return unique.slice(0, 30); // Limit to 30 skills
  }

  batchNormalize(externalJobs: ExternalJobResult[]): NormalizedJob[] {
    return externalJobs.map((job) => this.normalize(job));
  }
}
