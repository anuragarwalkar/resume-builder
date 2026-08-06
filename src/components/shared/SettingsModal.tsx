import {
  X,
  Plus,
  Brain,
  Sparkles,
  Gem,
  Server,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Zap,
  Info,
  Settings,
  Bot,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import type { AIProvider } from '../../types/ai';
import { useAISettingsModal } from '../../hooks/useAISettingsModal';
import { PROVIDER_LIST, PROVIDER_META } from '../../data/aiProviders';
import { ProviderCard } from './ProviderCard';
import { ShowQrCodeSelector } from './DesignSelectors';
import { useGuidedTour } from '../../hooks/useGuidedTour';
import { useAuth } from '../../context/AuthContext';

const PROVIDER_ICONS_SM: Record<string, React.ReactNode> = {
  brain: <Brain size={15} />,
  sparkles: <Sparkles size={15} />,
  gem: <Gem size={15} />,
  server: <Server size={15} />,
};

export function SettingsModal() {
  const { mode: themeMode, setMode: setThemeMode } = useTheme();
  const {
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
    isBuiltIn,
    providers,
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
  } = useAISettingsModal();
  const { restartTour } = useGuidedTour();
  const { user } = useAuth();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={closeSettings}
      />

      {/* Modal */}
      <div role="dialog" aria-modal="true" aria-label="Settings" className="relative w-full h-full md:h-auto max-w-4xl md:max-h-[85vh] md:mx-4 bg-[var(--panel-bg)] md:border border-[var(--border-color)] md:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 flex items-center justify-center">
              <Settings size={18} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Settings
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Manage your application preferences
              </p>
            </div>
          </div>
          <button
            onClick={closeSettings}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          {/* Main Left: Tabs */}
          <div className="w-full md:w-48 border-b md:border-b-0 md:border-r border-[var(--border-color)] flex flex-row md:flex-col shrink-0 p-2 md:p-3 gap-1 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setSettingsTab('general')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                settingsModalTab === 'general'
                  ? 'bg-[var(--hover-overlay)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Settings size={16} />
              General
            </button>
            <button
              onClick={() => setSettingsTab('ai')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                settingsModalTab === 'ai'
                  ? 'bg-[var(--hover-overlay)] text-[var(--text-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Bot size={16} />
              AI Models
            </button>
          </div>

          {/* Main Right: Tab Content */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {settingsModalTab === 'general' && (
              <div className="p-6 flex-1 overflow-y-auto">
                <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-6">General Settings</h3>
                
                {/* Theme Selector */}
                <div className="mb-6">
                  <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-3">
                    Appearance
                  </label>
                  <div className="flex bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg p-1 gap-1 max-w-sm">
                    <button
                      onClick={() => setThemeMode('light')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                        themeMode === 'light'
                          ? 'bg-[var(--panel-bg)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Sun size={15} />
                      Light
                    </button>
                    <button
                      onClick={() => setThemeMode('dark')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                        themeMode === 'dark'
                          ? 'bg-[var(--panel-bg)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Moon size={15} />
                      Dark
                    </button>
                    <button
                      onClick={() => setThemeMode('system')}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                        themeMode === 'system'
                          ? 'bg-[var(--panel-bg)] text-[var(--text-primary)] shadow-sm border border-[var(--border-color)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <Monitor size={15} />
                      System
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-2">
                    Choose how zapCV looks to you. System will follow your OS settings.
                  </p>
                </div>

                {/* Features */}
                <div className="mb-6">
                  <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-3">
                    Features
                  </label>
                  <div className="max-w-sm">
                    <ShowQrCodeSelector />
                  </div>
                </div>

                {/* Onboarding */}
                {user && (
                  <div className="mb-6">
                    <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-3">
                      Onboarding
                    </label>
                    <div className="max-w-sm">
                      <button
                        onClick={() => {
                          closeSettings();
                          restartTour();
                        }}
                        className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-md text-sm font-medium border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all bg-[var(--input-bg)] shadow-sm"
                      >
                        <Sparkles size={15} />
                        Restart Guided Tour
                      </button>
                      <p className="text-[11px] text-[var(--text-muted)] mt-2">
                        Replay the interactive welcome tour.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {settingsModalTab === 'ai' && (
              <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
                {/* AI Models Left: Provider list */}
                <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-[var(--border-color)] flex flex-col shrink-0 bg-[var(--sidebar-bg)]/50 max-h-[30vh] md:max-h-none">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                      Providers
                    </span>
                    <button
                      onClick={handleNewProvider}
                      className="w-6 h-6 flex items-center justify-center rounded-md text-[var(--text-muted)] hover:text-indigo-400 hover:bg-indigo-600/10 transition-all"
                      title="Add provider"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
                    {providers.length === 0 && (
                      <div className="text-xs text-[var(--text-muted)] text-center py-8 px-2">
                        No providers configured yet.
                        <br />
                        Add one to get started.
                      </div>
                    )}
                    {providers.map((p) => (
                      <ProviderCard
                        key={p.id}
                        config={p}
                        isActive={editingId === p.id}
                        onEdit={handleEditProvider}
                        onDelete={handleDelete}
                        onSetActive={() => handleEditProvider(p)}
                      />
                    ))}
                  </div>
                </div>

          {/* Right: Form */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Provider type selector */}
            <div className="mb-5">
              <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-2">
                Provider Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PROVIDER_LIST.map((pid: AIProvider) => {
                  const pmeta = PROVIDER_META[pid];
                  const isSelected = form.provider === pid;
                  return (
                    <button
                      key={pid}
                      disabled={isBuiltIn}
                      onClick={() => handleProviderChange(pid)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-all text-left ${
                        isSelected
                          ? 'border-indigo-500/50 bg-indigo-600/10 text-indigo-400'
                          : 'border-[var(--border-color)] bg-[var(--editor-bg)] text-[var(--text-secondary)] hover:border-[var(--border-color-hover)] hover:text-[var(--text-primary)]'
                      } ${isBuiltIn && !isSelected ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <span className={isSelected ? 'text-indigo-400' : 'text-[var(--text-muted)]'}>
                        {PROVIDER_ICONS_SM[pmeta.iconName]}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{pmeta.name}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Label */}
            <div className="mb-4">
              <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={form.label}
                onChange={(e) => handleFieldChange('label', e.target.value)}
                placeholder="e.g. My OpenAI"
                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all"
              />
            </div>

            {/* API Key */}
            {meta.requiresApiKey && (
              <div className="mb-4">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-1.5">
                  API Key
                </label>
                {isBuiltIn ? (
                  <>
                    <input
                      type="text"
                      disabled
                      value="•••••••••••••••••••••••••••••••• (Built-in Free Key)"
                      className="w-full bg-[var(--input-bg)] opacity-70 border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-muted)] focus:outline-none font-mono cursor-not-allowed"
                    />
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Info size={11} className="text-[var(--text-muted)] shrink-0" />
                      <span className="text-[10px] text-[var(--text-muted)]">
                        This free provider uses a built-in API key configured at build time. The key is securely hidden.
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={form.apiKey}
                        onChange={(e) => handleFieldChange('apiKey', e.target.value)}
                        placeholder={meta.placeholder}
                        className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 pr-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Info size={11} className="text-[var(--text-muted)] shrink-0" />
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {meta.helpText} — Keys are stored locally and never sent to our servers.
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Base URL */}
            <div className="mb-4">
              <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide block mb-1.5">
                Base URL
              </label>
              <input
                type="text"
                value={form.baseUrl}
                onChange={(e) => handleFieldChange('baseUrl', e.target.value)}
                placeholder={meta.defaultBaseUrl}
                className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all font-mono"
              />
            </div>

            {/* Model selector */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
                  Model
                </label>
                <button
                  onClick={handleRefreshModels}
                  disabled={isFetchingModels}
                  className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors"
                  title="Refresh model list"
                >
                  <RefreshCw size={10} className={isFetchingModels ? 'animate-spin' : ''} />
                  {isFetchingModels ? 'Fetching...' : 'Refresh'}
                </button>
              </div>
              <div className="relative">
                <select
                  value={form.model}
                  onChange={(e) => handleFieldChange('model', e.target.value)}
                  className="w-full bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all appearance-none cursor-pointer"
                >
                  {displayModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                {isFetchingModels && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 size={14} className="animate-spin text-indigo-400" />
                  </div>
                )}
              </div>
              {/* Also allow typing a custom model */}
              <input
                type="text"
                value={form.model}
                onChange={(e) => handleFieldChange('model', e.target.value)}
                placeholder="Or type a custom model name..."
                className="w-full mt-2 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-xs text-[var(--text-secondary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all font-mono"
              />
            </div>

            {/* Default toggle */}
            <div className="mb-5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <div
                  onClick={() => handleFieldChange('isDefault', !form.isDefault)}
                  className={`relative w-9 h-5 rounded-full transition-colors ${
                    form.isDefault ? 'bg-indigo-600' : 'bg-[var(--border-color)]'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                      form.isDefault ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <span className="text-sm text-[var(--text-secondary)]">Set as default provider</span>
              </label>
            </div>

            {/* Ollama help */}
            {form.provider === 'ollama' && (
              <div className="mb-5 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
                <div className="flex items-start gap-2">
                  <Info size={13} className="text-amber-400 mt-0.5 shrink-0" />
                  <div className="text-xs text-amber-200/80 space-y-1">
                    <p className="font-medium text-amber-300">Ollama Setup</p>
                    <p>
                      Ensure Ollama is running locally. For browser access, start with:
                    </p>
                    <code className="block bg-black/30 rounded px-2 py-1 font-mono text-[11px] text-amber-200">
                      OLLAMA_ORIGINS=* ollama serve
                    </code>
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleTestConnection}
                disabled={!canTestConnection}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] disabled:opacity-50 transition-all"
              >
                {testing ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : testResult?.ok ? (
                  <CheckCircle2 size={13} className="text-emerald-400" />
                ) : testResult ? (
                  <XCircle size={13} className="text-red-400" />
                ) : (
                  <Zap size={13} />
                )}
                {testing ? 'Testing...' : 'Test Connection'}
              </button>

              <button
                onClick={handleSave}
                disabled={!canSave}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 border border-indigo-500/30"
              >
                {editingId ? 'Update Provider' : 'Add Provider'}
              </button>
            </div>

            {/* Test result message */}
            {testResult && !testing && (
              <div
                className={`mt-3 px-3 py-2 rounded-lg text-xs flex items-start gap-2 overflow-hidden max-h-24 ${
                  testResult.ok
                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
                    : 'bg-red-500/10 border border-red-500/20 text-red-300'
                }`}
              >
                <span className="shrink-0 mt-0.5">
                  {testResult.ok ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <XCircle size={13} />
                  )}
                </span>
                <span className="break-all line-clamp-3">
                  {testResult.ok
                    ? 'Connection successful! Model is responding.'
                    : `Connection failed: ${(testResult.error ?? '').length > 200 ? testResult.error!.slice(0, 200) + '…' : testResult.error}`}
                </span>
              </div>
            )}
          </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
