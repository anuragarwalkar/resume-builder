import { AlertTriangle, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { useDeleteResumeModal } from '../../hooks/useDeleteResumeModal';

export function DeleteResumeModal() {
  const { isOpen, resumeTitle, isDeleting, error, handleConfirm, handleClose } = useDeleteResumeModal();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
        onClick={handleClose} 
      />

      <div className="relative w-full max-w-md bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-[var(--text-primary)] z-10">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center shrink-0">
            {isDeleting ? (
              <Loader2 size={24} className="animate-spin text-red-500" />
            ) : (
              <AlertTriangle size={24} className="text-red-500" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              {isDeleting ? "Deleting Resume..." : "Delete Resume?"}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
              {isDeleting
                ? `Please wait while we permanently remove "${resumeTitle}" and unpublish any sharing links.`
                : `Are you sure you want to delete "${resumeTitle}"? This will permanently remove the resume and deactivate any active public links. This action cannot be undone.`}
            </p>
          </div>
        </div>

        {isDeleting && (
          <div className="mt-6 p-4 rounded-xl bg-[var(--app-bg)] border border-[var(--border-color)] flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span className="flex items-center gap-2 text-indigo-400">
                <Loader2 size={14} className="animate-spin" />
                Deleting resume, please wait...
              </span>
              <span className="text-[var(--text-muted)] animate-pulse">In progress</span>
            </div>
            <div className="w-full bg-[var(--border-color)] rounded-full h-2 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 via-indigo-500 to-red-500 w-[200%] animate-pulse rounded-full" />
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 text-sm text-red-400">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
            <div className="flex-1">
              <p className="font-semibold">Deletion Failed</p>
              <p className="text-xs text-red-300/80 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border border-[var(--border-color)] text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border-color)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-all shadow-lg shadow-red-600/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <>
                <Loader2 size={16} className="animate-spin shrink-0" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} className="shrink-0" />
                <span>Delete Resume</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
