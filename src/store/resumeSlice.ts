import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  ResumeData,
  PersonalInfo,
  WorkExperience,
  Education,
  Skill,
  Project,
  Certification,
  FontSize,
  SkillsDisplayStyle,
  ResumeTemplate,
  CustomSection,
  CustomSectionItem,
  LayoutConfig,
} from '../types/resume';
import { defaultResume } from '../data/defaultResume';
import { getTemplateLayoutMeta } from '../data/templateRegistry';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface ResumeState {
  data: ResumeData;
  dataLoading: boolean;
  saveStatus: SaveStatus;
  saveError: string | null;
  isOffline: boolean;
  hasUnsyncedChanges: boolean;
  isGuestResumeCreated: boolean;
}

const initialState: ResumeState = {
  data: defaultResume,
  dataLoading: true,
  saveStatus: 'idle',
  saveError: null,
  isOffline: !navigator.onLine,
  hasUnsyncedChanges: false,
  isGuestResumeCreated: false,
};

export const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {
    setIsOffline: (state, action: PayloadAction<boolean>) => {
      state.isOffline = action.payload;
    },
    setHasUnsyncedChanges: (state, action: PayloadAction<boolean>) => {
      state.hasUnsyncedChanges = action.payload;
    },
    setGuestResumeCreated: (state, action: PayloadAction<boolean>) => {
      state.isGuestResumeCreated = action.payload;
    },
    setDataLoading: (state, action: PayloadAction<boolean>) => {
      state.dataLoading = action.payload;
    },
    setSaveStatus: (state, action: PayloadAction<SaveStatus>) => {
      state.saveStatus = action.payload;
      if (action.payload !== 'error') {
        state.saveError = null;
      }
    },
    setSaveError: (state, action: PayloadAction<string | null>) => {
      state.saveError = action.payload;
    },
    setPersonal: (state, action: PayloadAction<Partial<PersonalInfo>>) => {
      state.data.personal = { ...state.data.personal, ...action.payload };
    },
    addExperience: (state, action: PayloadAction<WorkExperience>) => {
      state.data.experience.unshift(action.payload);
    },
    updateExperience: (state, action: PayloadAction<WorkExperience>) => {
      const index = state.data.experience.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) {
        state.data.experience[index] = action.payload;
      }
    },
    deleteExperience: (state, action: PayloadAction<string>) => {
      state.data.experience = state.data.experience.filter((e) => e.id !== action.payload);
    },
    reorderExperience: (state, action: PayloadAction<WorkExperience[]>) => {
      state.data.experience = action.payload;
    },
    addEducation: (state, action: PayloadAction<Education>) => {
      state.data.education.unshift(action.payload);
    },
    updateEducation: (state, action: PayloadAction<Education>) => {
      const index = state.data.education.findIndex((e) => e.id === action.payload.id);
      if (index !== -1) {
        state.data.education[index] = action.payload;
      }
    },
    deleteEducation: (state, action: PayloadAction<string>) => {
      state.data.education = state.data.education.filter((e) => e.id !== action.payload);
    },
    reorderEducation: (state, action: PayloadAction<Education[]>) => {
      state.data.education = action.payload;
    },
    addSkill: (state, action: PayloadAction<Skill>) => {
      state.data.skills.push(action.payload);
    },
    updateSkill: (state, action: PayloadAction<Skill>) => {
      const index = state.data.skills.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.data.skills[index] = action.payload;
      }
    },
    deleteSkill: (state, action: PayloadAction<string>) => {
      state.data.skills = state.data.skills.filter((s) => s.id !== action.payload);
    },
    reorderSkills: (state, action: PayloadAction<Skill[]>) => {
      state.data.skills = action.payload;
    },
    addProject: (state, action: PayloadAction<Project>) => {
      state.data.projects.unshift(action.payload);
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.data.projects.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.data.projects[index] = action.payload;
      }
    },
    deleteProject: (state, action: PayloadAction<string>) => {
      state.data.projects = state.data.projects.filter((p) => p.id !== action.payload);
    },
    reorderProjects: (state, action: PayloadAction<Project[]>) => {
      state.data.projects = action.payload;
    },
    addCertification: (state, action: PayloadAction<Certification>) => {
      state.data.certifications.unshift(action.payload);
    },
    updateCertification: (state, action: PayloadAction<Certification>) => {
      const index = state.data.certifications.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.data.certifications[index] = action.payload;
      }
    },
    deleteCertification: (state, action: PayloadAction<string>) => {
      state.data.certifications = state.data.certifications.filter((c) => c.id !== action.payload);
    },
    reorderCertifications: (state, action: PayloadAction<Certification[]>) => {
      state.data.certifications = action.payload;
    },
    addCustomSection: (state, action: PayloadAction<CustomSection>) => {
      state.data.customSections.push(action.payload);
      state.data.sectionOrder.push(action.payload.id);
      if (state.data.layoutConfig) {
        state.data.layoutConfig.columns[0].sectionIds.push(action.payload.id);
      }
    },
    updateCustomSection: (state, action: PayloadAction<CustomSection>) => {
      const index = state.data.customSections.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.data.customSections[index] = action.payload;
      }
    },
    deleteCustomSection: (state, action: PayloadAction<string>) => {
      state.data.customSections = state.data.customSections.filter((s) => s.id !== action.payload);
      state.data.sectionOrder = state.data.sectionOrder.filter((id) => id !== action.payload);
      if (state.data.layoutConfig) {
        for (const col of state.data.layoutConfig.columns) {
          col.sectionIds = col.sectionIds.filter((id) => id !== action.payload);
        }
        state.data.layoutConfig.hiddenSections = state.data.layoutConfig.hiddenSections.filter(
          (id) => id !== action.payload
        );
      }
    },
    addCustomItem: (state, action: PayloadAction<{ sectionId: string; item: CustomSectionItem }>) => {
      const section = state.data.customSections.find((s) => s.id === action.payload.sectionId);
      if (section) {
        section.items.push(action.payload.item);
      }
    },
    updateCustomItem: (state, action: PayloadAction<{ sectionId: string; item: CustomSectionItem }>) => {
      const section = state.data.customSections.find((s) => s.id === action.payload.sectionId);
      if (section) {
        const index = section.items.findIndex((i) => i.id === action.payload.item.id);
        if (index !== -1) {
          section.items[index] = action.payload.item;
        }
      }
    },
    deleteCustomItem: (state, action: PayloadAction<{ sectionId: string; itemId: string }>) => {
      const section = state.data.customSections.find((s) => s.id === action.payload.sectionId);
      if (section) {
        section.items = section.items.filter((i) => i.id !== action.payload.itemId);
      }
    },
    reorderCustomItems: (state, action: PayloadAction<{ sectionId: string; items: CustomSectionItem[] }>) => {
      const section = state.data.customSections.find((s) => s.id === action.payload.sectionId);
      if (section) {
        section.items = action.payload.items;
      }
    },
    setThemeColor: (state, action: PayloadAction<string>) => {
      state.data.themeColor = action.payload;
    },
    setFontFamily: (state, action: PayloadAction<string>) => {
      state.data.fontFamily = action.payload;
    },
    setFontSize: (state, action: PayloadAction<FontSize>) => {
      state.data.fontSize = action.payload;
    },
    setSkillsDisplayStyle: (state, action: PayloadAction<SkillsDisplayStyle>) => {
      state.data.skillsDisplayStyle = action.payload;
    },
    setTemplate: (state, action: PayloadAction<ResumeTemplate>) => {
      const oldTemplate = state.data.template;
      const newTemplate = action.payload;
      if (oldTemplate === newTemplate) return;

      // Save current layout for the old template
      if (state.data.layoutConfig) {
        if (!state.data.layoutConfigs) {
          state.data.layoutConfigs = {} as Record<ResumeTemplate, LayoutConfig>;
        }
        // Use JSON clone instead of structuredClone to avoid DataCloneError with Immer proxies
        state.data.layoutConfigs[oldTemplate] = JSON.parse(JSON.stringify(state.data.layoutConfig));
      }

      state.data.template = newTemplate;

      // Restore saved layout for the new template, or clear to use default
      const savedLayout = state.data.layoutConfigs?.[newTemplate];
      state.data.layoutConfig = savedLayout ? JSON.parse(JSON.stringify(savedLayout)) : undefined;
    },
    reorderSections: (state, action: PayloadAction<string[]>) => {
      state.data.sectionOrder = action.payload;
    },
    setPublicLink: (state, action: PayloadAction<string>) => {
      state.data.publicLink = action.payload;
    },
    setShowQrCode: (state, action: PayloadAction<boolean>) => {
      state.data.showQrCode = action.payload;
    },
    setLayoutConfig: (state, action: PayloadAction<LayoutConfig>) => {
      state.data.layoutConfig = action.payload;
    },
    setLayoutColumnWidths: (state, action: PayloadAction<number[]>) => {
      if (!state.data.layoutConfig) return;
      state.data.layoutConfig.columnWidthRatios = action.payload;
    },
    toggleSectionVisibility: (state, action: PayloadAction<string>) => {
      const templateMeta = getTemplateLayoutMeta(state.data.template);
      if (!state.data.layoutConfig) {
        state.data.layoutConfig = structuredClone(templateMeta.defaultLayout);
      }
      const sectionId = action.payload;
      const hidden = state.data.layoutConfig.hiddenSections;
      const idx = hidden.indexOf(sectionId);
      if (idx >= 0) {
        hidden.splice(idx, 1);
        // Re-add to first column
        state.data.layoutConfig.columns[0].sectionIds.push(sectionId);
      } else {
        hidden.push(sectionId);
        // Remove from all columns
        for (const col of state.data.layoutConfig.columns) {
          col.sectionIds = col.sectionIds.filter((id) => id !== sectionId);
        }
      }
    },
    loadResumeData: (state, action: PayloadAction<Partial<ResumeData>>) => {
      const incoming = action.payload;
      state.data = {
        ...defaultResume,
        ...incoming,
        personal: { ...defaultResume.personal, ...(incoming.personal || {}) },
        experience: incoming.experience || [],
        education: incoming.education || [],
        skills: incoming.skills || [],
        projects: incoming.projects || [],
        certifications: incoming.certifications || [],
        customSections: incoming.customSections || [],
        sectionOrder: incoming.sectionOrder || defaultResume.sectionOrder,
        layoutConfig: incoming.layoutConfig,
        layoutConfigs: incoming.layoutConfigs,
        publicLink: incoming.publicLink,
        showQrCode: incoming.showQrCode !== undefined ? incoming.showQrCode : defaultResume.showQrCode,
        updatedAt: incoming.updatedAt,
      };
    },
    resetResume: (state) => {
      state.data = defaultResume;
    },
  },
});

export const {
  setIsOffline,
  setHasUnsyncedChanges,
  setDataLoading,
  setSaveStatus,
  setSaveError,
  setPersonal,
  addExperience,
  updateExperience,
  deleteExperience,
  reorderExperience,
  addEducation,
  updateEducation,
  deleteEducation,
  reorderEducation,
  addSkill,
  updateSkill,
  deleteSkill,
  reorderSkills,
  addProject,
  updateProject,
  deleteProject,
  reorderProjects,
  addCertification,
  updateCertification,
  deleteCertification,
  reorderCertifications,
  addCustomSection,
  updateCustomSection,
  deleteCustomSection,
  addCustomItem,
  updateCustomItem,
  deleteCustomItem,
  reorderCustomItems,
  setThemeColor,
  setFontFamily,
  setFontSize,
  setSkillsDisplayStyle,
  setTemplate,
  reorderSections,
  setPublicLink,
  setShowQrCode,
  setLayoutConfig,
  setLayoutColumnWidths,
  toggleSectionVisibility,
  setGuestResumeCreated,
  loadResumeData,
  resetResume,
} = resumeSlice.actions;

export default resumeSlice.reducer;

