import { useState, useCallback, useEffect } from 'react';
import type { AIProvider, AIProviderConfig } from '../types/ai';
import { PROVIDER_META, resolveBuiltInApiKey } from '../data/aiProviders';
import { useAISettings } from './useAISettings';

export interface ModalFormState {
  provider: AIProvider;
  label: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  isDefault: boolean;
  isBuiltIn?: boolean;
}

const createEmptyForm = (provider: AIProvider = 'openai'): ModalFormState => ({
  provider,
  label: PROVIDER_META[provider].name,
  apiKey: '',
  baseUrl: PROVIDER_META[provider].defaultBaseUrl,
  model: PROVIDER_META[provider].fallbackModels[0] ?? '',
  isDefault: false,
  isBuiltIn: false,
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
    if (!form.apiKey && !form.isBuiltIn && meta.requiresApiKey) return;
    if (models.length > 0) return;
    if (isFetchingModels) return;

    const apiKeyToUse = form.isBuiltIn ? resolveBuiltInApiKey() : form.apiKey;
    fetchModels(form.provider, apiKeyToUse, form.baseUrl);
  }, [form.provider, form.apiKey, form.baseUrl, form.isBuiltIn, meta.requiresApiKey, models.length, isFetchingModels, fetchModels]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSettings();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeSettings]);

  const baseModels = models.length > 0 ? models : meta.fallbackModels;
  const displayModels = form.model && !baseModels.includes(form.model)
    ? [form.model, ...baseModels]
    : baseModels;

  const handleProviderChange = useCallback((provider: AIProvider) => {
    if (form.isBuiltIn) return;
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
  }, [form.isBuiltIn]);

  const handleFieldChange = useCallback(
    (field: keyof ModalFormState, value: string | boolean) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      setTestResult(null);
    },
    []
  );

  const handleRefreshModels = useCallback(() => {
    const apiKeyToUse = form.isBuiltIn ? resolveBuiltInApiKey() : form.apiKey;
    fetchModels(form.provider, apiKeyToUse, form.baseUrl);
  }, [form.provider, form.apiKey, form.baseUrl, form.isBuiltIn, fetchModels]);

  const handleEditProvider = useCallback((config: AIProviderConfig) => {
    setEditingId(config.id);
    setForm({
      provider: config.provider,
      label: config.label,
      apiKey: config.isBuiltIn ? '' : config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      isDefault: config.isDefault,
      isBuiltIn: Boolean(config.isBuiltIn),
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

    const apiKeyToUse = form.isBuiltIn ? resolveBuiltInApiKey() : form.apiKey;
    const config: AIProviderConfig = {
      id: editingId ?? `temp-${Date.now()}`,
      provider: form.provider,
      label: form.label,
      apiKey: apiKeyToUse,
      baseUrl: form.baseUrl,
      model: form.model,
      isDefault: form.isDefault,
      isConnected: false,
      isBuiltIn: form.isBuiltIn,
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
      apiKey: form.isBuiltIn ? '' : form.apiKey,
      baseUrl: form.baseUrl,
      model: form.model,
      isDefault: form.isDefault || providers.length === 0,
      isConnected: testResult?.ok ?? false,
      isBuiltIn: form.isBuiltIn,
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
    (!meta.requiresApiKey || form.apiKey.trim() || form.isBuiltIn)
  );

  const canTestConnection = Boolean(
    !testing && (!meta.requiresApiKey || form.apiKey.trim() || form.isBuiltIn)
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
    canTestConnection,
    isBuiltIn: Boolean(form.isBuiltIn),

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
