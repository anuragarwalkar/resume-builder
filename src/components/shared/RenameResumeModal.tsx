import { AlertCircle, Loader2, PencilLine } from 'lucide-react';
import { useRenameResumeModal } from '../../hooks/useRenameResumeModal';

export function RenameResumeModal() {
  const {
    isOpen,
    isRenaming,
    currentTitle,
    newTitle,
    error,
    handleClose,
    handleChangeTitle,
    handleConfirm,
  } = useRenameResumeModal();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-md bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-[var(--text-primary)] z-10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            {isRenaming ? (
              <Loader2 size={24} className="animate-spin text-blue-400" />
            ) : (
              <PencilLine size={24} className="text-blue-400" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              {isRenaming ? 'Renaming Resume...' : 'Rename Resume'}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
              {isRenaming
                ? 'Please wait while we update your resume title.'
                : `Update the name for "${currentTitle}".`}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="rename-resume-input" className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">
            Resume name
          </label>
          <input
            id="rename-resume-input"
            type="text"
            value={newTitle}
            onChange={(e) => handleChangeTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              void handleConfirm();
            }}
            autoFocus
            disabled={isRenaming}
            maxLength={80}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--app-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60 disabled:cursor-not-allowed"
            placeholder="Enter resume name"
          />
        </div>

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-sm text-red-400">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
            <div className="flex-1">
              <p className="font-semibold">Rename Failed</p>
              <p className="text-xs text-red-300/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
          <button
            type="button"
            onClick={handleClose}
            disabled={isRenaming}
            className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border-color)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              void handleConfirm();
            }}
            disabled={isRenaming}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isRenaming ? (
              <>
                <Loader2 size={16} className="animate-spin shrink-0" />
                <span>Renaming...</span>
              </>
            ) : (
              <>
                <PencilLine size={16} className="shrink-0" />
                <span>Save Name</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
