import type { ResumeData, WorkExperience, Education, Skill, Project, Certification, CustomSection, CustomSectionItem } from '../types/resume';

/**
 * Clean non-breaking spaces and formatting characters from a string.
 */
function cleanWhitespace(input: string): string {
  return input.replace(/&nbsp;/g, ' ').replace(/\u00A0/g, ' ');
}

/**
 * Replace common HTML structure elements with corresponding newlines and bullets.
 */
function replaceHtmlBlockElements(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li>/gi, '\n• ')
    .replace(/<\/p>|<\/div>|<\/h[1-6]>/gi, '\n\n');
}

/**
 * Convert HTML content to plain text using DOMParser if available, falling back to regex.
 */
export function cleanHtmlText(text: string): string {
  if (!text) return '';
  const prepared = replaceHtmlBlockElements(cleanWhitespace(text));
  try {
    const doc = new DOMParser().parseFromString(prepared, 'text/html');
    const parsed = (doc.body.textContent || '').trim();
    return parsed.replace(/\n{3,}/g, '\n\n');
  } catch {
    const stripped = prepared.replace(/<[^>]*>?/gm, ' ').trim();
    return stripped.replace(/\n{3,}/g, '\n\n');
  }
}

/**
 * Recursively clean HTML tags and entities from data objects or strings.
 */
export function cleanResumeData(data: unknown): unknown {
  if (typeof data === 'string') {
    return cleanHtmlText(data);
  }
  if (Array.isArray(data)) {
    return data.map(cleanResumeData);
  }
  if (typeof data === 'object' && data !== null) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data)) {
      cleaned[k] = cleanResumeData(v);
    }
    return cleaned;
  }
  return data;
}

function formatContactLine(personal: ResumeData['personal']): string {
  const items = [
    personal.email,
    personal.phone,
    personal.linkedin,
    personal.github || personal.website,
    personal.location,
  ].filter(Boolean);
  return items.join('\n');
}

function formatHeader(personal: ResumeData['personal']): string {
  if (!personal.name && !personal.title) return '';
  const nameLine = personal.name ? personal.name.toUpperCase() : '';
  const titleLine = personal.title || '';
  const contactLines = formatContactLine(personal);
  return [nameLine, titleLine, '', contactLines].filter(line => line !== undefined && line !== '').join('\n').trim();
}

function formatSectionHeader(title: string): string {
  return `${title}\n${'='.repeat(title.length || 6)}`;
}

function formatSummary(summary?: string): string {
  if (!summary || !summary.trim()) return '';
  const cleanSummary = cleanHtmlText(summary);
  if (!cleanSummary) return '';
  return `${formatSectionHeader('Summary')}\n${cleanSummary}`;
}

function formatExperienceItem(exp: WorkExperience): string {
  const roleCompany = [exp.role, exp.company].filter(Boolean).join(' at ');
  const dateStr = [exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' - ');
  const header = [roleCompany, dateStr ? `(${dateStr})` : '', exp.location ? `- ${exp.location}` : ''].filter(Boolean).join(' ');
  const desc = exp.description ? cleanHtmlText(exp.description) : '';
  const techs = (exp.technologies && exp.technologies.length > 0) ? `Technologies: ${exp.technologies.join(', ')}` : '';
  return [header, desc, techs].filter(Boolean).join('\n').trim();
}

function formatExperience(experience: WorkExperience[]): string {
  if (!experience || experience.length === 0) return '';
  const items = experience.map(formatExperienceItem).filter(Boolean).join('\n\n');
  if (!items) return '';
  return `${formatSectionHeader('Experience')}\n${items}`;
}

function formatEducationItem(edu: Education): string {
  const degreeField = [edu.degree, edu.field ? `in ${edu.field}` : ''].filter(Boolean).join(' ');
  const inst = [degreeField, edu.institution ? `@ ${edu.institution}` : ''].filter(Boolean).join(' ');
  const dateStr = [edu.startDate, edu.endDate].filter(Boolean).join(' - ');
  const header = [inst, dateStr ? `(${dateStr})` : ''].filter(Boolean).join(' ');
  const gpaStr = edu.gpa ? `GPA: ${edu.gpa}` : '';
  const desc = edu.description ? cleanHtmlText(edu.description) : '';
  return [header, gpaStr, desc].filter(Boolean).join('\n').trim();
}

