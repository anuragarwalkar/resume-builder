import { describe, it, expect } from 'vitest';
import { formatResumeForATS, cleanHtmlText } from '../atsFormatter';
import { defaultResume } from '../../data/defaultResume';

describe('atsFormatter', () => {
  it('cleans HTML text correctly', () => {
    const html = '<p>Hello <b>World</b>!</p><ul><li>First</li><li>Second</li></ul><br>Extra';
    const cleaned = cleanHtmlText(html);
    expect(cleaned).toContain('Hello World!');
    expect(cleaned).toContain('• First');
    expect(cleaned).toContain('• Second');
    expect(cleaned).toContain('Extra');
  });

  it('formats full resume correctly without crashing', () => {
    const formatted = formatResumeForATS(defaultResume);
    // Should contain headers for sections only if they have content. defaultResume might be empty.
    expect(typeof formatted).toBe('string');
  });

  it('formats custom sections correctly', () => {
    const resume = {
      ...defaultResume,
      customSections: [{
        id: 'cust1',
        name: 'Awards',
        items: [{ id: 'item1', title: 'Best Dev', subtitle: '', startDate: '', endDate: '', description: '<p>Won it</p>' }]
      }]
    };
    const formatted = formatResumeForATS(resume);
    expect(formatted).toContain('Awards\n======');
    expect(formatted).toContain('Best Dev');
    expect(formatted).toContain('Won it');
  });

  it('formats projects correctly', () => {
    const resume = {
      ...defaultResume,
      projects: [{ id: 'p1', name: 'Cool App', description: 'Did things', technologies: ['React'], liveUrl: 'url', featured: true, githubUrl: '', highlights: [] }]
    };
    const formatted = formatResumeForATS(resume);
    expect(formatted).toContain('Projects\n========');
    expect(formatted).toContain('Cool App (url)');
    expect(formatted).toContain('Technologies: React');
  });
});
