import { AlertCircle, X } from 'lucide-react';
import { useSaveErrorBanner } from '../../hooks/useSaveErrorBanner';

export function SaveErrorBanner() {
  const { saveStatus, saveError, handleDismiss } = useSaveErrorBanner();

  if (saveStatus !== 'error') return null;
  if (!saveError) return null;

  return (
    <div className="bg-red-500/15 border-b border-red-500/30 px-4 py-2 text-sm text-red-300 flex items-center justify-between gap-3 shrink-0 z-40 animate-in fade-in slide-in-from-top duration-200">
      <div className="flex items-center gap-2">
        <AlertCircle size={16} className="text-red-400 shrink-0" />
        <span className="font-medium">{saveError}</span>
      </div>
      <button
        onClick={handleDismiss}
        className="p-1 rounded hover:bg-red-500/20 text-red-400 hover:text-red-200 transition-colors"
        title="Dismiss error"
        aria-label="Dismiss error"
      >
        <X size={14} />
      </button>
    </div>
  );
}
