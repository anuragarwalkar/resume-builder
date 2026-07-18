import React, { createContext, useContext, useReducer, useEffect, useState, type ReactNode } from 'react';
import type {
  ResumeData,
  ResumeTemplate,
  PersonalInfo,
  WorkExperience,
  Education,
  Skill,
  Project,
  Certification,
  FontSize,
  SkillsDisplayStyle,
  SectionId,
} from '../types/resume';
import { defaultResume } from '../data/defaultResume';
import { useAuth } from './AuthContext';
import { loadResume, saveResume } from '../firebase/firestoreService';
import { useAutoSave, type SaveStatus } from '../hooks/useAutoSave';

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
  | { type: 'SET_FONT_SIZE'; payload: FontSize }
  | { type: 'SET_SKILLS_DISPLAY_STYLE'; payload: SkillsDisplayStyle }
  | { type: 'SET_TEMPLATE'; payload: ResumeTemplate }
  | { type: 'REORDER_SECTIONS'; payload: SectionId[] }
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
    case 'SET_FONT_SIZE':
      return { ...state, fontSize: action.payload };
    case 'SET_SKILLS_DISPLAY_STYLE':
      return { ...state, skillsDisplayStyle: action.payload };
    case 'SET_TEMPLATE':
      return { ...state, template: action.payload };
    case 'REORDER_SECTIONS':
      return { ...state, sectionOrder: action.payload };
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
  saveStatus: SaveStatus;
  dataLoading: boolean;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, dispatch] = useReducer(resumeReducer, defaultResume);
  const { user } = useAuth();
  // Initialize as true so we don't enable auto-save before the first load completes
  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Stable uid string — avoids re-running the effect when the User object reference changes
  const uid = user?.uid;

  // Auto-save to Firestore on every change (debounced)
  // Disabled while loading or if loading failed (to prevent overwriting Cloud data with defaults)
  const { saveStatus } = useAutoSave(resume, uid, !dataLoading && !loadError);

  // Load resume from Firestore when provider mounts (user is always authenticated here)
  useEffect(() => {
    if (!uid) return;

    let cancelled = false;

    async function load() {
      setDataLoading(true);
      setLoadError(false);
      try {
        // Add an 8-second timeout to prevent infinite loading if Firestore is uninitialized or blocked
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Firestore load timeout')), 8000)
        );
        
        const saved = await Promise.race([
          loadResume(uid!),
          timeoutPromise
        ]);

        if (cancelled) return;

        if (saved) {
          // Existing user — load saved resume, safely merging with default structure
          // This prevents crashes if the Firestore document is missing objects/arrays
          const safeResume: ResumeData = {
            ...defaultResume,
            ...saved,
            personal: { ...defaultResume.personal, ...(saved.personal || {}) },
            experience: saved.experience || [],
            education: saved.education || [],
            skills: saved.skills || [],
            projects: saved.projects || [],
            certifications: saved.certifications || [],
            sectionOrder: saved.sectionOrder || defaultResume.sectionOrder,
          };

          if (!safeResume.personal.name && user!.displayName) safeResume.personal.name = user!.displayName;
          if (!safeResume.personal.email && user!.email) safeResume.personal.email = user!.email;
          if (!safeResume.personal.avatar && user!.photoURL) safeResume.personal.avatar = user!.photoURL;
          
          dispatch({ type: 'LOAD_RESUME', payload: safeResume });
        } else {
          // First-time user — autofill from Google profile, then save
          const autofill: Partial<PersonalInfo> = {};
          if (user!.displayName) autofill.name = user!.displayName;
          if (user!.email) autofill.email = user!.email;
          if (user!.photoURL) autofill.avatar = user!.photoURL;

          dispatch({ type: 'SET_PERSONAL', payload: autofill });

          // Save the initial state with autofilled data to Firestore
          const initialResume: ResumeData = {
            ...defaultResume,
            personal: { ...defaultResume.personal, ...autofill },
          };
          // Don't await this so we don't block the UI if Firestore is hanging
          saveResume(uid!, initialResume).catch(e => console.warn('Background save failed', e));
        }
      } catch (err) {
        console.error('Failed to load resume from Firestore:', err);
        // On failure, we'll just fall back to the default empty state, but we should at least autofill name
        if (!cancelled) {
          setLoadError(true);
          const autofill: Partial<PersonalInfo> = {};
          if (user!.displayName) autofill.name = user!.displayName;
          if (user!.email) autofill.email = user!.email;
          dispatch({ type: 'SET_PERSONAL', payload: autofill });
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [uid]);

  return (
    <ResumeContext.Provider value={{ resume, dispatch, saveStatus, dataLoading }}>
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used within ResumeProvider');
  return ctx;
}
