import { useEffect, useRef } from 'react';
import {
  Sparkles,
  Zap,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bot,
  Copy,
  Check,
  Download,
  ChevronLeft,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { useAIResumeModal, REFINE_SECTIONS } from '../../hooks/useAIResumeModal';
import type { AIGenerateMode } from '../../types/ai';

interface AIModalHeaderProps {
  mode: AIGenerateMode;
  onSwitchMode: (mode: AIGenerateMode) => void;
  onClose: () => void;
}

function AIModalHeader({ mode, onSwitchMode, onClose }: AIModalHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] shrink-0 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
          mode === 'refine' ? 'bg-teal-500/20 text-teal-400' : 'bg-indigo-600/20 text-indigo-400'
        }`}>
          {mode === 'refine' ? <Zap size={18} /> : <Sparkles size={18} />}
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
            {mode === 'refine' ? 'Refine Resume with AI' : 'Generate Resume with AI'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] truncate">
            {mode === 'refine'
              ? 'Tailor your existing resume for a job description or custom requirement'
              : 'Describe your experience from scratch and let AI build your resume'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {/* Mode switcher tabs */}
        <div className="flex bg-[var(--input-bg)] p-1 rounded-lg border border-[var(--border-color)] text-xs font-semibold">
          <button
            onClick={() => onSwitchMode('generate')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md transition-all ${
              mode === 'generate'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles size={12} />
            <span>Generate</span>
          </button>
          <button
            onClick={() => onSwitchMode('refine')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md transition-all ${
              mode === 'refine'
                ? 'bg-teal-600 text-white shadow'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Zap size={12} />
            <span>Refine</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

interface AIStreamingViewProps {
  status: 'idle' | 'generating' | 'success' | 'error';
  streamingText: string;
  mode: AIGenerateMode;
  label: string;
}

function AIStreamingView({ status, streamingText, mode, label }: AIStreamingViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [streamingText]);

  const isSuccess = status === 'success';
  const accentColor = mode === 'refine' ? 'teal' : 'indigo';

  return (
    <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Terminal size={14} className={`text-${accentColor}-400`} />
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
            Live AI Generation Feed
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#1a1a24] border border-[var(--border-color)]">
          <span className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-[var(--text-primary)]">
            {isSuccess ? 'Resume Successfully Updated!' : `AI Drafting with ${label}...`}
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 bg-[#09090e] border border-[var(--border-color)] rounded-xl p-4 font-mono text-xs text-emerald-400/90 shadow-2xl overflow-y-auto max-h-[340px] leading-relaxed selection:bg-emerald-500/20"
      >
        {!streamingText ? (
          <div className="flex items-center justify-center h-full text-[var(--text-muted)] gap-2 italic">
            <Loader2 size={16} className="animate-spin text-[var(--text-secondary)]" />
            <span>Establishing secure connection to AI model and analyzing schema...</span>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap word-break tracking-wide font-mono text-[11px] lg:text-xs">
            {streamingText}
            {!isSuccess && <span className="inline-block w-2 h-3 ml-0.5 bg-emerald-400 animate-pulse" />}
          </pre>
        )}
      </div>

      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center gap-2 text-emerald-300 font-medium text-sm animate-in slide-in-from-bottom-2 duration-300">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>Resume structure parsed & applied! Returning to editor...</span>
        </div>
      )}
    </div>
  );
}

interface AIRefineInputsProps {
  prompt: string;
  setPrompt: (v: string) => void;
  jobDescription: string;
  setJobDescription: (v: string) => void;
  selectedSections: string[];
  onToggleSection: (id: string) => void;
  disabled: boolean;
  providerLabel: string;
}

function AIRefineInputs({
  prompt,
  setPrompt,
  jobDescription,
  setJobDescription,
  selectedSections,
  onToggleSection,
  disabled,
  providerLabel,
}: AIRefineInputsProps) {
  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          1. Select Sections to Enhance
        </label>
        <div className="text-[10px] bg-[var(--hover-overlay)] px-2 py-0.5 rounded text-[var(--text-secondary)]">
          Model: <span className="font-semibold text-teal-400">{providerLabel}</span>
        </div>
      </div>

      {/* Section Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {REFINE_SECTIONS.map((section) => {
          const isSelected = selectedSections.includes(section.id);
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onToggleSection(section.id)}
              disabled={disabled}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 shadow-sm'
                  : 'bg-[var(--input-bg)] text-[var(--text-muted)] border-[var(--border-color)] hover:border-teal-500/30 hover:text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {isSelected ? `✓ ${section.label}` : `+ ${section.label}`}
            </button>
          );
        })}
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5">
          2. Refinement Instructions & Goals
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Tailor my work experience and skills for a Senior Full-Stack role at Google. Quantify bullet points with strong action verbs and emphasize React, TypeScript, and performance scalability..."
          className="w-full h-28 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/40 transition-all resize-none"
          disabled={disabled}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5">
          3. Target Job Description (Optional)
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the target Job Description (JD) here so AI can intelligently align keywords, technical terminology, and relevant past achievements..."
          className="w-full h-24 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/40 transition-all resize-none"
          disabled={disabled}
        />
      </div>
    </div>
  );
}

interface AIGenerateInputsProps {
  prompt: string;
  setPrompt: (v: string) => void;
  disabled: boolean;
  providerLabel: string;
}

function AIGenerateInputs({ prompt, setPrompt, disabled, providerLabel }: AIGenerateInputsProps) {
  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      <div className="flex justify-between items-end">
        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          Your Background & Profile Details
        </label>
        <div className="text-[10px] bg-[var(--hover-overlay)] px-2 py-0.5 rounded text-[var(--text-secondary)]">
          Model: <span className="font-semibold text-indigo-400">{providerLabel}</span>
        </div>
      </div>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. I am a software engineer with 5 years of experience at Google and Microsoft. I specialize in React, TypeScript, and Node.js. I led the development of a real-time analytics dashboard that scaled to 1M users. I have a BS in Computer Science from MIT..."
        className="w-full h-64 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none leading-relaxed"
        disabled={disabled}
      />
    </div>
  );
}

interface AIFallbackViewProps {
  fallbackMode: 'options' | 'copy_paste';
  setFallbackMode: (m: 'options' | 'copy_paste') => void;
  prompt: string;
  setPrompt: (v: string) => void;
  jsonPasteText: string;
  setJsonPasteText: (v: string) => void;
  promptCopied: boolean;
  importError: string | null;
  onOpenSettings: () => void;
  onCopyPrompt: () => void;
  onImportJson: () => void;
  mode: AIGenerateMode;
}

function AIFallbackView({
  fallbackMode,
  setFallbackMode,
  prompt,
  setPrompt,
  jsonPasteText,
  setJsonPasteText,
  promptCopied,
  importError,
  onOpenSettings,
  onCopyPrompt,
  onImportJson,
  mode,
}: AIFallbackViewProps) {
  if (fallbackMode === 'options') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">Choose AI Generation Method</h3>
          <p className="text-xs text-[var(--text-muted)]">You don't have an AI API key configured yet. Select an option below.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-indigo-500/50 transition-colors cursor-pointer group"
            onClick={onOpenSettings}
          >
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-3 group-hover:bg-indigo-500/20 transition-colors">
              <Bot size={20} className="text-indigo-400" />
            </div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Configure AI Model Key</h4>
            <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
              Add your own API key (OpenAI, Anthropic, Gemini, Ollama) and enjoy real-time streaming inside the editor.
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); onOpenSettings(); }}
              className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md"
            >
              Open AI Settings
            </button>
          </div>

          <div
            className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-emerald-500/50 transition-colors cursor-pointer group"
            onClick={() => setFallbackMode('copy_paste')}
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3 group-hover:bg-emerald-500/20 transition-colors">
              <Copy size={20} className="text-emerald-400" />
            </div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Use Any AI (Copy & Paste)</h4>
            <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
              Generate a formatted prompt (with schema) for ChatGPT, Claude, or Gemini, then paste the JSON back here.
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); setFallbackMode('copy_paste'); }}
              className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-md"
            >
              Use Copy & Paste
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={() => setFallbackMode('options')}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Use External AI (Copy & Paste)</h3>
      </div>

      <div className="border border-[var(--border-color)] rounded-xl p-5">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">1</span>
          {mode === 'refine' ? 'Enter refinement instructions' : 'Describe your experience'}
        </h4>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={mode === 'refine' ? "e.g. Tailor my work experience to this React position..." : "e.g. I am a software engineer with 5 years of experience..."}
          className="w-full h-24 mb-3 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none"
        />
        <button
          onClick={onCopyPrompt}
          disabled={!prompt.trim()}
          className={`w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all mb-3 ${
            promptCopied
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-[var(--hover-overlay)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-indigo-500/30'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {promptCopied ? <Check size={14} /> : <Copy size={14} />}
          {promptCopied ? 'Prompt & Schema Copied!' : 'Copy Prompt & Schema to Clipboard'}
        </button>

        <div className="flex items-center gap-2 justify-center">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">Open:</span>
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            ChatGPT <ExternalLink size={10} />
          </a>
          <span className="text-[var(--border-color)]">•</span>
          <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            Claude <ExternalLink size={10} />
          </a>
          <span className="text-[var(--border-color)]">•</span>
          <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            Gemini <ExternalLink size={10} />
          </a>
        </div>
      </div>

      <div className="border border-[var(--border-color)] rounded-xl p-5">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">2</span>
          Paste JSON Result
        </h4>
        <textarea
          value={jsonPasteText}
          onChange={(e) => setJsonPasteText(e.target.value)}
          placeholder='Paste the resulting JSON here (e.g. { "personal": { ... } })...'
          className="w-full h-32 mb-3 font-mono text-xs bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all resize-none"
        />
        {importError && (
          <div className="mb-3 px-3 py-2 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{importError}</span>
          </div>
        )}
        <button
          onClick={onImportJson}
          disabled={!jsonPasteText.trim()}
          className="w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20"
        >
          <Download size={14} />
          Import Resume
        </button>
      </div>
    </div>
  );
}

