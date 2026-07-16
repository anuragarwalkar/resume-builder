import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { Input, Button, MonthPicker, RichTextEditor } from '../shared/FormControls';
import type { WorkExperience } from '../../types/resume';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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

function SortableExpCard({
  exp,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
}: {
  exp: WorkExperience;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (e: WorkExperience) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: exp.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const setHighlight = (idx: number, val: string) => {
    const h = [...exp.highlights];
    h[idx] = val;
    onUpdate({ ...exp, highlights: h });
  };

  const addHighlight = () => onUpdate({ ...exp, highlights: [...exp.highlights, ''] });
  const removeHighlight = (idx: number) =>
    onUpdate({ ...exp, highlights: exp.highlights.filter((_, i) => i !== idx) });

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden"
    >
      <div className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--hover-overlay)] transition-colors">
        {/* Drag handle */}
        <button
          className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
        {/* Toggle */}
        <button className="flex-1 min-w-0 text-left" onClick={onToggle}>
          <div className="text-sm font-medium text-[var(--text-primary)] truncate">
            {exp.role || 'New Role'}{exp.company ? ` @ ${exp.company}` : ''}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">
            {exp.startDate || '?'} — {exp.current ? 'Present' : exp.endDate || '?'}
          </div>
        </button>
        <button onClick={onToggle} className="text-[var(--text-muted)]">
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)]">
          <div className="pt-3 grid grid-cols-1 gap-3">
            <Input label="Company" value={exp.company} onChange={(e) => onUpdate({ ...exp, company: e.target.value })} placeholder="Company Name" />
            <Input label="Role / Title" value={exp.role} onChange={(e) => onUpdate({ ...exp, role: e.target.value })} placeholder="Software Engineer" />
            <Input label="Location" value={exp.location} onChange={(e) => onUpdate({ ...exp, location: e.target.value })} placeholder="San Francisco, CA" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MonthPicker label="Start Date" value={exp.startDate} onChange={(val) => onUpdate({ ...exp, startDate: val })} />
            <MonthPicker
              label="End Date"
              value={exp.endDate}
              disabled={exp.current}
              onChange={(val) => onUpdate({ ...exp, endDate: val })}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={exp.current}
              onChange={(e) => onUpdate({ ...exp, current: e.target.checked, endDate: '' })}
              className="w-4 h-4 rounded accent-indigo-500"
            />
            Currently working here
          </label>

          <RichTextEditor
            label="Role Description"
            value={exp.description}
            onChange={(val) => onUpdate({ ...exp, description: val })}
            placeholder="Brief overview of your role and responsibilities..."
          />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">Key Achievements</label>
              <button onClick={addHighlight} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                <Plus size={12} /> Add
              </button>
            </div>
            {exp.highlights.map((h, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  value={h}
                  onChange={(e) => setHighlight(idx, e.target.value)}
                  placeholder={`Achievement ${idx + 1}`}
                  className="flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 transition-all"
                />
                <button onClick={() => removeHighlight(idx)} className="text-slate-600 hover:text-red-400 transition-colors">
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
                onUpdate({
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
            onClick={onDelete}
          >
            Remove
          </Button>
        </div>
      )}
    </div>
  );
}

export function ExperienceEditor() {
  const { resume, dispatch } = useResume();
  const [expanded, setExpanded] = useState<string | null>(resume.experience[0]?.id ?? null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = resume.experience.findIndex((e) => e.id === active.id);
      const newIndex = resume.experience.findIndex((e) => e.id === over.id);
      dispatch({ type: 'REORDER_EXPERIENCE', payload: arrayMove(resume.experience, oldIndex, newIndex) });
    }
  };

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

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={resume.experience.map((e) => e.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {resume.experience.map((exp) => (
              <SortableExpCard
                key={exp.id}
                exp={exp}
                isExpanded={expanded === exp.id}
                onToggle={() => setExpanded((prev) => (prev === exp.id ? null : exp.id))}
                onUpdate={(e) => dispatch({ type: 'UPDATE_EXPERIENCE', payload: e })}
                onDelete={() => {
                  dispatch({ type: 'DELETE_EXPERIENCE', payload: exp.id });
                  if (expanded === exp.id) setExpanded(null);
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