function formatEducation(education: Education[]): string {
  if (!education || education.length === 0) return '';
  const items = education.map(formatEducationItem).filter(Boolean).join('\n\n');
  if (!items) return '';
  return `${formatSectionHeader('Education')}\n${items}`;
}

function formatSkills(skills: Skill[]): string {
  if (!skills || skills.length === 0) return '';
  const categories = Array.from(new Set(skills.map(s => s.category || 'Other')));
  const lines = categories.map(cat => {
    const catSkills = skills.filter(s => (s.category || 'Other') === cat).map(s => s.name);
    return `${cat}: ${catSkills.join(', ')}`;
  }).join('\n');
  return `${formatSectionHeader('Skills')}\n${lines}`;
}

function formatProjectItem(proj: Project): string {
  const nameUrl = [proj.name, proj.liveUrl || proj.githubUrl ? `(${proj.liveUrl || proj.githubUrl})` : ''].filter(Boolean).join(' ');
  const desc = proj.description ? cleanHtmlText(proj.description) : '';
  const techs = (proj.technologies && proj.technologies.length > 0) ? `Technologies: ${proj.technologies.join(', ')}` : '';
  return [nameUrl, desc, techs].filter(Boolean).join('\n').trim();
}

function formatProjects(projects: Project[]): string {
  if (!projects || projects.length === 0) return '';
  const items = projects.map(formatProjectItem).filter(Boolean).join('\n\n');
  if (!items) return '';
  return `${formatSectionHeader('Projects')}\n${items}`;
}

function formatCertificationItem(cert: Certification): string {
  const nameIssuer = [cert.name, cert.issuer ? `by ${cert.issuer}` : ''].filter(Boolean).join(' ');
  const dateStr = cert.date ? `(${cert.date})` : '';
  return [nameIssuer, dateStr].filter(Boolean).join(' ').trim();
}

function formatCertifications(certifications: Certification[]): string {
  if (!certifications || certifications.length === 0) return '';
  const items = certifications.map(formatCertificationItem).filter(Boolean).join('\n');
  if (!items) return '';
  return `${formatSectionHeader('Certifications')}\n${items}`;
}

function formatCustomSectionItem(item: CustomSectionItem): string {
  const header = [item.title, item.subtitle ? `- ${item.subtitle}` : ''].filter(Boolean).join(' ');
  const dateStr = [item.startDate, item.endDate].filter(Boolean).join(' - ');
  const desc = item.description ? cleanHtmlText(item.description) : '';
  const pills = (item.pills && item.pills.length > 0) ? item.pills.join(', ') : '';
  return [header, dateStr ? `(${dateStr})` : '', desc, pills].filter(Boolean).join('\n').trim();
}

function formatCustomSections(customSections?: CustomSection[]): string {
  if (!customSections || customSections.length === 0) return '';
  return customSections.map(sec => {
    const items = sec.items.map(formatCustomSectionItem).filter(Boolean).join('\n\n');
    if (!items) return '';
    return `${formatSectionHeader(sec.name)}\n${items}`;
  }).filter(Boolean).join('\n\n\n');
}

/**
 * Converts a structured ResumeData object into a plain-text ATS readable string.
 */
export function formatResumeForATS(resume: ResumeData): string {
  const cleanedResume = cleanResumeData(resume) as ResumeData;
  const sections = [
    formatHeader(cleanedResume.personal),
    formatSummary(cleanedResume.personal.summary),
    formatExperience(cleanedResume.experience),
    formatEducation(cleanedResume.education),
    formatSkills(cleanedResume.skills),
    formatProjects(cleanedResume.projects),
    formatCertifications(cleanedResume.certifications),
    formatCustomSections(cleanedResume.customSections),
  ].filter(Boolean);

  return sections.join('\n\n\n');
}
