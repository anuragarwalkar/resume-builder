import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type {
  ResumeData,
  PersonalInfo,
  WorkExperience,
  Education,
  Skill,
  Project,
  Certification,
} from '../types/resume';
import { defaultResume } from '../data/defaultResume';

type Action =
  | { type: 'SET_PERSONAL'; payload: Partial<PersonalInfo> }
  | { type: 'ADD_EXPERIENCE'; payload: WorkExperience }
  | { type: 'UPDATE_EXPERIENCE'; payload: WorkExperience }
  | { type: 'DELETE_EXPERIENCE'; payload: string }
  | { type: 'REORDER_EXPERIENCE'; payload: WorkExperience[] }
  | { type: 'ADD_EDUCATION'; payload: Education }
  | { type: 'UPDATE_EDUCATION'; payload: Education }
  | { type: 'DELETE_EDUCATION'; payload: string }
  | { type: 'ADD_SKILL'; payload: Skill }
  | { type: 'UPDATE_SKILL'; payload: Skill }
  | { type: 'DELETE_SKILL'; payload: string }
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'DELETE_PROJECT'; payload: string }
  | { type: 'ADD_CERTIFICATION'; payload: Certification }
  | { type: 'UPDATE_CERTIFICATION'; payload: Certification }
  | { type: 'DELETE_CERTIFICATION'; payload: string }
  | { type: 'SET_THEME_COLOR'; payload: string }
  | { type: 'SET_FONT_FAMILY'; payload: string }
  | { type: 'LOAD_RESUME'; payload: ResumeData }
  | { type: 'RESET' };

function resumeReducer(state: ResumeData, action: Action): ResumeData {
  switch (action.type) {
    case 'SET_PERSONAL':
      return { ...state, personal: { ...state.personal, ...action.payload } };
    case 'ADD_EXPERIENCE':
      return { ...state, experience: [action.payload, ...state.experience] };
    case 'UPDATE_EXPERIENCE':
      return {
        ...state,
        experience: state.experience.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EXPERIENCE':
      return { ...state, experience: state.experience.filter((e) => e.id !== action.payload) };
    case 'REORDER_EXPERIENCE':
      return { ...state, experience: action.payload };
    case 'ADD_EDUCATION':
      return { ...state, education: [action.payload, ...state.education] };
    case 'UPDATE_EDUCATION':
      return {
        ...state,
        education: state.education.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case 'DELETE_EDUCATION':
      return { ...state, education: state.education.filter((e) => e.id !== action.payload) };
    case 'ADD_SKILL':
      return { ...state, skills: [...state.skills, action.payload] };
    case 'UPDATE_SKILL':
      return {
        ...state,
        skills: state.skills.map((s) => (s.id === action.payload.id ? action.payload : s)),
      };
    case 'DELETE_SKILL':
      return { ...state, skills: state.skills.filter((s) => s.id !== action.payload) };
    case 'ADD_PROJECT':
      return { ...state, projects: [action.payload, ...state.projects] };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE_PROJECT':
      return { ...state, projects: state.projects.filter((p) => p.id !== action.payload) };
    case 'ADD_CERTIFICATION':
      return { ...state, certifications: [action.payload, ...state.certifications] };
    case 'UPDATE_CERTIFICATION':
      return {
        ...state,
        certifications: state.certifications.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CERTIFICATION':
      return { ...state, certifications: state.certifications.filter((c) => c.id !== action.payload) };
    case 'SET_THEME_COLOR':
      return { ...state, themeColor: action.payload };
    case 'SET_FONT_FAMILY':
      return { ...state, fontFamily: action.payload };
    case 'LOAD_RESUME':
      return action.payload;
    case 'RESET':
      return defaultResume;
    default:
      return state;
  }
}

interface ResumeContextValue {
  resume: ResumeData;
  dispatch: React.Dispatch<Action>;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, dispatch] = useReducer(resumeReducer, defaultResume);
  return <ResumeContext.Provider value={{ resume, dispatch }}>{children}</ResumeContext.Provider>;
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used within ResumeProvider');
  return ctx;
}
