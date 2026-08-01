import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, GripVertical, ChevronLeft } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import {
  addCustomSection,
  updateCustomSection,
  deleteCustomSection,
  addCustomItem,
  updateCustomItem,
  deleteCustomItem,
  reorderCustomItems,
} from '../../store/resumeSlice';
import { Input, Button, MonthPicker, RichTextEditor, CommaInput } from '../shared/FormControls';
import type { CustomSection, CustomSectionItem } from '../../types/resume';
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

function newItem(itemType: 'detailed' | 'pills' = 'detailed'): CustomSectionItem {
  return {
    id: `item-${Date.now()}`,
    itemType,
    title: '',
    subtitle: '',
    startDate: '',
    endDate: '',
    description: '',
    pills: [],
  };
}

function newSection(): CustomSection {
  return {
    id: `custom-${Date.now()}`,
    name: 'New Section',
    items: [],
  };
}

function SortableItemCard({
  item,
  sectionId,
  isExpanded,
  onToggle,
}: {
  item: CustomSectionItem;
  sectionId: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const dispatch = useDispatch();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const onUpdate = (updated: CustomSectionItem) => {
    dispatch(updateCustomItem({ sectionId, item: updated }));
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden"
    >
      <div className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[var(--hover-overlay)] transition-colors">
        <button
          className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] touch-none p-2 -ml-2"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
        <button className="flex-1 min-w-0 text-left" onClick={onToggle}>
          <div className="text-sm font-medium text-[var(--text-primary)] truncate">
            {item.itemType === 'pills' 
              ? (item.pills && item.pills.length > 0 ? item.pills.join(', ') : 'New Pills Item') 
              : (item.title || 'New Item')}
          </div>
          {item.itemType !== 'pills' && (
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              {item.subtitle || ''}
            </div>
          )}
        </button>
        <button onClick={onToggle} className="text-[var(--text-muted)] p-2 -mr-2">
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[var(--border-color)]">
          {item.itemType === 'pills' ? (
            <div className="pt-3">
              <CommaInput
                label="Tags / Pills (comma-separated)"
                value={item.pills || []}
                onChange={(val) => onUpdate({ ...item, pills: val })}
                placeholder="e.g. JavaScript, React, Node.js"
              />
            </div>
          ) : (
            <>
              <div className="pt-3 grid grid-cols-1 gap-3">
                <Input
                  label="Title"
                  value={item.title}
                  onChange={(e) => onUpdate({ ...item, title: e.target.value })}
                  placeholder="e.g. Photography, English"
                />
                <Input
                  label="Subtitle (Optional)"
                  value={item.subtitle}
                  onChange={(e) => onUpdate({ ...item, subtitle: e.target.value })}
                  placeholder="e.g. Professional, Fluent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <MonthPicker
                  label="Start Date (Optional)"
                  value={item.startDate}
                  onChange={(val) => onUpdate({ ...item, startDate: val })}
                />
                <MonthPicker
                  label="End Date (Optional)"
                  value={item.endDate}
                  onChange={(val) => onUpdate({ ...item, endDate: val })}
                />
              </div>

              <RichTextEditor
                label="Description"
                value={item.description}
                onChange={(val) => onUpdate({ ...item, description: val })}
                placeholder="Details about this item..."
              />
            </>
          )}

          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 size={13} />}
            onClick={() => dispatch(deleteCustomItem({ sectionId, itemId: item.id }))}
          >
            Remove Item
          </Button>
        </div>
      )}
    </div>
  );
}

function SectionDetailEditor({ section, onBack }: { section: CustomSection; onBack: () => void }) {
  const dispatch = useDispatch();
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = section.items.findIndex((e) => e.id === active.id);
      const newIndex = section.items.findIndex((e) => e.id === over.id);
      dispatch(reorderCustomItems({
        sectionId: section.id,
        items: arrayMove(section.items, oldIndex, newIndex)
      }));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <button onClick={onBack} className="p-1 hover:bg-[var(--hover-overlay)] rounded-md text-[var(--text-secondary)]">
          <ChevronLeft size={18} />
        </button>
        <span className="text-sm font-semibold">Edit Section</span>
      </div>

      <div className="flex flex-col gap-3">
        <Input
          label="Section Name"
          value={section.name}
          onChange={(e) => dispatch(updateCustomSection({ ...section, name: e.target.value }))}
          placeholder="e.g. Hobbies, Publications"
        />
      </div>

      <div className="border-t border-[var(--border-color)] my-1" />

      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[var(--text-secondary)]">Items</span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => {
              const i = newItem('detailed');
              dispatch(addCustomItem({ sectionId: section.id, item: i }));
              setExpandedItemId(i.id);
            }}
          >
            Detailed Item
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Plus size={14} />}
            onClick={() => {
              const i = newItem('pills');
              dispatch(addCustomItem({ sectionId: section.id, item: i }));
              setExpandedItemId(i.id);
            }}
          >
            Pills
          </Button>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={section.items.map((e) => e.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-3">
            {section.items.map((item) => (
              <SortableItemCard
                key={item.id}
                item={item}
                sectionId={section.id}
                isExpanded={expandedItemId === item.id}
                onToggle={() => setExpandedItemId((prev) => (prev === item.id ? null : item.id))}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="pt-4">
        <Button
          variant="danger"
          size="sm"
          icon={<Trash2 size={13} />}
          onClick={() => {
            dispatch(deleteCustomSection(section.id));
            onBack();
          }}
        >
          Delete Entire Section
        </Button>
      </div>
    </div>
  );
}

export function CustomSectionsEditor() {
  const customSections = useSelector((state: RootState) => state.resume.data.customSections) || [];
  const dispatch = useDispatch();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  const activeSection = customSections.find((s) => s.id === activeSectionId);

  if (activeSectionId && activeSection) {
    return <SectionDetailEditor section={activeSection} onBack={() => setActiveSectionId(null)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        icon={<Plus size={14} />}
        onClick={() => {
          const s = newSection();
          dispatch(addCustomSection(s));
          setActiveSectionId(s.id);
        }}
      >
        Add Custom Section
      </Button>

      {customSections.length === 0 && (
        <div className="text-sm text-[var(--text-muted)] text-center py-8">
          No custom sections added yet.<br />
          Add sections like "Hobbies", "Languages", or "Publications".
        </div>
      )}

      <div className="flex flex-col gap-3">
        {customSections.map((section) => (
          <div
            key={section.id}
            className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden hover:bg-[var(--hover-overlay)] transition-colors cursor-pointer"
            onClick={() => setActiveSectionId(section.id)}
          >
            <div className="w-full flex items-center justify-between px-4 py-3">
              <div className="text-sm font-medium text-[var(--text-primary)]">
                {section.name || 'Unnamed Section'}
              </div>
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                {section.items.length} {section.items.length === 1 ? 'item' : 'items'}
                <ChevronDown size={14} className="-rotate-90" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
