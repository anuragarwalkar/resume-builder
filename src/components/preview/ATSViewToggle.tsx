import { useATSViewToggle } from '../../hooks/useATSViewToggle';

export function ATSViewToggle() {
  const { viewMode, selectAnalysisView, selectATSView } = useATSViewToggle();
  const isAnalysis = viewMode === 'analysis';
  const isATS = viewMode === 'ats';

  return (
    <div className="flex items-center w-full bg-[var(--editor-bg)] p-1 rounded-lg border border-[var(--border-color)] my-3 select-none">
      <button
        type="button"
        onClick={selectAnalysisView}
        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold text-center transition-all duration-200 ${
          isAnalysis
            ? 'bg-indigo-600 text-white shadow-sm font-bold'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
        }`}
      >
        ATS Analysis & Score
      </button>
      <button
        type="button"
        onClick={selectATSView}
        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-semibold text-center transition-all duration-200 ${
          isATS
            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20 font-bold'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
        }`}
      >
        What ATS Sees
      </button>
    </div>
  );
}
