import { Check, Copy, Braces } from 'lucide-react';
import { useVariablesEditor } from '../../hooks/useVariablesEditor';

export function VariablesEditor() {
  const { variableList, copiedKey, copyToken } = useVariablesEditor();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)]">Available variables</p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          Add a token to your summary or experience text. The preview replaces it with the live value.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {variableList.map((variable) => {
          const isCopied = copiedKey === variable.key;
          return (
            <div key={variable.key} className="rounded-xl border border-[var(--border-color)] bg-[var(--editor-bg)] p-3">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Braces size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">{variable.label}</p>
                    <span className="shrink-0 text-sm font-semibold text-indigo-400">{variable.value}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">{variable.description}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-md bg-indigo-500/10 px-2 py-1.5 font-mono text-[11px] text-indigo-300">
                      {variable.token}
                    </code>
                    <button
                      type="button"
                      title={isCopied ? 'Copied' : 'Copy variable'}
                      aria-label={`${isCopied ? 'Copied' : 'Copy'} ${variable.label} variable`}
                      onClick={() => copyToken(variable.key, variable.token)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-color)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]"
                    >
                      {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}