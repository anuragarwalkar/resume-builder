import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import type { NavSection } from '../../hooks/useMobileEditorNav';

interface MobileBottomNavProps {
  currentIndex: number;
  total: number;
  prevSection: NavSection | null;
  nextSection: NavSection | null;
  isLast: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export function MobileBottomNav({
  currentIndex,
  total,
  prevSection,
  nextSection,
  isLast,
  onPrev,
  onNext,
}: MobileBottomNavProps) {
  const progress = ((currentIndex + 1) / total) * 100;

  return (
    <div className="md:hidden sticky bottom-0 shrink-0 z-30 bg-[var(--sidebar-bg)] border-t border-[var(--border-color)]" style={{ paddingBottom: 'env(safe-area-inset-bottom, 12px)' }}>
      {/* Progress bar */}
      <div className="h-0.5 bg-[var(--border-color)]">
        <div
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between px-3 py-2 gap-2">
        {/* Prev */}
        <button
          onClick={onPrev}
          disabled={!prevSection}
          className="flex items-center gap-1.5 min-w-0 flex-1 text-left disabled:opacity-30 disabled:pointer-events-none group"
          aria-label={prevSection ? `Go to ${prevSection.label}` : undefined}
        >
          <ChevronLeft size={16} className="shrink-0 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
          <span className="text-xs text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate transition-colors">
            {prevSection?.label}
          </span>
        </button>

        {/* Step counter */}
        <div className="flex flex-col items-center shrink-0 gap-0.5">
          <span className="text-[10px] font-semibold text-indigo-400 tabular-nums">
            {currentIndex + 1} / {total}
          </span>
          {/* Dot indicators */}
          <div className="flex gap-0.5">
            {Array.from({ length: total }).map((_, i) => (
              <span
                key={i}
                className={`rounded-full transition-all duration-200 ${
                  i === currentIndex
                    ? 'w-3 h-1.5 bg-indigo-500'
                    : i < currentIndex
                    ? 'w-1.5 h-1.5 bg-indigo-800'
                    : 'w-1.5 h-1.5 bg-[var(--border-color)]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Next / Done */}
        <button
          onClick={onNext}
          disabled={isLast}
          className="flex items-center gap-1.5 min-w-0 flex-1 justify-end text-right disabled:opacity-30 disabled:pointer-events-none group"
          aria-label={nextSection ? `Go to ${nextSection.label}` : 'All sections complete'}
        >
          {isLast ? (
            <>
              <span className="text-xs text-emerald-400 font-medium">Done</span>
              <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
            </>
          ) : (
            <>
              <span className="text-xs text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] truncate transition-colors">
                {nextSection?.label}
              </span>
              {nextSection?.hasIssue && (
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              )}
              <ChevronRight size={16} className="shrink-0 text-indigo-400 group-hover:text-indigo-300 transition-colors" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
