import type { ResumeData } from '../types/resume';

/**
 * Determines whether a resume is essentially empty or has existing content.
 * Used to automatically decide between AI Generate (scratch) vs AI Refine (contextual) modes.
 */
export function isResumeEmpty(resume: ResumeData | null | undefined): boolean {
  if (!resume) return true;

  const personal = resume.personal || {};
  const hasPersonal = Boolean(
    (personal.name && personal.name.trim() !== '') ||
    (personal.summary && personal.summary.trim() !== '') ||
    (personal.title && personal.title.trim() !== '')
  );

  const hasExperience = Boolean(resume.experience && resume.experience.length > 0);
  const hasEducation = Boolean(resume.education && resume.education.length > 0);
  const hasSkills = Boolean(resume.skills && resume.skills.length > 0);
  const hasProjects = Boolean(resume.projects && resume.projects.length > 0);
  const hasCertifications = Boolean(resume.certifications && resume.certifications.length > 0);
  const hasCustomSections = Boolean(resume.customSections && resume.customSections.length > 0);

  return !(hasPersonal || hasExperience || hasEducation || hasSkills || hasProjects || hasCertifications || hasCustomSections);
}
