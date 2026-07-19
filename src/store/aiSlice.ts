import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AIProviderConfig, AISettingsState } from '../types/ai';
import {
  saveAIProviders,
  loadAIProviders,
  saveActiveProviderId,
  loadActiveProviderId,
} from '../services/aiStorageService';

const persisted = loadAIProviders();
const persistedActive = loadActiveProviderId();

const initialState: AISettingsState = {
  providers: persisted,
  activeProviderId: persistedActive,
  settingsModalOpen: false,
  availableModels: {},
  modelsFetching: {},
  generateModalOpen: false,
  generateStatus: 'idle',
  generateError: null,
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
      saveAIProviders(state.providers);
      saveActiveProviderId(state.activeProviderId);
    },

    updateProvider: (state, action: PayloadAction<AIProviderConfig>) => {
      const index = state.providers.findIndex((p) => p.id === action.payload.id);
      if (index === -1) return;

      if (action.payload.isDefault) {
        state.providers.forEach((p) => { p.isDefault = false; });
      }
      state.providers[index] = action.payload;
      saveAIProviders(state.providers);
    },

    removeProvider: (state, action: PayloadAction<string>) => {
      state.providers = state.providers.filter((p) => p.id !== action.payload);
      if (state.activeProviderId === action.payload) {
        state.activeProviderId = state.providers[0]?.id ?? null;
      }
      saveAIProviders(state.providers);
      saveActiveProviderId(state.activeProviderId);
    },

    setActiveProvider: (state, action: PayloadAction<string | null>) => {
      state.activeProviderId = action.payload;
      saveActiveProviderId(action.payload);
    },

    setConnectionStatus: (state, action: PayloadAction<{ id: string; connected: boolean }>) => {
      const provider = state.providers.find((p) => p.id === action.payload.id);
      if (!provider) return;
      provider.isConnected = action.payload.connected;
      saveAIProviders(state.providers);
    },

    toggleSettingsModal: (state, action: PayloadAction<boolean>) => {
      state.settingsModalOpen = action.payload;
    },

    setAvailableModels: (state, action: PayloadAction<{ key: string; models: string[] }>) => {
      state.availableModels[action.payload.key] = action.payload.models;
    },

    setModelsFetching: (state, action: PayloadAction<{ key: string; fetching: boolean }>) => {
      state.modelsFetching[action.payload.key] = action.payload.fetching;
    },

    loadProviders: (state) => {
      state.providers = loadAIProviders();
      state.activeProviderId = loadActiveProviderId();
    },

    toggleGenerateModal: (state, action: PayloadAction<boolean>) => {
      state.generateModalOpen = action.payload;
      if (!action.payload) {
        state.generateStatus = 'idle';
        state.generateError = null;
      }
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
  loadProviders,
  toggleGenerateModal,
  setGenerateStatus,
  setGenerateError,
} = aiSlice.actions;

export default aiSlice.reducer;
