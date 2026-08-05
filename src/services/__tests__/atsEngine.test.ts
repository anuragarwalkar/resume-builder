import { describe, it, expect } from 'vitest';
import { analyzeATS } from '../atsEngine';
import { defaultResume } from '../../data/defaultResume';

describe('atsEngine', () => {
  it('analyzes an empty resume', () => {
    // defaultResume is mostly empty
    const result = analyzeATS(defaultResume);
    expect(result.overallScore).toBeLessThan(100);
    expect(result.sections.length).toBeGreaterThan(0);
    
    // It should have critical issues for missing data
    const personalSection = result.sections.find(s => s.section === 'personal');
    expect(personalSection?.issues.some(i => i.title === 'Missing Name')).toBe(true);
  });

  it('calculates perfect score for a complete resume', () => {
    const perfectResume = {
      ...defaultResume,
      personal: {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '1234567890',
        title: 'Senior Engineer',
        location: 'New York',
        linkedin: 'url',
        github: 'url',
        summary: 'Experienced software engineer with 10 years of experience in building scalable web applications. Managed large teams and delivered projects on time.',
      },
      experience: [{
        id: '1',
        company: 'Tech Corp',
        role: 'Senior Engineer',
        startDate: '2020-01',
        endDate: '2023-01',
        current: false,
        location: 'Remote',
        description: 'Developed scalable web applications. Increased performance by 50%. Led a team of 5 engineers.',
        technologies: ['React', 'Node'],
        highlights: []
      }],
      education: [{
        id: '1',
        institution: 'University',
        degree: 'BSc Computer Science',
        field: 'Computer Science',
        startDate: '2015',
        endDate: '2019',
        gpa: '3.8',
        achievements: []
      }],
      skills: [
        { id: '1', name: 'React', level: 5, category: 'Frontend' },
        { id: '2', name: 'Node', level: 4, category: 'Backend' },
        { id: '3', name: 'TypeScript', level: 5, category: 'Language' },
        { id: '4', name: 'AWS', level: 3, category: 'Cloud' },
        { id: '5', name: 'Docker', level: 4, category: 'DevOps' },
      ],
      projects: [{
        id: '1',
        name: 'Project',
        description: 'A project',
        technologies: ['React'],
        liveUrl: 'url',
        githubUrl: 'url',
        featured: true,
        highlights: []
      }],
      certifications: [{
        id: '1',
        name: 'AWS Certified',
        issuer: 'AWS',
        date: '2022',
        credentialUrl: 'url',
        expiryDate: ''
      }]
    };

    const result = analyzeATS(perfectResume as any);
    expect(result.overallScore).toBeGreaterThanOrEqual(95);
    expect(result.grade).toBe('A+');
  });
});
