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
  themeColor: '#6366f1',
  fontFamily: 'Inter',
  template: 'modern' as const,
};
