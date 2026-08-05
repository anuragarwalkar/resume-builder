import { describe, it, expect } from 'vitest';
import { defaultResume } from './defaultResume';

describe('defaultResume', () => {
  it('has all required sections', () => {
    expect(defaultResume.personal).toBeDefined();
    expect(defaultResume.experience).toEqual([]);
    expect(defaultResume.education).toEqual([]);
    expect(defaultResume.skills).toEqual([]);
    expect(defaultResume.projects).toEqual([]);
    expect(defaultResume.certifications).toEqual([]);
  });

  it('has default styling configuration', () => {
    expect(defaultResume.themeColor).toBe('#6366f1');
    expect(defaultResume.fontFamily).toBe('Ubuntu');
    expect(defaultResume.template).toBe('modern');
    expect(defaultResume.skillsDisplayStyle).toBe('dots');
  });
});
