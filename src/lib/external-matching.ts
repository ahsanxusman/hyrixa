interface ExternalJobMatchParams {
  job: {
    skills: string[];
    experienceLevel: string;
    location: string;
    remote?: boolean;
  };
  candidate: {
    skills: string[];
    yearsOfExperience: number | null;
    location: string | null;
  };
  embeddingSimilarity: number;
}

interface ExternalMatchScore {
  total: number;
  skillMatch: number;
  experienceMatch: number;
  locationMatch: number;
  matchedSkills: string[];
  missingSkills: string[];
  experienceLevel: string;
}

export function calculateExternalMatchScore(
  params: ExternalJobMatchParams
): ExternalMatchScore {
  const { job, candidate, embeddingSimilarity } = params;

  // Calculate skill match
  const candidateSkills = candidate.skills.map((s) => s.toLowerCase());
  const jobSkills = job.skills.map((s) => s.toLowerCase());

  const matchedSkills = jobSkills.filter((skill) =>
    candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs))
  );

  const missingSkills = jobSkills.filter(
    (skill) =>
      !candidateSkills.some((cs) => cs.includes(skill) || skill.includes(cs))
  );

  const skillMatch =
    jobSkills.length > 0 ? matchedSkills.length / jobSkills.length : 0;

  // Calculate experience match
  const experienceMatch = calculateExperienceMatchForExternal(
    candidate.yearsOfExperience,
    job.experienceLevel
  );

  // Calculate location match
  const locationMatch = calculateLocationMatchForExternal(
    candidate.location,
    job.location,
    job.remote
  );

  // Weighted total score
  const total =
    skillMatch * 0.4 +
    experienceMatch * 0.3 +
    embeddingSimilarity * 0.2 +
    locationMatch * 0.1;

  return {
    total,
    skillMatch,
    experienceMatch,
    locationMatch,
    matchedSkills: matchedSkills.map(
      (s) => jobSkills.find((js) => js.toLowerCase() === s.toLowerCase()) || s
    ),
    missingSkills: missingSkills.map(
      (s) => jobSkills.find((js) => js.toLowerCase() === s.toLowerCase()) || s
    ),
    experienceLevel: getExperienceLevelText(experienceMatch),
  };
}

function calculateExperienceMatchForExternal(
  yearsOfExperience: number | null,
  requiredLevel: string
): number {
  if (!yearsOfExperience) return 0.5;

  const levelMap: Record<string, { min: number; max: number }> = {
    ENTRY_LEVEL: { min: 0, max: 2 },
    MID_LEVEL: { min: 2, max: 5 },
    SENIOR_LEVEL: { min: 5, max: 10 },
    LEAD: { min: 8, max: 15 },
    EXECUTIVE: { min: 10, max: 100 },
  };

  const range = levelMap[requiredLevel] || { min: 0, max: 100 };

  if (yearsOfExperience >= range.min && yearsOfExperience <= range.max) {
    return 1.0;
  }

  if (yearsOfExperience < range.min) {
    const diff = range.min - yearsOfExperience;
    return Math.max(0, 1 - diff * 0.2);
  }

  const diff = yearsOfExperience - range.max;
  return Math.max(0, 1 - diff * 0.1);
}

function calculateLocationMatchForExternal(
  candidateLocation: string | null,
  jobLocation: string,
  isRemote?: boolean
): number {
  if (isRemote || jobLocation.toLowerCase().includes("remote")) {
    return 1.0;
  }

  if (!candidateLocation) {
    return 0.5;
  }

  const candLoc = candidateLocation.toLowerCase();
  const jobLoc = jobLocation.toLowerCase();

  if (candLoc === jobLoc) {
    return 1.0;
  }

  // Check for partial matches (city, state, country)
  const candParts = candLoc.split(",").map((s) => s.trim());
  const jobParts = jobLoc.split(",").map((s) => s.trim());

  const matches = candParts.filter((part) =>
    jobParts.some((jp) => jp.includes(part) || part.includes(jp))
  );

  return matches.length > 0 ? 0.7 : 0.3;
}

function getExperienceLevelText(score: number): string {
  if (score >= 0.9) return "Perfect experience match";
  if (score >= 0.7) return "Good experience match";
  if (score >= 0.5) return "Moderate experience match";
  return "Limited experience match";
}

export function generateExternalMatchExplanation(
  score: ExternalMatchScore
): Record<string, any> {
  const highlights: string[] = [];

  if (score.matchedSkills.length > 0) {
    highlights.push(
      `You have ${score.matchedSkills.length} matching skill${
        score.matchedSkills.length > 1 ? "s" : ""
      }`
    );
  }

  if (score.skillMatch >= 0.7) {
    highlights.push("Strong skill alignment");
  }

  if (score.experienceMatch >= 0.8) {
    highlights.push("Experience level matches requirements");
  }

  if (score.locationMatch >= 0.7) {
    highlights.push("Location compatible with job");
  }

  return {
    matchedSkills: score.matchedSkills,
    missingSkills: score.missingSkills,
    experienceLevel: score.experienceLevel,
    locationCompatibility:
      score.locationMatch >= 0.7 ? "Compatible" : "Different location",
    highlights,
  };
}
