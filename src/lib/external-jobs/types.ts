export type JobSource =
  | "INTERNAL"
  | "LINKEDIN"
  | "INDEED"
  | "GLASSDOOR"
  | "ZIPRECRUITER"
  | "OTHER";

export interface ExternalJobSearchParams {
  query: string;
  location?: string;
  remote?: boolean;
  jobType?: string;
  experienceLevel?: string;
  datePosted?: "today" | "week" | "month" | "all";
  page?: number;
  numPages?: number;
}

export interface ExternalJobResult {
  externalId: string;
  source: JobSource;
  title: string;
  description: string;
  companyName: string;
  companyLogo?: string;
  location: string;
  remote: boolean;
  jobType?: string;
  experienceLevel?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  skills: string[];
  requirements?: string;
  responsibilities?: string;
  benefits?: string;
  externalUrl: string;
  postedAt?: Date;
  expiresAt?: Date;
  sourceMetadata?: any;
}

export interface NormalizedJob {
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
  salaryCurrency: string;
  skills: string[];
  source: JobSource;
  externalId: string;
  externalUrl: string;
  externalCompanyName: string;
  externalCompanyLogo?: string;
  sourceMetadata?: any;
  postedAt?: Date;
  expiresAt?: Date;
}

export interface SyncResult {
  imported: number;
  updated: number;
  expired: number;
  skipped: number;
  errors: string[];
}
