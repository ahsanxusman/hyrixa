import { Profile, Job, Skill, Experience } from "@prisma/client";

type ProfileWithRelations = Profile & {
  skills: Skill[];
  experiences: Experience[];
};

interface MatchScore {
  total: number;
  skillMatch: number;
  experienceMatch: number;
  locationMatch: number;
  explanation: MatchExplanation;
}

interface MatchExplanation {
  matchedSkills: string[];
  missingSkills: string[];
  experienceLevel: string;
  locationCompatibility: string;
  highlights: string[];
}

export function calculateMatchScore(
  profile: ProfileWithRelations,
  job: Job,
  embeddingSimilarity: number
): MatchScore {
  // Skill matching (40% weight)
  const skillScore = calculateSkillMatch(profile.skills, job.skills);

  // Experience matching (30% weight)
  const experienceScore = calculateExperienceMatch(
    profile.yearsOfExperience || 0,
    profile.experiences,
    job.experienceLevel
  );

  // Location matching (10% weight)
  const locationScore = calculateLocationMatch(
    profile.location,
    job.location,
    job.remote
  );

  // Embedding similarity (20% weight)
  const embeddingScore = embeddingSimilarity;

  // Calculate weighted total
  const total =
    skillScore * 0.4 +
    experienceScore * 0.3 +
    embeddingScore * 0.2 +
    locationScore * 0.1;

  // Generate explanation
  const explanation = generateMatchExplanation(
    profile,
    job,
    skillScore,
    experienceScore,
    locationScore
  );

  return {
    total: Math.round(total * 100) / 100,
    skillMatch: Math.round(skillScore * 100) / 100,
    experienceMatch: Math.round(experienceScore * 100) / 100,
    locationMatch: Math.round(locationScore * 100) / 100,
    explanation,
  };
}

function calculateSkillMatch(
  candidateSkills: Skill[],
  requiredSkills: string[]
): number {
  if (requiredSkills.length === 0) return 0.5; // Neutral score if no skills specified

  const candidateSkillNames = candidateSkills
    .map((s) => s.name.toLowerCase())
    .filter(Boolean);

  if (candidateSkillNames.length === 0) return 0;

  const requiredSkillsLower = requiredSkills.map((s) => s.toLowerCase());

  let matchCount = 0;
  let partialMatchCount = 0;

  for (const required of requiredSkillsLower) {
    // Exact match
    if (candidateSkillNames.includes(required)) {
      matchCount++;
      continue;
    }

    // Partial match (contains)
    const hasPartialMatch = candidateSkillNames.some(
      (candidate) =>
        candidate.includes(required) || required.includes(candidate)
    );

    if (hasPartialMatch) {
      partialMatchCount++;
    }
  }

  // Calculate score: full points for exact matches, half points for partial
  const score = (matchCount + partialMatchCount * 0.5) / requiredSkills.length;
  return Math.min(score, 1);
}

function calculateExperienceMatch(
  yearsOfExperience: number,
  experiences: Experience[],
  requiredLevel: string
): number {
  const levelRequirements: Record<string, { min: number; ideal: number }> = {
    ENTRY_LEVEL: { min: 0, ideal: 2 },
    MID_LEVEL: { min: 2, ideal: 5 },
    SENIOR_LEVEL: { min: 5, ideal: 8 },
    LEAD: { min: 7, ideal: 10 },
    EXECUTIVE: { min: 10, ideal: 15 },
  };

  const requirements = levelRequirements[requiredLevel] || { min: 0, ideal: 3 };

  // Below minimum: scaled from 0 to 0.5
  if (yearsOfExperience < requirements.min) {
    return (yearsOfExperience / requirements.min) * 0.5;
  }

  // Between min and ideal: scaled from 0.5 to 1.0
  if (yearsOfExperience < requirements.ideal) {
    const range = requirements.ideal - requirements.min;
    const position = yearsOfExperience - requirements.min;
    return 0.5 + (position / range) * 0.5;
  }

  // At or above ideal: 1.0
  return 1.0;
}

function calculateLocationMatch(
  candidateLocation: string | null,
  jobLocation: string,
  remote: boolean
): number {
  // Remote jobs match everyone
  if (remote) return 1.0;

  // No candidate location specified
  if (!candidateLocation) return 0.5;

  // Exact match
  if (candidateLocation.toLowerCase() === jobLocation.toLowerCase()) {
    return 1.0;
  }

  // Partial match (same city or state)
  const candidateParts = candidateLocation.toLowerCase().split(",");
  const jobParts = jobLocation.toLowerCase().split(",");

  for (const candidatePart of candidateParts) {
    for (const jobPart of jobParts) {
      if (candidatePart.trim() === jobPart.trim()) {
        return 0.7; // Partial location match
      }
    }
  }

  return 0.3; // Different locations
}

export function generateMatchExplanation(
  profile: ProfileWithRelations,
  job: Job,
  skillScore: number,
  experienceScore: number,
  locationScore: number
): MatchExplanation {
  const candidateSkillNames = profile.skills.map((s) => s.name.toLowerCase());
  const requiredSkillsLower = job.skills.map((s) => s.toLowerCase());

  // Find matched and missing skills
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const required of job.skills) {
    const requiredLower = required.toLowerCase();
    const hasMatch = candidateSkillNames.some(
      (candidate) =>
        candidate === requiredLower ||
        candidate.includes(requiredLower) ||
        requiredLower.includes(candidate)
    );

    if (hasMatch) {
      matchedSkills.push(required);
    } else {
      missingSkills.push(required);
    }
  }

  // Experience level assessment
  const levelRequirements: Record<string, string> = {
    ENTRY_LEVEL: "0-2 years",
    MID_LEVEL: "2-5 years",
    SENIOR_LEVEL: "5-8 years",
    LEAD: "7-10 years",
    EXECUTIVE: "10+ years",
  };

  const requiredExp = levelRequirements[job.experienceLevel] || "Not specified";
  const candidateExp = profile.yearsOfExperience || 0;

  const experienceLevel =
    experienceScore >= 0.8
      ? `Strong match: ${candidateExp} years experience for ${requiredExp} position`
      : experienceScore >= 0.5
      ? `Good match: ${candidateExp} years experience for ${requiredExp} position`
      : `Growing into role: ${candidateExp} years experience for ${requiredExp} position`;

  // Location compatibility
  const locationCompatibility = job.remote
    ? "Remote position - location flexible"
    : locationScore >= 0.8
    ? `Location match: ${profile.location || "Not specified"}`
    : locationScore >= 0.5
    ? `Nearby location: ${profile.location || "Not specified"}`
    : "Different location - relocation may be needed";

  // Generate highlights
  const highlights: string[] = [];

  if (skillScore >= 0.7) {
    highlights.push(
      `${matchedSkills.length}/${job.skills.length} required skills matched`
    );
  }

  if (experienceScore >= 0.8) {
    highlights.push("Experience level is an excellent fit");
  }

  if (locationScore >= 0.7 || job.remote) {
    highlights.push("Location is compatible");
  }

  if (
    matchedSkills.length > 0 &&
    matchedSkills.length >= job.skills.length * 0.8
  ) {
    highlights.push("Highly qualified candidate");
  }

  return {
    matchedSkills,
    missingSkills,
    experienceLevel,
    locationCompatibility,
    highlights,
  };
}
