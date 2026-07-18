import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addProject, updateProject, deleteProject } from '../../store/resumeSlice';
import { Input, Button, RichTextEditor, CommaInput } from '../shared/FormControls';
import type { Project } from '../../types/resume';

function newProject(): Project {
  return {
    id: `proj-${Date.now()}`,
    name: '',
    description: '',
    technologies: [],
    liveUrl: '',
    githubUrl: '',
    highlights: [],
    featured: false,
  };
}

export function ProjectsEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState<string | null>(null);

  const update = (p: Project) => dispatch(updateProject(p));
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const p = newProject();
          dispatch(addProject(p));
          setExpanded(p.id);
        }}
      >
        Add Project
      </Button>

      {resume.projects.map((proj) => (
        <div key={proj.id} className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden">
          <button
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[var(--hover-overlay)] transition-colors"
            onClick={() => toggle(proj.id)}
          >
            {proj.featured && <Star size={13} className="text-yellow-400 shrink-0 fill-yellow-400" />}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[var(--text-primary)] truncate">{proj.name || 'New Project'}</div>
              {proj.technologies.length > 0 && (
                <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{proj.technologies.slice(0, 3).join(', ')}</div>
              )}
            </div>
            {expanded === proj.id ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
          </button>

          {expanded === proj.id && (
            <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
              <Input label="Project Name" value={proj.name} onChange={(e) => update({ ...proj, name: e.target.value })} placeholder="My Awesome Project" />
              <RichTextEditor
                label="Description"
                value={proj.description}
                onChange={(val) => update({ ...proj, description: val })}
                placeholder="What does this project do?"
              />
              <CommaInput
                label="Technologies (comma-separated)"
                value={proj.technologies}
                onChange={(val) => update({ ...proj, technologies: val })}
                placeholder="React, Node.js, PostgreSQL"
              />
              <Input label="Live URL" type="url" value={proj.liveUrl} onChange={(e) => update({ ...proj, liveUrl: e.target.value })} placeholder="https://project.com" />
              <Input label="GitHub URL" type="url" value={proj.githubUrl} onChange={(e) => update({ ...proj, githubUrl: e.target.value })} placeholder="https://github.com/..." />

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Highlights</label>
                  <button
                    onClick={() => update({ ...proj, highlights: [...proj.highlights, ''] })}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
                {proj.highlights.map((h, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={h}
                      onChange={(e) => {
                        const arr = [...proj.highlights];
                        arr[i] = e.target.value;
                        update({ ...proj, highlights: arr });
                      }}
                      placeholder="Project highlight..."
                      className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
                    />
                    <button
                      onClick={() => update({ ...proj, highlights: proj.highlights.filter((_, j) => j !== i) })}
                      className="text-slate-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={proj.featured}
                  onChange={(e) => update({ ...proj, featured: e.target.checked })}
                  className="w-4 h-4 rounded accent-indigo-500"
                />
                <Star size={13} className="text-yellow-400" /> Featured project
              </label>

              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 size={13} />}
                onClick={() => {
                  dispatch(deleteProject(proj.id));
                  if (expanded === proj.id) setExpanded(null);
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
