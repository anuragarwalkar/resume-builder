import { z } from 'zod';
import type { ResumeData } from '../types/resume';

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

export function buildRefineResumePrompt(
  existingResume: ResumeData,
  userInstruction: string,
  jobDescription?: string,
  targetSections?: string[]
): string {
  const focusAdvice = targetSections && targetSections.length > 0
    ? `Focus your modifications strictly on these sections: ${targetSections.join(', ')}. Preserve all other sections exactly as they appear.`
    : 'Apply relevant enhancements across any applicable section while preserving accurate factual history.';

  const jdAdvice = jobDescription && jobDescription.trim() !== ''
    ? `\nTarget Job Description to align keywords, tone, and achievements against:\n${jobDescription.trim()}\n`
    : '';

  return `
You are an expert resume consultant and executive AI recruiter. The user wants to refine their existing resume based on specific instructions.

CRITICAL INSTRUCTIONS:
1. Return the COMPLETE, valid JSON resume matching the schema below. Return ONLY the JSON, without markdown formatting or code blocks.
2. PRESERVE ALL DATA in sections not requested to change (personal contact info, email, phone, links, IDs, dates, and institutions). Do NOT delete or clear existing fields unless instructed.
3. ${focusAdvice}
4. Optimize bullet points with strong action verbs, quantifiable metrics where logical, and ATS-friendly terminology.${jdAdvice}
Schema:
${JSON.stringify(resumeSchema.shape, null, 2)}

Existing Resume Data:
${JSON.stringify(existingResume, null, 2)}

User Refinement Instruction:
${userInstruction}
  `.trim();
}

