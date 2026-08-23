import type { ResumeData, WorkExperience } from '../types/resume';

export interface ResumeVariable {
  key: string;
  token: string;
  label: string;
  description: string;
  value: string;
}

export interface ExperienceDuration {
  years: number;
  months: number;
}

function toMonthIndex(date: string): number | null {
  const normalized = date.trim();
  const match = /^(\d{4})-(\d{1,2})$/.exec(normalized) ?? /^(\d{1,2})\/(\d{4})$/.exec(normalized);
  const namedMonthMatch = /^([A-Za-z]+)\s+(\d{4})$/.exec(normalized);
  if (namedMonthMatch) {
    const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
      .indexOf(namedMonthMatch[1].slice(0, 3).toLowerCase());
    return month === -1 ? null : Number(namedMonthMatch[2]) * 12 + month;
  }
  if (!match) return null;

  const year = normalized.includes('/') ? Number(match[2]) : Number(match[1]);
  const month = normalized.includes('/') ? Number(match[1]) : Number(match[2]);
  if (month < 1 || month > 12) return null;
  return year * 12 + month - 1;
}

function currentMonthIndex(): number {
  const today = new Date();
  return today.getFullYear() * 12 + today.getMonth();
}

export function calcTotalExperienceYears(experience: WorkExperience[]): number {
  const duration = calcTotalExperienceDuration(experience);
  return duration.years;
}

export function calcTotalExperienceDuration(experience: WorkExperience[]): ExperienceDuration {
  const intervals = experience
    .map((entry) => {
      const start = toMonthIndex(entry.startDate);
      const end = entry.current ? currentMonthIndex() : toMonthIndex(entry.endDate);
      if (start === null || end === null || end < start) return null;
      return { start, end: end + 1 };
    })
    .filter((interval): interval is { start: number; end: number } => interval !== null);

  const merged = intervals.sort((left, right) => left.start - right.start).reduce<{ start: number; end: number }[]>((result, interval) => {
    const previous = result[result.length - 1];
    if (!previous || interval.start > previous.end) {
      result.push(interval);
      return result;
    }

    previous.end = Math.max(previous.end, interval.end);
    return result;
  }, []);

  const totalMonths = merged.reduce((total, interval) => total + interval.end - interval.start, 0);
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12 };
}

export function buildVariableMap(resume: ResumeData): Record<string, string> {
  const duration = calcTotalExperienceDuration(resume.experience);
  const decimalYears = (duration.years + duration.months / 12).toFixed(1);
  return { totalYears: `${decimalYears}\u00a0years` };
}

export function resolveHtml(html: string, variables: Record<string, string>): string {
  return html.replace(/\{\{\s*([\w]+)\s*\}\}/g, (token, key: string) => variables[key] ?? token);
}

export function resolveRichHtml(html: string, variables: Record<string, string>): string {
  return html.replace(/\{\{\s*([\w]+)\s*\}\}/g, (token, key: string) => {
    const value = variables[key];
    return value ? `<strong>${value}</strong>` : token;
  });
}

function resolveValue(value: unknown, variables: Record<string, string>, rich = false): unknown {
  if (typeof value === 'string') return rich ? resolveRichHtml(value, variables) : resolveHtml(value, variables);
  if (Array.isArray(value)) return value.map((item) => resolveValue(item, variables));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveValue(item, variables, key === 'summary' || key === 'description')]),
    );
  }
  return value;
}

export function resolveResumeData(resume: ResumeData, variables: Record<string, string>): ResumeData {
  return resolveValue(resume, variables) as ResumeData;
}