import { JobType, ExperienceLevel, JobSource } from "@prisma/client";

export function isValidJobType(value: string): value is JobType {
  return [
    "FULL_TIME",
    "PART_TIME",
    "CONTRACT",
    "INTERNSHIP",
    "FREELANCE",
  ].includes(value);
}

export function isValidExperienceLevel(
  value: string
): value is ExperienceLevel {
  return [
    "ENTRY_LEVEL",
    "MID_LEVEL",
    "SENIOR_LEVEL",
    "LEAD",
    "EXECUTIVE",
  ].includes(value);
}

export function isValidJobSource(value: string): value is JobSource {
  return [
    "INTERNAL",
    "LINKEDIN",
    "INDEED",
    "GLASSDOOR",
    "ZIPRECRUITER",
    "OTHER",
  ].includes(value);
}

export function ensureJobType(value: string): JobType {
  if (isValidJobType(value)) {
    return value;
  }
  console.warn(`Invalid job type: ${value}, defaulting to FULL_TIME`);
  return "FULL_TIME";
}

export function ensureExperienceLevel(value: string): ExperienceLevel {
  if (isValidExperienceLevel(value)) {
    return value;
  }
  console.warn(`Invalid experience level: ${value}, defaulting to MID_LEVEL`);
  return "MID_LEVEL";
}

export function ensureJobSource(value: string): JobSource {
  if (isValidJobSource(value)) {
    return value;
  }
  console.warn(`Invalid job source: ${value}, defaulting to OTHER`);
  return "OTHER";
}
