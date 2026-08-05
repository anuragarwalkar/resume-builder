import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AIProviderConfig, AISettingsState, AIGenerateMode } from '../types/ai';
import { createBuiltInProvider, BUILTIN_PROVIDER_ID } from '../data/aiProviders';

const initialBuiltIn = createBuiltInProvider();
const initialProviders: AIProviderConfig[] = initialBuiltIn ? [{ ...initialBuiltIn, isDefault: true }] : [];

const initialState: AISettingsState = {
  providers: initialProviders,
  activeProviderId: initialBuiltIn ? initialBuiltIn.id : null,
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
      const target = state.providers.find((p) => p.id === action.payload);
      if (!target || target.isBuiltIn) return;

      state.providers = state.providers.filter((p) => p.id !== action.payload);
      const wasActive = state.activeProviderId === action.payload;
      state.activeProviderId = wasActive ? (state.providers[0]?.id ?? null) : state.activeProviderId;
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

    syncBuiltInProviders: (state) => {
      const builtin = createBuiltInProvider();
      const existingIndex = state.providers.findIndex((p) => p.id === BUILTIN_PROVIDER_ID || p.isBuiltIn);

      if (!builtin && existingIndex === -1) return;
      if (!builtin) {
        const wasActive = state.activeProviderId === state.providers[existingIndex]?.id;
        state.providers = state.providers.filter((p) => !p.isBuiltIn && p.id !== BUILTIN_PROVIDER_ID);
        state.activeProviderId = wasActive ? (state.providers[0]?.id ?? null) : state.activeProviderId;
        return;
      }

      if (existingIndex !== -1) {
        const existing = state.providers[existingIndex];
        state.providers[existingIndex] = {
          ...existing,
          provider: builtin.provider,
          label: builtin.label,
          baseUrl: builtin.baseUrl,
          model: builtin.model,
          apiKey: '',
          isBuiltIn: true,
        };
        return;
      }

      const shouldBeDefault = state.providers.length === 0 || !state.activeProviderId;
      const providerToAdd = { ...builtin, isDefault: shouldBeDefault };

      state.providers = state.providers.map((p) => ({ ...p, isDefault: shouldBeDefault ? false : p.isDefault }));
      state.activeProviderId = shouldBeDefault ? providerToAdd.id : state.activeProviderId;
      state.providers.unshift(providerToAdd);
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
  syncBuiltInProviders,
} = aiSlice.actions;

export default aiSlice.reducer;

