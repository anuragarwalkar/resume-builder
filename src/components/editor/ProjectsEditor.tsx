import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Star, GripVertical } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { addProject, updateProject, deleteProject, reorderProjects } from '../../store/resumeSlice';
import { Input, Button, RichTextEditor, CommaInput } from '../shared/FormControls';
import { trackItemAction } from '../../services/analyticsService';
import type { Project } from '../../types/resume';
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

function newProject(): Project {
  return {
    id: `proj-${Date.now()}`,
    name: '',
    description: '',
    technologies: [],
    liveUrl: '',
    githubUrl: '',
    featured: false,
  };
}

function SortableProjectCard({
  proj,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
}: {
  proj: Project;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (p: Project) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: proj.id });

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
        {/* Featured star */}
        {proj.featured && <Star size={13} className="text-yellow-400 shrink-0 fill-yellow-400" />}
        {/* Toggle */}
        <button className="flex-1 min-w-0 text-left" onClick={onToggle}>
          <div className="text-sm font-medium text-[var(--text-primary)] truncate">{proj.name || 'New Project'}</div>
          {proj.technologies.length > 0 && (
            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{proj.technologies.slice(0, 3).join(', ')}</div>
          )}
        </button>
        <button onClick={onToggle} className="text-[var(--text-muted)] p-2 -mr-2">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)] pt-3">
          <Input label="Project Name" value={proj.name} onChange={(e) => onUpdate({ ...proj, name: e.target.value })} placeholder="My Awesome Project" />
          <RichTextEditor
            label="Description"
            value={proj.description}
            onChange={(val) => onUpdate({ ...proj, description: val })}
            placeholder="What does this project do?"
          />
          <CommaInput
            label="Technologies (comma-separated)"
            value={proj.technologies}
            onChange={(val) => onUpdate({ ...proj, technologies: val })}
            placeholder="React, Node.js, PostgreSQL"
          />
          <Input label="Live URL" type="url" value={proj.liveUrl} onChange={(e) => onUpdate({ ...proj, liveUrl: e.target.value })} placeholder="https://project.com" />
          <Input label="GitHub URL" type="url" value={proj.githubUrl} onChange={(e) => onUpdate({ ...proj, githubUrl: e.target.value })} placeholder="https://github.com/..." />

          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={proj.featured}
              onChange={(e) => onUpdate({ ...proj, featured: e.target.checked })}
              className="w-4 h-4 rounded accent-indigo-500"
            />
            <Star size={13} className="text-yellow-400" /> Featured project
          </label>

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

export function ProjectsEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = resume.projects.findIndex((p) => p.id === active.id);
      const newIndex = resume.projects.findIndex((p) => p.id === over.id);
      dispatch(reorderProjects(arrayMove(resume.projects, oldIndex, newIndex)));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const p = newProject();
          dispatch(addProject(p));
          trackItemAction('add', 'project', resume.projects.length + 1);
          setExpanded(p.id);
        }}
      >
        Add Project
      </Button>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={resume.projects.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {resume.projects.map((proj) => (
              <SortableProjectCard
                key={proj.id}
                proj={proj}
                isExpanded={expanded === proj.id}
                onToggle={() => setExpanded((prev) => (prev === proj.id ? null : proj.id))}
                onUpdate={(p) => dispatch(updateProject(p))}
                onDelete={() => {
                  dispatch(deleteProject(proj.id));
                  trackItemAction('delete', 'project', resume.projects.length - 1);
                  if (expanded === proj.id) setExpanded(null);
                }}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
