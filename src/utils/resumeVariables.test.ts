import { describe, expect, it, vi } from 'vitest';
import { buildVariableMap, calcTotalExperienceYears, resolveHtml, resolveRichHtml, resolveResumeData } from './resumeVariables';
import type { ResumeData } from '../types/resume';

describe('resume variables', () => {
  it('excludes gaps between roles', () => {
    expect(calcTotalExperienceYears([
      { startDate: '2016-08', endDate: '2017-05', current: false },
      { startDate: '2022-01', endDate: '2026-08', current: false },
    ] as ResumeData['experience'])).toBe(5);
  });

  it('sums actual durations while merging overlapping roles', () => {
    expect(calcTotalExperienceYears([
      { startDate: '2016-08', endDate: '2017-05', current: false },
      { startDate: '2022-01', endDate: '2026-08', current: false },
    ] as ResumeData['experience'])).toBe(5);
  });

  it('does not double-count overlapping roles', () => {
    expect(calcTotalExperienceYears([
      { startDate: '2016-08', endDate: '2026-08', current: false },
      { startDate: '2022-01', endDate: '2023-01', current: false },
    ] as ResumeData['experience'])).toBe(10);
  });

  it('excludes a 2022-to-2026 career break from the total', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 23));
    expect(calcTotalExperienceYears([
      { startDate: '2016-08', endDate: '2022-01', current: false },
      { startDate: '2026-01', endDate: '', current: true },
    ] as ResumeData['experience'])).toBe(6);
    vi.useRealTimers();
  });

  it('accepts month values imported as MM/YYYY', () => {
    expect(calcTotalExperienceYears([
      { startDate: '08/2016', endDate: '08/2026', current: false },
    ] as ResumeData['experience'])).toBe(10);
  });

  it('accepts month-name values from imported resumes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 23));
    expect(calcTotalExperienceYears([
      { startDate: 'Aug 2016', endDate: 'May 2017', current: false },
      { startDate: 'Jan 2022', endDate: '', current: true },
    ] as ResumeData['experience'])).toBe(5);
    vi.useRealTimers();
  });

  it('formats total experience as decimal years', () => {
    const resume = {
      experience: [{ startDate: '2016-08', endDate: '2026-08', current: false }],
    } as ResumeData;
    expect(buildVariableMap(resume).totalYears).toBe('10.1\u00a0years');
  });

  it('uses the current month for current roles', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 23));
    expect(calcTotalExperienceYears([
      { startDate: '2020-08', endDate: '', current: true },
    ] as ResumeData['experience'])).toBe(6);
    vi.useRealTimers();
  });

  it('ignores invalid or reversed date ranges', () => {
    expect(calcTotalExperienceYears([
      { startDate: '2022-04', endDate: '2021-04', current: false },
      { startDate: 'invalid', endDate: '2024-01', current: false },
    ] as ResumeData['experience'])).toBe(0);
  });

  it('resolves known tokens and leaves unknown tokens unchanged', () => {
    expect(resolveHtml('<p>{{ totalYears }} years</p> {{unknown}}', { totalYears: '6' }))
      .toBe('<p>6 years</p> {{unknown}}');
  });

  it('bolds resolved tokens in rich text', () => {
    expect(resolveRichHtml('<p>{{totalYears}} experience</p>', { totalYears: '10.1\u00a0years' }))
      .toBe('<p><strong>10.1\u00a0years</strong> experience</p>');
  });

  it('resolves tokens throughout resume data without mutating the input', () => {
    const resume = { personal: { summary: '{{totalYears}} years' } } as ResumeData;
    const resolved = resolveResumeData(resume, { totalYears: '6' });
    expect(resolved.personal.summary).toBe('<strong>6</strong> years');
    expect(resume.personal.summary).toBe('{{totalYears}} years');
  });
});