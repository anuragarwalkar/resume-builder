import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { AIProviderConfig } from '../types/ai';
import {
  addProvider,
  updateProvider,
  removeProvider,
  setActiveProvider,
  setConnectionStatus,
  toggleSettingsModal,
  setAvailableModels,
  setModelsFetching,
} from '../store/aiSlice';

export function useAISettings() {
  const dispatch = useDispatch();
  const providers = useSelector((state: RootState) => state.ai.providers);
  const activeProviderId = useSelector((state: RootState) => state.ai.activeProviderId);
  const isModalOpen = useSelector((state: RootState) => state.ai.settingsModalOpen);
  const settingsModalTab = useSelector((state: RootState) => state.ai.settingsModalTab);
  const availableModels = useSelector((state: RootState) => state.ai.availableModels);
  const modelsFetching = useSelector((state: RootState) => state.ai.modelsFetching);

  const activeProvider = providers.find((p) => p.id === activeProviderId) ?? null;

  const handleAddProvider = useCallback(
    (config: AIProviderConfig) => dispatch(addProvider(config)),
    [dispatch]
  );

  const handleUpdateProvider = useCallback(
    (config: AIProviderConfig) => dispatch(updateProvider(config)),
    [dispatch]
  );

  const handleRemoveProvider = useCallback(
    (id: string) => dispatch(removeProvider(id)),
    [dispatch]
  );

  const handleSetActive = useCallback(
    (id: string | null) => dispatch(setActiveProvider(id)),
    [dispatch]
  );

  const handleTestConnection = useCallback(
    async (config: AIProviderConfig): Promise<{ ok: boolean; error?: string }> => {
      try {
        const { testConnection } = await import('../services/langchainService');
        const result = await testConnection(config);
        dispatch(setConnectionStatus({ id: config.id, connected: result.ok }));
        return result;
      } catch (err: any) {
        dispatch(setConnectionStatus({ id: config.id, connected: false }));
        return { ok: false, error: err?.message ?? 'Connection test failed' };
      }
    },
    [dispatch]
  );

  const handleFetchModels = useCallback(
    async (provider: AIProviderConfig['provider'], apiKey: string, baseUrl: string) => {
      const key = `${provider}:${baseUrl}`;
      dispatch(setModelsFetching({ key, fetching: true }));
      try {
        const { fetchAvailableModels } = await import('../services/langchainService');
        const models = await fetchAvailableModels(provider, apiKey, baseUrl);
        dispatch(setAvailableModels({ key, models }));
        return models;
      } catch {
        dispatch(setAvailableModels({ key, models: [] }));
        return [];
      } finally {
        dispatch(setModelsFetching({ key, fetching: false }));
      }
    },
    [dispatch]
  );

  const openSettings = useCallback((tab?: 'general' | 'ai') => dispatch(toggleSettingsModal(tab ? { open: true, tab } : true)), [dispatch]);
  const closeSettings = useCallback(() => dispatch(toggleSettingsModal(false)), [dispatch]);

  const setSettingsTab = useCallback((tab: 'general' | 'ai') => dispatch({ type: 'ai/setSettingsModalTab', payload: tab }), [dispatch]);

  return {
    providers,
    activeProvider,
    activeProviderId,
    isModalOpen,
    settingsModalTab,
    availableModels,
    modelsFetching,
    addProvider: handleAddProvider,
    updateProvider: handleUpdateProvider,
    removeProvider: handleRemoveProvider,
    setActive: handleSetActive,
    testConnection: handleTestConnection,
    fetchModels: handleFetchModels,
    openSettings,
    closeSettings,
    setSettingsTab,
  };
}
