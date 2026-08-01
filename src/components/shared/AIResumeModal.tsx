import { Sparkles, X, Loader2, CheckCircle2, AlertCircle, Bot, Copy, Check, Download, ChevronLeft, ExternalLink } from 'lucide-react';
import { useAIResumeModal } from '../../hooks/useAIResumeModal';

export function AIResumeModal() {
  const {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
    jsonPasteText,
    setJsonPasteText,
    promptCopied,
    importError,
    activeProvider,
    fallbackMode,
    setFallbackMode,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  } = useAIResumeModal();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full h-full md:h-auto md:max-w-2xl md:mx-4 bg-[var(--panel-bg)] md:border border-[var(--border-color)] rounded-none md:rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-none md:max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 flex items-center justify-center">
              <Sparkles size={18} className="text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Generate Resume with AI
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Describe your experience and let AI build your resume
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 flex flex-col overflow-y-auto">
          {!activeProvider ? (
            fallbackMode === 'options' ? (
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">Choose How to Generate</h3>
                  <p className="text-xs text-[var(--text-muted)]">You don't have an AI provider configured yet. Select an option below.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Option 1: Configure Settings */}
                  <div 
                    className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-indigo-500/50 transition-colors cursor-pointer group"
                    onClick={handleOpenSettings}
                  >
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-3 group-hover:bg-indigo-500/20 transition-colors">
                      <Bot size={20} className="text-indigo-400" />
                    </div>
                    <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Configure AI Model</h4>
                    <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
                      Add your own API key (OpenAI, Anthropic, Gemini, etc.) and generate directly inside this app.
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleOpenSettings(); }}
                      className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all"
                    >
                      Open AI Settings
                    </button>
                  </div>

                  {/* Option 2: Copy & Paste */}
                  <div 
                    className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-emerald-500/50 transition-colors cursor-pointer group"
                    onClick={() => setFallbackMode('copy_paste')}
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3 group-hover:bg-emerald-500/20 transition-colors">
                      <Copy size={20} className="text-emerald-400" />
                    </div>
                    <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Use Any AI (Copy & Paste)</h4>
                    <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
                      Copy a prompt to use with ChatGPT, Claude, etc., then paste the resulting JSON back here.
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setFallbackMode('copy_paste'); }}
                      className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all"
                    >
                      Use Copy & Paste
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <button 
                    onClick={() => setFallbackMode('options')}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">Use Any AI (Copy & Paste)</h3>
                </div>

                <div className="border border-[var(--border-color)] rounded-xl p-5">
                  <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">1</span>
                    Describe your experience
                  </h4>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. I am a software engineer with 5 years of experience..."
                    className="w-full h-24 mb-3 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none"
                  />
                  <button
                    onClick={handleCopyPrompt}
                    disabled={!prompt.trim()}
                    className={`w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all mb-3 ${
                      promptCopied 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                        : 'bg-[var(--hover-overlay)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-indigo-500/30'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {promptCopied ? <Check size={14} /> : <Copy size={14} />}
                    {promptCopied ? 'Prompt Copied!' : 'Copy Prompt to Clipboard'}
                  </button>

                  <div className="flex items-center gap-2 justify-center">
                    <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">Open:</span>
                    <a
                      href="https://chatgpt.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors"
                    >
                      ChatGPT <ExternalLink size={10} />
                    </a>
                    <span className="text-[var(--border-color)]">•</span>
                    <a
                      href="https://claude.ai/new"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors"
                    >
                      Claude <ExternalLink size={10} />
                    </a>
                    <span className="text-[var(--border-color)]">•</span>
                    <a
                      href="https://gemini.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors"
                    >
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
                    placeholder='Paste the JSON here (e.g. { "personal": { ... } })...'
                    className="w-full h-32 mb-3 font-mono text-xs bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all resize-none"
                  />
                  {importError && (
                    <div className="mb-3 px-3 py-2 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{importError}</span>
                    </div>
                  )}
                  <button
                    onClick={handleImportJson}
                    disabled={!jsonPasteText.trim()}
                    className="w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20"
                  >
                    <Download size={14} />
                    Import Resume
                  </button>
                </div>
              </div>
            )
          ) : (
            <>
              <div className="mb-2 flex justify-between items-end">
                <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
                  Your Profile Details
                </label>
                <div className="text-[10px] bg-[var(--hover-overlay)] px-2 py-1 rounded text-[var(--text-secondary)]">
                  Using: <span className="font-semibold text-indigo-400">{activeProvider.label}</span>
                </div>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. I am a software engineer with 5 years of experience at Google and Microsoft. I specialize in React, TypeScript, and Node.js. I have a BS in Computer Science from MIT..."
                className="w-full h-64 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none"
                disabled={status === 'generating'}
              />
              
              {/* Error Message */}
              {error && (
                <div className="mt-4 px-4 py-3 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action */}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
                  disabled={status === 'generating'}
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || status === 'generating' || status === 'success'}
                  className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 border border-indigo-500/30 w-36 justify-center"
                >
                  {status === 'generating' ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : status === 'success' ? (
                    <>
                      <CheckCircle2 size={16} className="text-emerald-300" />
                      <span>Done!</span>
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
