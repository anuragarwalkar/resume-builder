import { Sparkles, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAIResumeModal } from '../../hooks/useAIResumeModal';

export function AIResumeModal() {
  const {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
    activeProvider,
    handleClose,
    handleGenerate,
  } = useAIResumeModal();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl mx-4 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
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
        <div className="flex-1 p-6 flex flex-col">
          {!activeProvider ? (
            <div className="text-center py-8">
              <AlertCircle size={32} className="mx-auto mb-3 text-amber-500/80" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">No AI Provider Configured</h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">You need to set up an AI provider first.</p>
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all"
              >
                Go to AI Settings
              </button>
            </div>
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
