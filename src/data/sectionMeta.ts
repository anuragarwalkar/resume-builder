import type { CustomSection } from '../types/resume';

interface SectionMetaEntry {
  label: string;
  icon: string;
}

const SECTION_META: Record<string, SectionMetaEntry> = {
  summary: { label: 'Summary', icon: '📝' },
  experience: { label: 'Experience', icon: '💼' },
  education: { label: 'Education', icon: '🎓' },
  skills: { label: 'Skills', icon: '🎯' },
  projects: { label: 'Projects', icon: '🚀' },
  certifications: { label: 'Certifications', icon: '📜' },
};

export function getSectionMeta(sectionId: string, customSections: CustomSection[]): SectionMetaEntry {
  if (SECTION_META[sectionId]) {
    return SECTION_META[sectionId];
  }

  const custom = customSections.find(s => s.id === sectionId);
  return { label: custom?.name ?? sectionId, icon: '📋' };
}
