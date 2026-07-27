import { z } from 'zod';

export const resumeSchema = z.object({
  personal: z.object({
    name: z.string().describe("Full name"),
    title: z.string().describe("Professional title"),
    email: z.string().describe("Email address"),
    phone: z.string().describe("Phone number"),
    location: z.string().describe("City, State, Country"),
    website: z.string().describe("Personal website URL"),
    linkedin: z.string().describe("LinkedIn URL"),
    github: z.string().describe("GitHub URL"),
    summary: z.string().describe("Professional summary"),
    avatar: z.string().optional(),
  }),
  experience: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    company: z.string(),
    role: z.string(),
    startDate: z.string().describe("YYYY-MM"),
    endDate: z.string().describe("YYYY-MM or Present"),
    current: z.boolean(),
    location: z.string(),
    description: z.string(),
    technologies: z.array(z.string()).describe("Technologies used"),
  })),
  education: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    institution: z.string(),
    degree: z.string(),
    field: z.string(),
    startDate: z.string().describe("YYYY-MM"),
    endDate: z.string().describe("YYYY-MM or Present"),
    gpa: z.string(),
    description: z.string().describe("Description of studies"),
  })),
  skills: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    level: z.number().min(1).max(5).describe("Skill level 1-5"),
    category: z.string(),
  })),
  projects: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    description: z.string(),
    technologies: z.array(z.string()),
    liveUrl: z.string(),
    githubUrl: z.string(),
    featured: z.boolean(),
  })),
  certifications: z.array(z.object({
    id: z.string().describe("Unique identifier"),
    name: z.string(),
    issuer: z.string(),
    date: z.string().describe("YYYY-MM"),
    credentialUrl: z.string(),
    expiryDate: z.string().describe("YYYY-MM or empty"),
  })),
}).describe("A complete professional resume structure");

export function buildGenerateResumePrompt(userText: string): string {
  return `
You are an expert resume writer. Generate a highly professional resume based on the following text.
You MUST output valid JSON matching the following schema. Return ONLY the JSON, without markdown formatting or code blocks.

Schema:
${JSON.stringify(resumeSchema.shape, null, 2)}

User text:
${userText}
  `.trim();
}
