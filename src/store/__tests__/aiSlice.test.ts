import { describe, it, expect } from 'vitest';
import aiReducer, {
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
} from '../aiSlice';
import type { AIProviderConfig } from '../../types/ai';
import { createBuiltInProvider } from '../../data/aiProviders';

describe('aiSlice', () => {
  const initialState = {
    providers: [],
    activeProviderId: null,
    settingsModalOpen: false,
    availableModels: {},
    modelsFetching: {},
    generateModalOpen: false,
    generateMode: 'generate' as const,
    generateStatus: 'idle' as const,
    generateError: null,
    settingsModalTab: 'general' as const,
  };

  const mockProvider: AIProviderConfig = {
    id: 'openai-1',
    provider: 'openai',
    label: 'My OpenAI',
    apiKey: 'sk-123',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o',
    isDefault: true,
    isConnected: false,
  };

  it('should handle initial state', () => {
    const initialBuiltIn = createBuiltInProvider();
    const expectedProviders = initialBuiltIn ? [{ ...initialBuiltIn, isDefault: true }] : [];
    const expectedActiveId = initialBuiltIn ? initialBuiltIn.id : null;

    expect(aiReducer(undefined, { type: 'unknown' })).toEqual({
      ...initialState,
      providers: expectedProviders,
      activeProviderId: expectedActiveId,
    });
  });

  it('should handle addProvider', () => {
    const state = aiReducer(initialState, addProvider(mockProvider));
    expect(state.providers.length).toBe(1);
    expect(state.providers[0]).toEqual(mockProvider);
    expect(state.activeProviderId).toBe(mockProvider.id);
  });

  it('should handle addProvider (setting default)', () => {
    let state = aiReducer(initialState, addProvider(mockProvider));
    const newProvider: AIProviderConfig = { ...mockProvider, id: 'openai-2', isDefault: true };
    state = aiReducer(state, addProvider(newProvider));
    
    expect(state.providers.find(p => p.id === 'openai-1')?.isDefault).toBe(false);
    expect(state.providers.find(p => p.id === 'openai-2')?.isDefault).toBe(true);
    expect(state.activeProviderId).toBe('openai-2'); // newly added default becomes active
  });

  it('should handle updateProvider', () => {
    let state = aiReducer(initialState, addProvider(mockProvider));
    const updated = { ...mockProvider, label: 'Updated Label' };
    state = aiReducer(state, updateProvider(updated));
    expect(state.providers[0].label).toBe('Updated Label');
  });

  it('should handle removeProvider', () => {
    let state = aiReducer(initialState, addProvider(mockProvider));
    state = aiReducer(state, removeProvider('openai-1'));
    expect(state.providers.length).toBe(0);
    expect(state.activeProviderId).toBe(null);
  });

  it('should handle setActiveProvider', () => {
    const state = aiReducer(initialState, setActiveProvider('openai-2'));
    expect(state.activeProviderId).toBe('openai-2');
  });

  it('should handle setConnectionStatus', () => {
    let state = aiReducer(initialState, addProvider(mockProvider));
    state = aiReducer(state, setConnectionStatus({ id: 'openai-1', connected: true }));
    expect(state.providers[0].isConnected).toBe(true);
  });

  it('should handle toggleSettingsModal (boolean)', () => {
    const state = aiReducer(initialState, toggleSettingsModal(true));
    expect(state.settingsModalOpen).toBe(true);
  });

  it('should handle toggleSettingsModal (object)', () => {
    const state = aiReducer(initialState, toggleSettingsModal({ open: true, tab: 'ai' }));
    expect(state.settingsModalOpen).toBe(true);
    expect(state.settingsModalTab).toBe('ai');
  });

  it('should handle setAvailableModels', () => {
    const state = aiReducer(initialState, setAvailableModels({ key: 'openai-1', models: ['gpt-4'] }));
    expect(state.availableModels['openai-1']).toEqual(['gpt-4']);
  });

  it('should handle setModelsFetching', () => {
    const state = aiReducer(initialState, setModelsFetching({ key: 'openai-1', fetching: true }));
    expect(state.modelsFetching['openai-1']).toBe(true);
  });

  it('should handle toggleGenerateModal', () => {
    const state = aiReducer(initialState, toggleGenerateModal({ open: true, mode: 'refine' }));
    expect(state.generateModalOpen).toBe(true);
    expect(state.generateMode).toBe('refine');
  });

  it('should handle setGenerateStatus', () => {
    const state = aiReducer(initialState, setGenerateStatus('generating'));
    expect(state.generateStatus).toBe('generating');
  });

  it('should handle setGenerateError', () => {
    const state = aiReducer(initialState, setGenerateError('API error'));
    expect(state.generateError).toBe('API error');
  });

  it('should handle setGenerateMode', () => {
    const state = aiReducer(initialState, setGenerateMode('refine'));
    expect(state.generateMode).toBe('refine');
  });

  it('should handle syncBuiltInProviders', () => {
    const state = aiReducer(initialState, syncBuiltInProviders());
    const initialBuiltIn = createBuiltInProvider();
    const expectedCount = initialBuiltIn ? 1 : 0;
    expect(state.providers.length).toBe(expectedCount);
  });
});
