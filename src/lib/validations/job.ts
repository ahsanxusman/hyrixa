import { z } from "zod";
import { JobType, ExperienceLevel, JobStatus } from "@prisma/client";

export const jobSchema = z
  .object({
    title: z.string().min(3, "Job title must be at least 3 characters"),
    description: z
      .string()
      .min(50, "Description must be at least 50 characters"),
    requirements: z
      .string()
      .min(20, "Requirements must be at least 20 characters"),
    responsibilities: z.string().optional(),
    benefits: z.string().optional(),
    jobType: z.nativeEnum(JobType),
    experienceLevel: z.nativeEnum(ExperienceLevel),
    location: z.string().min(2, "Location is required"),
    remote: z.boolean().default(false),
    salaryMin: z.number().min(0).optional().nullable(),
    salaryMax: z.number().min(0).optional().nullable(),
    salaryCurrency: z.string().default("USD"),
    skills: z.array(z.string()).min(1, "At least one skill is required"),
    status: z.nativeEnum(JobStatus).default("DRAFT"),
    expiresAt: z.string().or(z.date()).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.salaryMin && data.salaryMax) {
        return data.salaryMax >= data.salaryMin;
      }
      return true;
    },
    {
      message: "Maximum salary must be greater than or equal to minimum salary",
      path: ["salaryMax"],
    }
  );

export type JobInput = z.infer<typeof jobSchema>;
