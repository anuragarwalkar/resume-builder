import { Plus, Trash2, X } from 'lucide-react';
import { Button } from '../shared/FormControls';
import { useSkillsEditor, levelLabels } from './useSkillsEditor';

export function SkillsEditor() {
  const {
    newCat,
    isCustomCategory,
    customCategoryName,
    setCustomCategoryName,
    allCategories,
    grouped,
    update,
    handleAdd,
    handleDelete,
    handleCategoryChange,
    cancelCustomCategory,
  } = useSkillsEditor();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {isCustomCategory ? (
          <div className="flex-1 flex gap-2 relative">
             <input
              value={customCategoryName}
              onChange={(e) => setCustomCategoryName(e.target.value)}
              placeholder="Custom category name..."
              className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
              }}
            />
            <button
              onClick={cancelCustomCategory}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <select
            value={newCat}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
          >
            {allCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__custom__">+ Custom Category...</option>
          </select>
        )}

        <Button
          variant="outline"
          size="sm"
          icon={<Plus size={14} />}
          onClick={handleAdd}
          disabled={isCustomCategory && !customCategoryName.trim()}
        >
          Add
        </Button>
      </div>

      {allCategories
        .filter((cat) => grouped[cat] && grouped[cat].length > 0)
        .map((cat) => (
          <div key={cat}>
            <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2">
              {cat}
            </div>
            <div className="flex flex-col gap-2">
              {grouped[cat].map((skill) => (
                <div
                  key={skill.id}
                  className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-lg p-3 flex flex-col gap-2"
                >
                  <div className="flex gap-2">
                    <input
                      value={skill.name}
                      onChange={(e) => update({ ...skill, name: e.target.value })}
                      placeholder="Skill name"
                      className="flex-1 bg-transparent border-b border-[var(--border-color)] pb-1 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      onClick={() => handleDelete(skill.id)}
                      className="text-slate-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 w-20">
                      {levelLabels[skill.level]}
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={skill.level}
                      onChange={(e) =>
                        update({ ...skill, level: Number(e.target.value) })
                      }
                      className="flex-1 accent-indigo-500 h-1.5"
                    />
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            i < skill.level
                              ? 'bg-indigo-500'
                              : 'bg-[var(--border-color)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <select
                    value={skill.category}
                    onChange={(e) => update({ ...skill, category: e.target.value })}
                    className="bg-[var(--input-bg)] border border-[var(--border-color)] rounded px-2 py-1 text-xs text-[var(--text-secondary)] focus:outline-none focus:border-indigo-500"
                  >
                    {allCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
