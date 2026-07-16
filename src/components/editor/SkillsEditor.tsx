import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { Button } from '../shared/FormControls';
import type { Skill } from '../../types/resume';

const CATEGORIES = ['Languages', 'Frontend', 'Backend', 'Databases', 'Cloud', 'DevOps', 'Architecture', 'Tools', 'Other'];

function newSkill(): Skill {
  return { id: `sk-${Date.now()}`, name: '', level: 3, category: 'Languages' };
}

const levelLabels = ['', 'Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'];

export function SkillsEditor() {
  const { resume, dispatch } = useResume();
  const [newCat, setNewCat] = useState('Languages');

  const grouped = CATEGORIES.reduce<Record<string, Skill[]>>((acc, cat) => {
    acc[cat] = resume.skills.filter((s) => s.category === cat);
    return acc;
  }, {});

  const update = (skill: Skill) => dispatch({ type: 'UPDATE_SKILL', payload: skill });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <select
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          className="flex-1 bg-[#0f0f14] border border-[#2d2d3d] rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
        >
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button
          variant="outline"
          size="sm"
          icon={<Plus size={14} />}
          onClick={() => dispatch({ type: 'ADD_SKILL', payload: { ...newSkill(), category: newCat } })}
        >
          Add
        </Button>
      </div>

      {CATEGORIES.filter((cat) => grouped[cat].length > 0).map((cat) => (
        <div key={cat}>
          <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-2">{cat}</div>
          <div className="flex flex-col gap-2">
            {grouped[cat].map((skill) => (
              <div key={skill.id} className="bg-[#0f0f14] border border-[#2d2d3d] rounded-lg p-3 flex flex-col gap-2">
                <div className="flex gap-2">
                  <input
                    value={skill.name}
                    onChange={(e) => update({ ...skill, name: e.target.value })}
                    placeholder="Skill name"
                    className="flex-1 bg-transparent border-b border-[#2d2d3d] pb-1 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button onClick={() => dispatch({ type: 'DELETE_SKILL', payload: skill.id })} className="text-slate-600 hover:text-red-400 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 w-20">{levelLabels[skill.level]}</span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={skill.level}
                    onChange={(e) => update({ ...skill, level: Number(e.target.value) })}
                    className="flex-1 accent-indigo-500 h-1.5"
                  />
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-colors ${i < skill.level ? 'bg-indigo-500' : 'bg-[#2d2d3d]'}`}
                      />
                    ))}
                  </div>
                </div>
                <select
                  value={skill.category}
                  onChange={(e) => update({ ...skill, category: e.target.value })}
                  className="bg-[#0f0f14] border border-[#2d2d3d] rounded px-2 py-1 text-xs text-slate-400 focus:outline-none focus:border-indigo-500"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
