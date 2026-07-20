import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { reorderSections, resetResume } from '../../store/resumeSlice';
import { Button } from '../shared/FormControls';
import { GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  TemplateSelector,
  AccentColorSelector,
  FontFamilySelector,
  FontSizeSelector,
  SkillsLayoutSelector
} from '../shared/DesignSelectors';

function SortableItem({ id, label }: { id: string; label: string }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        borderColor: 'var(--border-color)',
        background: 'var(--panel-bg)',
        color: 'var(--text-primary)'
      }}
      {...attributes}
      {...listeners}
      className="px-3 py-2.5 rounded-lg border text-sm cursor-grab active:cursor-grabbing flex items-center justify-between transition-colors hover:border-[var(--text-secondary)] z-10 relative"
    >
      <span className="capitalize font-medium">{label}</span>
      <GripVertical size={14} className="text-slate-400" />
    </div>
  );
}

export function DesignEditor() {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = resume.sectionOrder.indexOf(active.id as any);
      const newIndex = resume.sectionOrder.indexOf(over.id as any);
      
      const newOrder = arrayMove(resume.sectionOrder, oldIndex, newIndex);
      dispatch(reorderSections(newOrder));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Template
        </label>
        <TemplateSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Accent Color
        </label>
        <AccentColorSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Family
        </label>
        <FontFamilySelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Size
        </label>
        <FontSizeSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Skills Layout
        </label>
        <SkillsLayoutSelector />
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Section Order
        </label>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={resume.sectionOrder} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {resume.sectionOrder.map(id => (
                <SortableItem key={id} id={id} label={id} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className="pt-2 border-t border-[var(--border-color)]">
        <Button
          variant="danger"
          size="sm"
          className="w-full justify-center"
          onClick={() => dispatch(resetResume())}
        >
          Reset to Default
        </Button>
      </div>
    </div>
  );
}
