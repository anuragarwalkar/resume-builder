import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addExperience, updateExperience, deleteExperience, reorderExperience } from '../../store/resumeSlice';
import { Input, Button, MonthPicker, RichTextEditor, CommaInput } from '../shared/FormControls';
import { trackItemAction } from '../../services/analyticsService';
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



  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden"
    >
      <div className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--hover-overlay)] transition-colors">
        {/* Drag handle */}
        <button
          className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] touch-none p-2 -ml-2"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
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
        <button onClick={onToggle} className="text-[var(--text-muted)] p-2 -mr-2">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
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



          <div>
            <CommaInput
              label="Technologies (comma-separated)"
              value={exp.technologies}
              onChange={(val) => onUpdate({ ...exp, technologies: val })}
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
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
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
      dispatch(reorderExperience(arrayMove(resume.experience, oldIndex, newIndex)));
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
          dispatch(addExperience(e));
          trackItemAction('add', 'experience', resume.experience.length + 1);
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
                onUpdate={(e) => dispatch(updateExperience(e))}
                onDelete={() => {
                  dispatch(deleteExperience(exp.id));
                  trackItemAction('delete', 'experience', resume.experience.length - 1);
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
