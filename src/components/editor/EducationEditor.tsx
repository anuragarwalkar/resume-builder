import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addEducation, updateEducation, deleteEducation, reorderEducation } from '../../store/resumeSlice';
import { Input, Button, MonthPicker, RichTextEditor } from '../shared/FormControls';
import { trackItemAction } from '../../services/analyticsService';
import type { Education } from '../../types/resume';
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

function newEdu(): Education {
  return {
    id: `edu-${Date.now()}`,
    institution: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    gpa: '',
    description: '',
  };
}

function SortableEduCard({
  edu,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
}: {
  edu: Education;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (e: Education) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: edu.id });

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
            {edu.degree || 'Degree'}{edu.field ? ` in ${edu.field}` : ''}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-0.5">{edu.institution || 'Institution'}</div>
        </button>
        <button onClick={onToggle} className="text-[var(--text-muted)] p-2 -mr-2">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
          <Input label="Institution" value={edu.institution} onChange={(e) => onUpdate({ ...edu, institution: e.target.value })} placeholder="MIT" />
          <Input label="Degree" value={edu.degree} onChange={(e) => onUpdate({ ...edu, degree: e.target.value })} placeholder="Bachelor of Science" />
          <Input label="Field of Study" value={edu.field} onChange={(e) => onUpdate({ ...edu, field: e.target.value })} placeholder="Computer Science" />
          <div className="grid grid-cols-2 gap-3">
            <MonthPicker label="Start" value={edu.startDate} onChange={(val) => onUpdate({ ...edu, startDate: val })} />
            <MonthPicker label="End" value={edu.endDate} onChange={(val) => onUpdate({ ...edu, endDate: val })} />
          </div>
          <Input label="GPA (optional)" value={edu.gpa} onChange={(e) => onUpdate({ ...edu, gpa: e.target.value })} placeholder="3.8 / 4.0" />

          <RichTextEditor
            label="Description"
            value={edu.description}
            onChange={(val) => onUpdate({ ...edu, description: val })}
            placeholder="Brief overview of your studies..."
          />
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

export function EducationEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState<string | null>(resume.education[0]?.id ?? null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = resume.education.findIndex((e) => e.id === active.id);
      const newIndex = resume.education.findIndex((e) => e.id === over.id);
      dispatch(reorderEducation(arrayMove(resume.education, oldIndex, newIndex)));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const e = newEdu();
          dispatch(addEducation(e));
          trackItemAction('add', 'education', resume.education.length + 1);
          setExpanded(e.id);
        }}
      >
        Add Education
      </Button>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={resume.education.map((e) => e.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {resume.education.map((edu) => (
              <SortableEduCard
                key={edu.id}
                edu={edu}
                isExpanded={expanded === edu.id}
                onToggle={() => setExpanded((prev) => (prev === edu.id ? null : edu.id))}
                onUpdate={(e) => dispatch(updateEducation(e))}
                onDelete={() => {
                  dispatch(deleteEducation(edu.id));
                  trackItemAction('delete', 'education', resume.education.length - 1);
                  if (expanded === edu.id) setExpanded(null);
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
