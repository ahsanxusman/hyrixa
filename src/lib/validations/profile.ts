import { z } from "zod";

export const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]).optional(),
});

export const experienceSchema = z.object({
  title: z.string().min(2, "Job title is required"),
  company: z.string().min(2, "Company name is required"),
  location: z.string().optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional().nullable(),
  current: z.boolean().default(false),
  description: z.string().optional(),
});

export const educationSchema = z.object({
  institution: z.string().min(2, "Institution name is required"),
  degree: z.string().min(2, "Degree is required"),
  fieldOfStudy: z.string().min(2, "Field of study is required"),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional().nullable(),
  current: z.boolean().default(false),
  grade: z.string().optional(),
  description: z.string().optional(),
});

export const candidateProfileSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().optional(),
  title: z.string().min(2, "Professional title is required"),
  bio: z.string().min(10, "Bio must be at least 10 characters").optional(),
  location: z.string().optional(),
  linkedInUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  githubUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  portfolioUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  yearsOfExperience: z.number().min(0).max(50).optional(),
  skills: z.array(skillSchema).optional(),
  experiences: z.array(experienceSchema).optional(),
  educations: z.array(educationSchema).optional(),
});

export const companyProfileSchema = z.object({
  fullName: z.string().min(2, "Contact name is required"),
  phone: z.string().optional(),
  companyName: z.string().min(2, "Company name is required"),
  companyWebsite: z.string().url("Invalid URL").optional().or(z.literal("")),
  companySize: z.string().optional(),
  industry: z.string().min(2, "Industry is required"),
  companyDescription: z
    .string()
    .min(20, "Description must be at least 20 characters"),
  foundedYear: z.number().min(1800).max(new Date().getFullYear()).optional(),
  headquarters: z.string().optional(),
});

export type SkillInput = z.infer<typeof skillSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
export type EducationInput = z.infer<typeof educationSchema>;
export type CandidateProfileInput = z.infer<typeof candidateProfileSchema>;
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;
