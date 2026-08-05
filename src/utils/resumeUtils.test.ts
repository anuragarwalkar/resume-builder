import { describe, it, expect } from 'vitest';
import { isResumeEmpty } from './resumeUtils';
import type { ResumeData } from '../types/resume';

describe('resumeUtils', () => {
  describe('isResumeEmpty', () => {
    it('returns true for null or undefined', () => {
      expect(isResumeEmpty(null)).toBe(true);
      expect(isResumeEmpty(undefined)).toBe(true);
    });

    it('returns true for completely empty resume', () => {
      const emptyResume: ResumeData = {
        personal: { name: '', title: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '', summary: '', avatar: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
        customSections: [],
        themeColor: '#000',
        fontFamily: 'Arial',
        fontSize: 'medium',
        skillsDisplayStyle: 'dots',
        template: 'modern',
        sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications']
      };
      expect(isResumeEmpty(emptyResume)).toBe(true);
    });

    it('returns false if personal name is present', () => {
      const resume = { personal: { name: 'John' } } as ResumeData;
      expect(isResumeEmpty(resume)).toBe(false);
    });

    it('returns false if personal summary is present', () => {
      const resume = { personal: { summary: 'Developer' } } as ResumeData;
      expect(isResumeEmpty(resume)).toBe(false);
    });

    it('returns false if experience array is not empty', () => {
      const resume = { experience: [{ id: '1' }] } as ResumeData;
      expect(isResumeEmpty(resume)).toBe(false);
    });

    it('returns false if skills array is not empty', () => {
      const resume = { skills: [{ id: '1' }] } as ResumeData;
      expect(isResumeEmpty(resume)).toBe(false);
    });
  });
});
