import { useATSTextView } from '../../hooks/useATSTextView';

export function ATSTextView() {
  const { atsText } = useATSTextView();

  return (
    <div className="flex flex-col gap-3 my-2">
      <div className="text-xs text-[var(--text-secondary)] bg-[var(--editor-bg)] p-3 rounded-lg border border-[var(--border-color)] leading-relaxed">
        This is the plain-text representation extracted by ATS parsers. Formatting, tables, icons, and graphics are stripped out to evaluate keyword density and structure.
      </div>
      <div className="w-full max-h-[520px] overflow-y-auto bg-[var(--editor-bg)] text-[var(--text-primary)] p-4 rounded-xl font-mono text-xs leading-relaxed whitespace-pre-wrap select-text selection:bg-emerald-500/20 border border-[var(--border-color)] shadow-inner">
        {atsText}
      </div>
    </div>
  );
}
