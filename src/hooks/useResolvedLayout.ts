import { useMemo } from 'react';
import type { ResumeData, LayoutConfig } from '../types/resume';
import { getTemplateLayoutMeta } from '../data/templateRegistry';

export interface ResolvedLayout {
  columns: { sectionIds: string[] }[];
  hiddenSections: string[];
  columnWidthRatios: number[];
}

function getAllSectionIds(resume: ResumeData): string[] {
  const builtIn = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications'];
  const custom = (resume.customSections ?? []).map(s => s.id);
  return [...builtIn, ...custom];
}

function ensureAllSectionsPresent(layout: LayoutConfig, allIds: string[]): LayoutConfig {
  const placedIds = new Set(layout.columns.flatMap(c => c.sectionIds));
  const hiddenIds = new Set(layout.hiddenSections);
  const missing = allIds.filter(id => !placedIds.has(id) && !hiddenIds.has(id));

  if (missing.length === 0) return layout;

  return {
    ...layout,
    columns: layout.columns.map((col, i) =>
      i === 0 ? { sectionIds: [...col.sectionIds, ...missing] } : col
    ),
  };
}

function adjustColumnCount(layout: LayoutConfig, targetCount: number): LayoutConfig {
  const currentCount = layout.columns.length;
  if (currentCount === targetCount) return layout;

  // Collapsing: merge all columns into one
  if (targetCount < currentCount) {
    const merged = layout.columns.flatMap(c => c.sectionIds);
    return {
      ...layout,
      columns: [{ sectionIds: merged }],
      columnWidthRatios: [1],
    };
  }

  // Expanding: split single column roughly in half, or add empty columns
  const allSections = layout.columns.flatMap(c => c.sectionIds);
  const mid = Math.ceil(allSections.length / 2);
  const columns = [
    { sectionIds: allSections.slice(0, mid) },
    { sectionIds: allSections.slice(mid) },
  ];

  // If we need more columns than 2
  while (columns.length < targetCount) {
    columns.push({ sectionIds: [] });
  }

  return {
    ...layout,
    columns,
    columnWidthRatios: layout.columnWidthRatios.length === targetCount
      ? layout.columnWidthRatios
      : new Array(targetCount).fill(1),
  };
}

export function resolveLayout(resume: ResumeData): ResolvedLayout {
  const templateMeta = getTemplateLayoutMeta(resume.template);
  const allIds = getAllSectionIds(resume);

  // Use the user's custom config, or fall back to template default
  const baseLayout = resume.layoutConfig
    ? structuredClone(resume.layoutConfig)
    : structuredClone(templateMeta.defaultLayout);

  // Adjust column count to match template
  const adjusted = adjustColumnCount(baseLayout, templateMeta.columnCount);

  // Ensure newly-added custom sections appear somewhere
  const complete = ensureAllSectionsPresent(adjusted, allIds);

  // Remove stale IDs (sections that no longer exist)
  const validIds = new Set(allIds);
  const cleaned: LayoutConfig = {
    ...complete,
    columns: complete.columns.map(col => ({
      sectionIds: col.sectionIds.filter(id => validIds.has(id)),
    })),
    hiddenSections: complete.hiddenSections.filter(id => validIds.has(id)),
  };

  return {
    columns: cleaned.columns,
    hiddenSections: cleaned.hiddenSections,
    columnWidthRatios: cleaned.columnWidthRatios,
  };
}

export function useResolvedLayout(resume: ResumeData): ResolvedLayout {
  return useMemo(() => resolveLayout(resume), [resume]);
}
