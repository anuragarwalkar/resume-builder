import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ResumeMeta, ResumeManagerState } from '../types/resumeManager';

const initialState: ResumeManagerState = {
  resumes: [],
  activeResumeId: null,
  isLoading: false,
  isCreating: false,
  isDuplicating: null,
  deleteModal: {
    isOpen: false,
    resumeId: null,
    resumeTitle: '',
    isDeleting: false,
    error: null,
  },
  renameModal: {
    isOpen: false,
    resumeId: null,
    currentTitle: '',
    newTitle: '',
    isRenaming: false,
    error: null,
  },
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
    setCreatingResume: (state, action: PayloadAction<boolean>) => {
      state.isCreating = action.payload;
    },
    setDuplicatingResumeId: (state, action: PayloadAction<string | null>) => {
      state.isDuplicating = action.payload;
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
    openDeleteModal: (state, action: PayloadAction<{ resumeId: string; resumeTitle: string }>) => {
      state.deleteModal = {
        isOpen: true,
        resumeId: action.payload.resumeId,
        resumeTitle: action.payload.resumeTitle,
        isDeleting: false,
        error: null,
      };
    },
    closeDeleteModal: (state) => {
      state.deleteModal.isOpen = false;
      state.deleteModal.isDeleting = false;
      state.deleteModal.error = null;
      state.deleteModal.resumeId = null;
    },
    setDeletingResume: (state, action: PayloadAction<boolean>) => {
      state.deleteModal.isDeleting = action.payload;
    },
    setDeleteResumeError: (state, action: PayloadAction<string | null>) => {
      state.deleteModal.error = action.payload;
    },
    openRenameModal: (state, action: PayloadAction<{ resumeId: string; resumeTitle: string }>) => {
      state.renameModal = {
        isOpen: true,
        resumeId: action.payload.resumeId,
        currentTitle: action.payload.resumeTitle,
        newTitle: action.payload.resumeTitle,
        isRenaming: false,
        error: null,
      };
    },
    closeRenameModal: (state) => {
      state.renameModal.isOpen = false;
      state.renameModal.resumeId = null;
      state.renameModal.currentTitle = '';
      state.renameModal.newTitle = '';
      state.renameModal.isRenaming = false;
      state.renameModal.error = null;
    },
    setRenameValue: (state, action: PayloadAction<string>) => {
      state.renameModal.newTitle = action.payload;
    },
    setRenamingResume: (state, action: PayloadAction<boolean>) => {
      state.renameModal.isRenaming = action.payload;
    },
    setRenameResumeError: (state, action: PayloadAction<string | null>) => {
      state.renameModal.error = action.payload;
    },
  },
});

export const {
  setResumes,
  setActiveResumeId,
  setManagerLoading,
  setCreatingResume,
  setDuplicatingResumeId,
  addResumeMeta,
  updateResumeMeta,
  removeResumeMeta,
  openDeleteModal,
  closeDeleteModal,
  setDeletingResume,
  setDeleteResumeError,
  openRenameModal,
  closeRenameModal,
  setRenameValue,
  setRenamingResume,
  setRenameResumeError,
} = resumeManagerSlice.actions;

export default resumeManagerSlice.reducer;
