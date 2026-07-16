import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { Input, Textarea, Button } from '../shared/FormControls';
import type { WorkExperience } from '../../types/resume';

function newExp(): WorkExperience {
  return {
    id: `exp-${Date.now()}`,
    company: '',
    role: '',
    startDate: '',
    endDate: '',
    current: false,
    location: '',
    description: '',
    highlights: [],
    technologies: [],
  };
}

export function ExperienceEditor() {
  const { resume, dispatch } = useResume();
  const [expanded, setExpanded] = useState<string | null>(resume.experience[0]?.id ?? null);

  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  const update = (exp: WorkExperience) => dispatch({ type: 'UPDATE_EXPERIENCE', payload: exp });

  const setHighlight = (exp: WorkExperience, idx: number, val: string) => {
    const h = [...exp.highlights];
    h[idx] = val;
    update({ ...exp, highlights: h });
  };

  const addHighlight = (exp: WorkExperience) =>
    update({ ...exp, highlights: [...exp.highlights, ''] });

  const removeHighlight = (exp: WorkExperience, idx: number) =>
    update({ ...exp, highlights: exp.highlights.filter((_, i) => i !== idx) });

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const e = newExp();
          dispatch({ type: 'ADD_EXPERIENCE', payload: e });
          setExpanded(e.id);
        }}
      >
        Add Experience
      </Button>

      {resume.experience.map((exp) => (
        <div key={exp.id} className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--hover-overlay)] transition-colors"
            onClick={() => toggle(exp.id)}
          >
            <GripVertical size={14} className="text-[var(--text-muted)] shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                {exp.role || 'New Role'}{exp.company ? ` @ ${exp.company}` : ''}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                {exp.startDate || '?'} — {exp.current ? 'Present' : exp.endDate || '?'}
              </div>
            </div>
            {expanded === exp.id ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
          </button>

          {expanded === exp.id && (
            <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)]">
              <div className="pt-3 grid grid-cols-1 gap-3">
                <Input label="Company" value={exp.company} onChange={(e) => update({ ...exp, company: e.target.value })} placeholder="Company Name" />
                <Input label="Role / Title" value={exp.role} onChange={(e) => update({ ...exp, role: e.target.value })} placeholder="Software Engineer" />
                <Input label="Location" value={exp.location} onChange={(e) => update({ ...exp, location: e.target.value })} placeholder="San Francisco, CA" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="Start Date" type="month" value={exp.startDate} onChange={(e) => update({ ...exp, startDate: e.target.value })} />
                <Input
                  label="End Date"
                  type="month"
                  value={exp.endDate}
                  disabled={exp.current}
                  onChange={(e) => update({ ...exp, endDate: e.target.value })}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={exp.current}
                  onChange={(e) => update({ ...exp, current: e.target.checked, endDate: '' })}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                Currently working here
              </label>

              <Textarea
                label="Role Description"
                value={exp.description}
                onChange={(e) => update({ ...exp, description: e.target.value })}
                rows={3}
                placeholder="Brief overview of your role and responsibilities..."
              />

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Key Achievements</label>
                  <button onClick={() => addHighlight(exp)} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                    <Plus size={12} /> Add
                  </button>
                </div>
                {exp.highlights.map((h, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={h}
                      onChange={(e) => setHighlight(exp, idx, e.target.value)}
                      placeholder={`Achievement ${idx + 1}`}
                      className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
                    />
                    <button onClick={() => removeHighlight(exp, idx)} className="text-slate-600 hover:text-red-400 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <Input
                  label="Technologies (comma-separated)"
                  value={exp.technologies.join(', ')}
                  onChange={(e) =>
                    update({
                      ...exp,
                      technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                    })
                  }
                  placeholder="React, TypeScript, Node.js"
                />
              </div>

              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={13} />}
                onClick={() => {
                  dispatch({ type: 'DELETE_EXPERIENCE', payload: exp.id });
                  if (expanded === exp.id) setExpanded(null);
                }}
              >
                Remove
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
