import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AIProviderConfig, AISettingsState, AIGenerateMode } from '../types/ai';

const initialState: AISettingsState = {
  providers: [],
  activeProviderId: null,
  settingsModalOpen: false,
  availableModels: {},
  modelsFetching: {},
  generateModalOpen: false,
  generateMode: 'generate',
  generateStatus: 'idle',
  generateError: null,
  settingsModalTab: 'general',
};

export const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    addProvider: (state, action: PayloadAction<AIProviderConfig>) => {
      if (action.payload.isDefault) {
        state.providers.forEach((p) => { p.isDefault = false; });
      }
      state.providers.push(action.payload);
      if (!state.activeProviderId || action.payload.isDefault) {
        state.activeProviderId = action.payload.id;
      }
    },

    updateProvider: (state, action: PayloadAction<AIProviderConfig>) => {
      const index = state.providers.findIndex((p) => p.id === action.payload.id);
      if (index === -1) return;

      if (action.payload.isDefault) {
        state.providers.forEach((p) => { p.isDefault = false; });
      }
      state.providers[index] = action.payload;
    },

    removeProvider: (state, action: PayloadAction<string>) => {
      state.providers = state.providers.filter((p) => p.id !== action.payload);
      if (state.activeProviderId === action.payload) {
        state.activeProviderId = state.providers[0]?.id ?? null;
      }
    },

    setActiveProvider: (state, action: PayloadAction<string | null>) => {
      state.activeProviderId = action.payload;
    },

    setConnectionStatus: (state, action: PayloadAction<{ id: string; connected: boolean }>) => {
      const provider = state.providers.find((p) => p.id === action.payload.id);
      if (!provider) return;
      provider.isConnected = action.payload.connected;
    },

    toggleSettingsModal: (state, action: PayloadAction<boolean | { open: boolean; tab: 'general' | 'ai' }>) => {
      if (typeof action.payload === 'boolean') {
        state.settingsModalOpen = action.payload;
        if (!action.payload) {
          state.settingsModalTab = 'general';
        }
      } else {
        state.settingsModalOpen = action.payload.open;
        if (action.payload.tab) {
          state.settingsModalTab = action.payload.tab;
        }
        if (!action.payload.open) {
          state.settingsModalTab = 'general';
        }
      }
    },

    setSettingsModalTab: (state, action: PayloadAction<'general' | 'ai'>) => {
      state.settingsModalTab = action.payload;
    },

    setAvailableModels: (state, action: PayloadAction<{ key: string; models: string[] }>) => {
      state.availableModels[action.payload.key] = action.payload.models;
    },

    setModelsFetching: (state, action: PayloadAction<{ key: string; fetching: boolean }>) => {
      state.modelsFetching[action.payload.key] = action.payload.fetching;
    },

    toggleGenerateModal: (state, action: PayloadAction<boolean | { open: boolean; mode?: AIGenerateMode }>) => {
      if (typeof action.payload === 'boolean') {
        state.generateModalOpen = action.payload;
      } else {
        state.generateModalOpen = action.payload.open;
        if (action.payload.mode) {
          state.generateMode = action.payload.mode;
        }
      }
      if (!state.generateModalOpen) {
        state.generateStatus = 'idle';
        state.generateError = null;
      }
    },

    setGenerateMode: (state, action: PayloadAction<AIGenerateMode>) => {
      state.generateMode = action.payload;
    },
    
    setGenerateStatus: (state, action: PayloadAction<'idle' | 'generating' | 'success' | 'error'>) => {
      state.generateStatus = action.payload;
    },
    
    setGenerateError: (state, action: PayloadAction<string | null>) => {
      state.generateError = action.payload;
    },
  },
});

export const {
  addProvider,
  updateProvider,
  removeProvider,
  setActiveProvider,
  setConnectionStatus,
  toggleSettingsModal,
  setAvailableModels,
  setModelsFetching,
  toggleGenerateModal,
  setGenerateMode,
  setGenerateStatus,
  setGenerateError,
} = aiSlice.actions;

export default aiSlice.reducer;

