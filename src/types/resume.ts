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
  description: string;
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

export type ResumeTemplate = 'modern' | 'classic' | 'minimal' | 'executive' | 'compact' | 'professional' | 'creative' | 'ats-pure';
export type FontSize = 'small' | 'medium' | 'large';
export type SkillsDisplayStyle = 'dots' | 'comma' | 'pills';

export type SectionId = 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications';

export interface CustomSectionItem {
  id: string;
  itemType?: 'detailed' | 'pills';
  title: string;
  subtitle: string;
  startDate: string;
  endDate: string;
  description: string;
  pills?: string[];
}

export interface CustomSection {
  id: string;
  name: string;
  items: CustomSectionItem[];
}

export interface ColumnConfig {
  sectionIds: string[];
}

export interface LayoutConfig {
  columns: ColumnConfig[];
  hiddenSections: string[];
  columnWidthRatios: number[];
}

export interface ResumeData {
  personal: PersonalInfo;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  customSections: CustomSection[];
  themeColor: string;
  fontFamily: string;
  fontSize: FontSize;
  skillsDisplayStyle: SkillsDisplayStyle;
  template: ResumeTemplate;
  sectionOrder: string[];
  layoutConfig?: LayoutConfig;
  layoutConfigs?: Record<ResumeTemplate, LayoutConfig>;
  publicLink?: string;
  showQrCode?: boolean;
  updatedAt?: number;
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
