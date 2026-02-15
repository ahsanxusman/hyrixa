import { parse } from "csv-parse/sync";

export interface JobUploadRow {
  title: string;
  description: string;
  requirements: string;
  responsibilities?: string;
  benefits?: string;
  jobType: string;
  experienceLevel: string;
  location: string;
  remote: boolean;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  skills: string[];
  status?: string;
}

export interface ParsedJobData {
  valid: JobUploadRow[];
  invalid: Array<{
    row: number;
    data: any;
    errors: string[];
  }>;
}

const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
];
const EXPERIENCE_LEVELS = [
  "ENTRY_LEVEL",
  "MID_LEVEL",
  "SENIOR_LEVEL",
  "LEAD",
  "EXECUTIVE",
];
const STATUSES = ["DRAFT", "ACTIVE", "CLOSED", "ARCHIVED"];

export function parseJobCSV(csvContent: string): ParsedJobData {
  const result: ParsedJobData = {
    valid: [],
    invalid: [],
  };

  try {
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    records.forEach((record: any, index: number) => {
      const errors: string[] = [];

      // Validate required fields
      if (!record.title || record.title.trim().length < 3) {
        errors.push("Title is required and must be at least 3 characters");
      }

      if (!record.description || record.description.trim().length < 50) {
        errors.push(
          "Description is required and must be at least 50 characters"
        );
      }

      if (!record.requirements || record.requirements.trim().length < 20) {
        errors.push(
          "Requirements is required and must be at least 20 characters"
        );
      }

      if (
        !record.jobType ||
        !JOB_TYPES.includes(record.jobType.toUpperCase())
      ) {
        errors.push(`Job type must be one of: ${JOB_TYPES.join(", ")}`);
      }

      if (
        !record.experienceLevel ||
        !EXPERIENCE_LEVELS.includes(record.experienceLevel.toUpperCase())
      ) {
        errors.push(
          `Experience level must be one of: ${EXPERIENCE_LEVELS.join(", ")}`
        );
      }

      if (!record.location || record.location.trim().length === 0) {
        errors.push("Location is required");
      }

      // Parse skills (comma-separated)
      const skills = record.skills
        ? record.skills
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

      if (skills.length === 0) {
        errors.push("At least one skill is required");
      }

      // Validate salary
      if (record.salaryMin && record.salaryMax) {
        const min = parseFloat(record.salaryMin);
        const max = parseFloat(record.salaryMax);

        if (isNaN(min) || isNaN(max)) {
          errors.push("Salary must be a valid number");
        } else if (min > max) {
          errors.push("Minimum salary cannot be greater than maximum salary");
        }
      }

      // Validate status
      if (record.status && !STATUSES.includes(record.status.toUpperCase())) {
        errors.push(`Status must be one of: ${STATUSES.join(", ")}`);
      }

      if (errors.length > 0) {
        result.invalid.push({
          row: index + 2, // +2 because CSV is 1-indexed and has header row
          data: record,
          errors,
        });
      } else {
        result.valid.push({
          title: record.title.trim(),
          description: record.description.trim(),
          requirements: record.requirements.trim(),
          responsibilities: record.responsibilities?.trim() || undefined,
          benefits: record.benefits?.trim() || undefined,
          jobType: record.jobType.toUpperCase(),
          experienceLevel: record.experienceLevel.toUpperCase(),
          location: record.location.trim(),
          remote:
            record.remote?.toLowerCase() === "true" ||
            record.remote?.toLowerCase() === "yes",
          salaryMin: record.salaryMin
            ? parseFloat(record.salaryMin)
            : undefined,
          salaryMax: record.salaryMax
            ? parseFloat(record.salaryMax)
            : undefined,
          salaryCurrency: record.salaryCurrency || "USD",
          skills,
          status: record.status?.toUpperCase() || "DRAFT",
        });
      }
    });
  } catch (error: any) {
    throw new Error(`Failed to parse CSV: ${error.message}`);
  }

  return result;
}

export function generateJobCSVTemplate(): string {
  const headers = [
    "title",
    "description",
    "requirements",
    "responsibilities",
    "benefits",
    "jobType",
    "experienceLevel",
    "location",
    "remote",
    "salaryMin",
    "salaryMax",
    "salaryCurrency",
    "skills",
    "status",
  ];

  const exampleRow = [
    "Senior Software Engineer",
    "We are looking for an experienced software engineer to join our team. You will work on building scalable web applications using modern technologies.",
    "Bachelor's degree in Computer Science or related field. 5+ years of experience in software development. Strong knowledge of React and Node.js.",
    "Design and implement new features. Review code from team members. Mentor junior developers.",
    "Health insurance, 401k matching, flexible work hours, remote work options",
    "FULL_TIME",
    "SENIOR_LEVEL",
    "San Francisco, CA",
    "true",
    "120000",
    "180000",
    "USD",
    "React, Node.js, TypeScript, PostgreSQL",
    "ACTIVE",
  ];

  return [headers.join(","), exampleRow.join(",")].join("\n");
}
