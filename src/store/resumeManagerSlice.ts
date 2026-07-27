import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ResumeMeta, ResumeManagerState } from '../types/resumeManager';

const initialState: ResumeManagerState = {
  resumes: [],
  activeResumeId: null,
  isLoading: false,
};

export const resumeManagerSlice = createSlice({
  name: 'resumeManager',
  initialState,
  reducers: {
    setResumes: (state, action: PayloadAction<ResumeMeta[]>) => {
      state.resumes = action.payload;
    },
    setActiveResumeId: (state, action: PayloadAction<string | null>) => {
      state.activeResumeId = action.payload;
    },
    setManagerLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    addResumeMeta: (state, action: PayloadAction<ResumeMeta>) => {
      state.resumes.unshift(action.payload);
    },
    updateResumeMeta: (state, action: PayloadAction<ResumeMeta>) => {
      const index = state.resumes.findIndex((r) => r.id === action.payload.id);
      if (index !== -1) {
        state.resumes[index] = action.payload;
      }
    },
    removeResumeMeta: (state, action: PayloadAction<string>) => {
      state.resumes = state.resumes.filter((r) => r.id !== action.payload);
      if (state.activeResumeId === action.payload) {
        state.activeResumeId = state.resumes.length > 0 ? state.resumes[0].id : null;
      }
    },
  },
});

export const {
  setResumes,
  setActiveResumeId,
  setManagerLoading,
  addResumeMeta,
  updateResumeMeta,
  removeResumeMeta,
} = resumeManagerSlice.actions;

export default resumeManagerSlice.reducer;
