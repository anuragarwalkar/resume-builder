import { useState, useCallback, useEffect } from 'react';
import type { AIProvider, AIProviderConfig } from '../types/ai';
import { PROVIDER_META } from '../data/aiProviders';
import { useAISettings } from './useAISettings';

export interface ModalFormState {
  provider: AIProvider;
  label: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  isDefault: boolean;
}

const createEmptyForm = (provider: AIProvider = 'openai'): ModalFormState => ({
  provider,
  label: PROVIDER_META[provider].name,
  apiKey: '',
  baseUrl: PROVIDER_META[provider].defaultBaseUrl,
  model: PROVIDER_META[provider].fallbackModels[0] ?? '',
  isDefault: false,
});

export function useAISettingsModal() {
  const {
    providers,
    addProvider,
    updateProvider,
    removeProvider,
    setActive,
    testConnection,
    fetchModels,
    closeSettings,
    availableModels,
    modelsFetching,
    settingsModalTab,
    setSettingsTab,
  } = useAISettings();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ModalFormState>(createEmptyForm());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; error?: string } | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  const modelsKey = `${form.provider}:${form.baseUrl}`;
  const models = availableModels[modelsKey] ?? [];
  const isFetchingModels = modelsFetching[modelsKey] ?? false;
  const meta = PROVIDER_META[form.provider];

  // Fetch models when provider/apiKey/baseUrl change (with debounce-like guard)
  useEffect(() => {
    if (!form.apiKey && meta.requiresApiKey) return;
    if (models.length > 0) return;
    if (isFetchingModels) return;

    fetchModels(form.provider, form.apiKey, form.baseUrl);
  }, [form.provider, form.apiKey, form.baseUrl, meta.requiresApiKey, models.length, isFetchingModels, fetchModels]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeSettings]);

  const displayModels = models.length > 0 ? models : meta.fallbackModels;

  const handleProviderChange = useCallback((provider: AIProvider) => {
    const providerMeta = PROVIDER_META[provider];
    setForm((prev) => ({
      ...prev,
      provider,
      label: prev.label === PROVIDER_META[prev.provider].name ? providerMeta.name : prev.label,
      baseUrl: providerMeta.defaultBaseUrl,
      model: providerMeta.fallbackModels[0] ?? '',
      apiKey: '',
    }));
    setTestResult(null);
    setShowApiKey(false);
  }, []);

  const handleFieldChange = useCallback(
    (field: keyof ModalFormState, value: string | boolean) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setTestResult(null);
    },
    []
  );

  const handleRefreshModels = useCallback(() => {
    fetchModels(form.provider, form.apiKey, form.baseUrl);
  }, [form.provider, form.apiKey, form.baseUrl, fetchModels]);

  const handleEditProvider = useCallback((config: AIProviderConfig) => {
    setEditingId(config.id);
    setForm({
      provider: config.provider,
      label: config.label,
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      isDefault: config.isDefault,
    });
    setTestResult(config.isConnected ? { ok: true } : null);
    setShowApiKey(false);
  }, []);

  const handleNewProvider = useCallback(() => {
    setEditingId(null);
    setForm(createEmptyForm());
    setTestResult(null);
    setShowApiKey(false);
  }, []);

  const handleTestConnection = useCallback(async () => {
    setTesting(true);
    setTestResult(null);

    const config: AIProviderConfig = {
      id: editingId ?? `temp-${Date.now()}`,
      provider: form.provider,
      label: form.label,
      apiKey: form.apiKey,
      baseUrl: form.baseUrl,
      model: form.model,
      isDefault: form.isDefault,
      isConnected: false,
    };

    const result = await testConnection(config);
    setTestResult(result);
    setTesting(false);
  }, [editingId, form, testConnection]);

  const handleSave = useCallback(() => {
    const config: AIProviderConfig = {
      id: editingId ?? `${form.provider}-${Date.now()}`,
      provider: form.provider,
      label: form.label,
      apiKey: form.apiKey,
      baseUrl: form.baseUrl,
      model: form.model,
      isDefault: form.isDefault || providers.length === 0,
      isConnected: testResult?.ok ?? false,
    };

    if (editingId) {
      updateProvider(config);
    } else {
      addProvider(config);
    }

    if (config.isDefault) {
      setActive(config.id);
    }

    handleNewProvider();
  }, [editingId, form, providers.length, testResult, addProvider, updateProvider, setActive, handleNewProvider]);

  const handleDelete = useCallback(
    (id: string) => {
      removeProvider(id);
      if (editingId === id) {
        handleNewProvider();
      }
    },
    [editingId, removeProvider, handleNewProvider]
  );

  const canSave = Boolean(
    form.label.trim() &&
    form.model.trim() &&
    (!meta.requiresApiKey || form.apiKey.trim())
  );

  return {
    // Form state
    form,
    editingId,
    testing,
    testResult,
    showApiKey,
    meta,
    displayModels,
    isFetchingModels,
    canSave,

    // Provider list
    providers,

    // Actions
    handleProviderChange,
    handleFieldChange,
    handleEditProvider,
    handleNewProvider,
    handleTestConnection,
    handleSave,
    handleDelete,
    handleRefreshModels,
    setShowApiKey,
    closeSettings,
    settingsModalTab,
    setSettingsTab,
  };
}
