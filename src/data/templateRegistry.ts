import type { ResumeTemplate, LayoutConfig } from '../types/resume';

export interface TemplateLayoutMeta {
  id: ResumeTemplate;
  columnCount: number;
  defaultLayout: LayoutConfig;
  columnLabels: string[];
}

const MODERN_DEFAULT: LayoutConfig = {
  columns: [
    { sectionIds: ['summary', 'experience', 'projects'] },
    { sectionIds: ['skills', 'education', 'certifications'] },
  ],
  hiddenSections: [],
  columnWidthRatios: [2, 1],
};

const CLASSIC_DEFAULT: LayoutConfig = {
  columns: [
    { sectionIds: ['summary', 'skills', 'experience', 'education', 'projects', 'certifications'] },
  ],
  hiddenSections: [],
  columnWidthRatios: [1],
};

const MINIMAL_DEFAULT: LayoutConfig = {
  columns: [
    { sectionIds: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications'] },
  ],
  hiddenSections: [],
  columnWidthRatios: [1],
};

export const TEMPLATE_LAYOUT_REGISTRY: Record<ResumeTemplate, TemplateLayoutMeta> = {
  modern: {
    id: 'modern',
    columnCount: 2,
    defaultLayout: MODERN_DEFAULT,
    columnLabels: ['Main Content', 'Sidebar'],
  },
  classic: {
    id: 'classic',
    columnCount: 1,
    defaultLayout: CLASSIC_DEFAULT,
    columnLabels: ['All Sections'],
  },
  minimal: {
    id: 'minimal',
    columnCount: 1,
    defaultLayout: MINIMAL_DEFAULT,
    columnLabels: ['All Sections'],
  },
};

export function getTemplateLayoutMeta(template: ResumeTemplate): TemplateLayoutMeta {
  return TEMPLATE_LAYOUT_REGISTRY[template];
}
