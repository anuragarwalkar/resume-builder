export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  avatar: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string;
  highlights: string[];
  technologies: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  gpa: string;
  achievements: string[];
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1-5
  category: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
  highlights: string[];
  featured: boolean;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialUrl: string;
  expiryDate: string;
}

export type ResumeTemplate = 'modern' | 'classic' | 'minimal';
export type FontSize = 'small' | 'medium' | 'large';
export type SkillsDisplayStyle = 'dots' | 'comma' | 'pills';

export type SectionId = 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications';

export interface ResumeData {
  personal: PersonalInfo;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  themeColor: string;
  fontFamily: string;
  fontSize: FontSize;
  skillsDisplayStyle: SkillsDisplayStyle;
  template: ResumeTemplate;
  sectionOrder: SectionId[];
  publicLink?: string;
}

export type AppMode = 'editor' | 'preview' | 'portfolio';
export type EditorSection =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'design';
