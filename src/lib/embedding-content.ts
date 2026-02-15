import { Profile, Skill, Experience, Education, Job } from "@prisma/client";

type ProfileWithRelations = Profile & {
  skills: Skill[];
  experiences: Experience[];
  educations: Education[];
};

export function prepareProfileContent(profile: ProfileWithRelations): string {
  const parts: string[] = [];

  // Basic info
  parts.push(`Name: ${profile.fullName}`);

  if (profile.title) {
    parts.push(`Title: ${profile.title}`);
  }

  if (profile.bio) {
    parts.push(`Bio: ${profile.bio}`);
  }

  if (profile.location) {
    parts.push(`Location: ${profile.location}`);
  }

  if (profile.yearsOfExperience) {
    parts.push(`Years of Experience: ${profile.yearsOfExperience}`);
  }

  // Skills
  if (profile.skills.length > 0) {
    const skillsList = profile.skills
      .map((s) => `${s.name}${s.level ? ` (${s.level})` : ""}`)
      .join(", ");
    parts.push(`Skills: ${skillsList}`);
  }

  // Experience
  if (profile.experiences.length > 0) {
    parts.push("Experience:");
    profile.experiences.forEach((exp) => {
      parts.push(
        `- ${exp.title} at ${exp.company}${
          exp.location ? `, ${exp.location}` : ""
        }` + `${exp.description ? `. ${exp.description}` : ""}`
      );
    });
  }

  // Education
  if (profile.educations.length > 0) {
    parts.push("Education:");
    profile.educations.forEach((edu) => {
      parts.push(
        `- ${edu.degree} in ${edu.fieldOfStudy} from ${edu.institution}` +
          `${edu.description ? `. ${edu.description}` : ""}`
      );
    });
  }

  return parts.join("\n");
}

export function prepareJobContent(job: Job): string {
  const parts: string[] = [];

  parts.push(`Job Title: ${job.title}`);
  parts.push(`Job Type: ${job.jobType.replace("_", " ")}`);
  parts.push(`Experience Level: ${job.experienceLevel.replace("_", " ")}`);
  parts.push(`Location: ${job.location}${job.remote ? " (Remote)" : ""}`);

  parts.push(`Description: ${job.description}`);
  parts.push(`Requirements: ${job.requirements}`);

  if (job.responsibilities) {
    parts.push(`Responsibilities: ${job.responsibilities}`);
  }

  if (job.benefits) {
    parts.push(`Benefits: ${job.benefits}`);
  }

  if (job.skills.length > 0) {
    parts.push(`Required Skills: ${job.skills.join(", ")}`);
  }

  return parts.join("\n");
}

export function prepareCVContent(
  cvText: string,
  profile: ProfileWithRelations
): string {
  // Combine CV text with profile data for richer context
  const profileContent = prepareProfileContent(profile);
  return `${cvText}\n\n${profileContent}`;
}
