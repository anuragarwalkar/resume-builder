import type { ResumeData } from '../types/resume';

export const defaultResume: ResumeData = {
  personal: {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    summary: '',
    avatar: '',
  },
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  customSections: [],
  themeColor: '#6366f1',
  fontFamily: 'Ubuntu',
  fontSize: 'medium',
  skillsDisplayStyle: 'dots',
  template: 'modern' as const,
  sectionOrder: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications'],
  showQrCode: true,
};
