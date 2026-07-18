import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { setThemeColor, setFontFamily, setFontSize, setSkillsDisplayStyle, setTemplate, reorderSections, resetResume } from '../../store/resumeSlice';
import { Button } from '../shared/FormControls';
import type { ResumeTemplate } from '../../types/resume';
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

const THEME_COLORS = [
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Rose', value: '#f43f5e' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Slate', value: '#475569' },
];

const FONTS = ['Inter', 'Ubuntu', 'Georgia', 'Merriweather', 'Roboto', 'Lato', 'Playfair Display'];

const TEMPLATES: { id: ResumeTemplate; label: string; description: string }[] = [
  { id: 'modern', label: 'Modern', description: 'Colored header + sidebar' },
  { id: 'classic', label: 'Classic', description: 'Traditional single column' },
  { id: 'minimal', label: 'Minimal', description: 'Clean & typographic' },
];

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
        <div className="flex flex-col gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => dispatch(setTemplate(t.id))}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all"
              style={{
                borderColor: resume.template === t.id ? resume.themeColor : 'var(--border-color)',
                background: resume.template === t.id ? `${resume.themeColor}18` : 'transparent',
              }}
            >
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ background: resume.template === t.id ? resume.themeColor : '#4b5563' }}
              />
              <div>
                <div
                  className="text-sm font-medium"
                  style={{ color: resume.template === t.id ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                >
                  {t.label}
                </div>
                <div className="text-xs text-slate-500">{t.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Accent Color
        </label>
        <div className="grid grid-cols-4 gap-2">
          {THEME_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => dispatch(setThemeColor(c.value))}
              className="flex flex-col items-center gap-1.5 p-2 rounded-lg border transition-all"
              style={{
                borderColor: resume.themeColor === c.value ? c.value : 'var(--border-color)',
                background: resume.themeColor === c.value ? `${c.value}18` : 'transparent',
              }}
            >
              <div
                className="w-6 h-6 rounded-full shadow-lg"
                style={{ background: c.value, boxShadow: `0 0 8px ${c.value}60` }}
              />
              <span className="text-xs text-slate-400">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Family
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FONTS.map((font) => (
            <button
              key={font}
              onClick={() => dispatch(setFontFamily(font))}
              className="px-3 py-2.5 rounded-lg border text-sm transition-all"
              style={{
                fontFamily: font,
                borderColor: resume.fontFamily === font ? resume.themeColor : 'var(--border-color)',
                background: resume.fontFamily === font ? `${resume.themeColor}18` : 'transparent',
                color: resume.fontFamily === font ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {font}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Font Size
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['small', 'medium', 'large'] as const).map((size) => (
            <button
              key={size}
              onClick={() => dispatch(setFontSize(size))}
              className="px-3 py-2.5 rounded-lg border text-sm transition-all capitalize"
              style={{
                borderColor: resume.fontSize === size ? resume.themeColor : 'var(--border-color)',
                background: resume.fontSize === size ? `${resume.themeColor}18` : 'transparent',
                color: resume.fontSize === size ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-3 block">
          Skills Layout
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'dots', label: 'Dots' },
            { id: 'comma', label: 'List' },
            { id: 'pills', label: 'Pills' },
          ].map((style) => (
            <button
              key={style.id}
              onClick={() => dispatch(setSkillsDisplayStyle(style.id as any))}
              className="px-3 py-2.5 rounded-lg border text-sm transition-all"
              style={{
                borderColor: resume.skillsDisplayStyle === style.id ? resume.themeColor : 'var(--border-color)',
                background: resume.skillsDisplayStyle === style.id ? `${resume.themeColor}18` : 'transparent',
                color: resume.skillsDisplayStyle === style.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {style.label}
            </button>
          ))}
        </div>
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
