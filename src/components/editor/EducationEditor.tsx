import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addEducation, updateEducation, deleteEducation } from '../../store/resumeSlice';
import { Input, Button, MonthPicker } from '../shared/FormControls';
import type { Education } from '../../types/resume';

function newEdu(): Education {
  return {
    id: `edu-${Date.now()}`,
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
    achievements: [],
  };
}

export function EducationEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState<string | null>(resume.education[0]?.id ?? null);

  const update = (edu: Education) => dispatch(updateEducation(edu));
  const toggle = (id: string) => setExpanded((p) => (p === id ? null : id));

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const e = newEdu();
          dispatch(addEducation(e));
          setExpanded(e.id);
        }}
      >
        Add Education
      </Button>

      {resume.education.map((edu) => (
        <div key={edu.id} className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--hover-overlay)] transition-colors"
            onClick={() => toggle(edu.id)}
          >
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                {edu.degree || 'Degree'}{edu.field ? ` in ${edu.field}` : ''}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{edu.institution || 'Institution'}</div>
            </div>
            {expanded === edu.id ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
          </button>

          {expanded === edu.id && (
            <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
              <Input label="Institution" value={edu.institution} onChange={(e) => update({ ...edu, institution: e.target.value })} placeholder="MIT" />
              <Input label="Degree" value={edu.degree} onChange={(e) => update({ ...edu, degree: e.target.value })} placeholder="Bachelor of Science" />
              <Input label="Field of Study" value={edu.field} onChange={(e) => update({ ...edu, field: e.target.value })} placeholder="Computer Science" />
              <div className="grid grid-cols-2 gap-3">
                <MonthPicker label="Start" value={edu.startDate} onChange={(val) => update({ ...edu, startDate: val })} />
                <MonthPicker label="End" value={edu.endDate} onChange={(val) => update({ ...edu, endDate: val })} />
              </div>
              <Input label="GPA (optional)" value={edu.gpa} onChange={(e) => update({ ...edu, gpa: e.target.value })} placeholder="3.8 / 4.0" />

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Achievements</label>
                  <button
                    onClick={() => update({ ...edu, achievements: [...edu.achievements, ''] })}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
                {edu.achievements.map((a, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={a}
                      onChange={(e) => {
                        const arr = [...edu.achievements];
                        arr[i] = e.target.value;
                        update({ ...edu, achievements: arr });
                      }}
                      placeholder={`Achievement ${i + 1}`}
                      className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
                    />
                    <button
                      onClick={() => update({ ...edu, achievements: edu.achievements.filter((_, j) => j !== i) })}
                      className="text-slate-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={13} />}
                onClick={() => {
                  dispatch(deleteEducation(edu.id));
                  if (expanded === edu.id) setExpanded(null);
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