export function AIResumeModal() {
  const {
    isOpen,
    status,
    error,
    mode,
    prompt,
    setPrompt,
    jobDescription,
    setJobDescription,
    selectedSections,
    toggleSection,
    streamingText,
    jsonPasteText,
    setJsonPasteText,
    promptCopied,
    importError,
    activeProvider,
    fallbackMode,
    setFallbackMode,
    handleSwitchMode,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  } = useAIResumeModal();

  if (!isOpen) return null;

  const isExecuting = status === 'generating' || status === 'success';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity" onClick={handleClose} />

      <div className="relative w-full h-full md:h-auto md:max-w-3xl md:mx-4 bg-[var(--panel-bg)] md:border border-[var(--border-color)] rounded-none md:rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-none md:max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        <AIModalHeader mode={mode} onSwitchMode={handleSwitchMode} onClose={handleClose} />

        <div className="flex-1 p-6 flex flex-col overflow-y-auto">
          {!activeProvider ? (
            <AIFallbackView
              fallbackMode={fallbackMode}
              setFallbackMode={setFallbackMode}
              prompt={prompt}
              setPrompt={setPrompt}
              jsonPasteText={jsonPasteText}
              setJsonPasteText={setJsonPasteText}
              promptCopied={promptCopied}
              importError={importError}
              onOpenSettings={handleOpenSettings}
              onCopyPrompt={handleCopyPrompt}
              onImportJson={handleImportJson}
              mode={mode}
            />
          ) : isExecuting ? (
            <AIStreamingView
              status={status}
              streamingText={streamingText}
              mode={mode}
              label={activeProvider.label}
            />
          ) : (
            <>
              {mode === 'refine' ? (
                <AIRefineInputs
                  prompt={prompt}
                  setPrompt={setPrompt}
                  jobDescription={jobDescription}
                  setJobDescription={setJobDescription}
                  selectedSections={selectedSections}
                  onToggleSection={toggleSection}
                  disabled={false}
                  providerLabel={activeProvider.label}
                />
              ) : (
                <AIGenerateInputs
                  prompt={prompt}
                  setPrompt={setPrompt}
                  disabled={false}
                  providerLabel={activeProvider.label}
                />
              )}

              {error && (
                <div className="mt-4 px-4 py-3 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-3 pt-2 border-t border-[var(--border-color)]">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
                  disabled={false}
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 transition-all shadow-lg justify-center w-40 ${
                    mode === 'refine'
                      ? 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 shadow-teal-500/20 border border-teal-400/30'
                      : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20 border border-indigo-500/30'
                  }`}
                >
                  {mode === 'refine' ? (
                    <>
                      <Zap size={16} className="text-amber-300" />
                      <span>Refine Resume</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
