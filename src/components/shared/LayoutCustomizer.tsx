import { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Eye, EyeOff } from 'lucide-react';
import { useLayoutCustomizer } from '../../hooks/useLayoutCustomizer';
import { getSectionMeta } from '../../data/sectionMeta';

function SortableSectionCard({
  sectionId,
  label,
  icon,
  isHidden,
  onToggleVisibility,
  themeColor,
}: {
  sectionId: string;
  label: string;
  icon: string;
  isHidden: boolean;
  onToggleVisibility: (id: string) => void;
  themeColor: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: sectionId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--panel-bg)] group hover:border-[var(--text-muted)] transition-colors"
    >
      <button
        className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-secondary)] shrink-0"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={14} />
      </button>
      <span className="text-sm shrink-0">{icon}</span>
      <span className="text-xs font-medium text-[var(--text-primary)] flex-1 truncate">
        {label}
      </span>
      <button
        onClick={() => onToggleVisibility(sectionId)}
        className="shrink-0 p-0.5 rounded transition-colors"
        style={{ color: isHidden ? 'var(--text-muted)' : themeColor }}
        title={isHidden ? 'Show section' : 'Hide section'}
      >
        {isHidden ? <EyeOff size={13} /> : <Eye size={13} />}
      </button>
    </div>
  );
}

function DragOverlayCard({ label, icon }: { label: string; icon: string }) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg border-2 border-indigo-400 bg-[var(--panel-bg)] shadow-xl">
      <GripVertical size={14} className="text-indigo-400" />
      <span className="text-sm">{icon}</span>
      <span className="text-xs font-medium text-[var(--text-primary)]">{label}</span>
    </div>
  );
}

function ColumnDropZone({
  columnIndex,
  label,
  sectionIds,
  hiddenSections,
  customSections,
  onToggleVisibility,
  themeColor,
  widthPercent,
}: {
  columnIndex: number;
  label: string;
  sectionIds: string[];
  hiddenSections: string[];
  customSections: any[];
  onToggleVisibility: (id: string) => void;
  themeColor: string;
  widthPercent?: string;
}) {
  return (
    <div
      className="flex flex-col gap-1.5 min-h-[80px] rounded-xl border border-dashed border-[var(--border-color)] p-2.5 bg-[var(--editor-bg)]/60"
      style={{ width: widthPercent }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-1 px-0.5">
        {label}
      </div>
      <SortableContext
        items={sectionIds}
        strategy={verticalListSortingStrategy}
        id={`column-${columnIndex}`}
      >
        {sectionIds.map((sectionId) => {
          const meta = getSectionMeta(sectionId, customSections);
          return (
            <SortableSectionCard
              key={sectionId}
              sectionId={sectionId}
              label={meta.label}
              icon={meta.icon}
              isHidden={hiddenSections.includes(sectionId)}
              onToggleVisibility={onToggleVisibility}
              themeColor={themeColor}
            />
          );
        })}
        {sectionIds.length === 0 && (
          <div className="text-[10px] text-[var(--text-muted)] italic text-center py-4">
            Drop sections here
          </div>
        )}
      </SortableContext>
    </div>
  );
}

export function LayoutCustomizer() {
  const {
    resume,
    resolvedLayout,
    templateMeta,
    activeDragId,
    isResizingColumns,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleToggleVisibility,
    handleResizeStart,
    handleResizeMove,
    handleResizeEnd,
  } = useLayoutCustomizer();

  const containerRef = useRef<HTMLDivElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    })
  );

  const totalRatio = resolvedLayout.columnWidthRatios.reduce((a, b) => a + b, 0);
  const columnWidths = resolvedLayout.columnWidthRatios.map(
    (r) => `${((r / totalRatio) * 100).toFixed(1)}%`
  );

  // Global mouse handlers for column resize
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizingColumns || !containerRef.current) return;
      handleResizeMove(e, containerRef.current.offsetWidth);
    },
    [isResizingColumns, handleResizeMove]
  );

  const handleMouseUp = useCallback(() => {
    if (isResizingColumns) handleResizeEnd();
  }, [isResizingColumns, handleResizeEnd]);

  useEffect(() => {
    if (!isResizingColumns) return;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizingColumns, handleMouseMove, handleMouseUp]);

  // Get the active drag item's meta for overlay
  const activeMeta = activeDragId
    ? getSectionMeta(activeDragId, resume.customSections ?? [])
    : null;

  return (
    <div ref={containerRef} className="w-full">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-2">
          {resolvedLayout.columns.map((col, colIdx) => (
            <div
              key={colIdx}
              className="flex items-stretch"
              style={{ width: columnWidths[colIdx], flexShrink: 0 }}
            >
              <ColumnDropZone
                columnIndex={colIdx}
                label={templateMeta.columnLabels[colIdx] ?? `Column ${colIdx + 1}`}
                sectionIds={col.sectionIds}
                hiddenSections={resolvedLayout.hiddenSections}
                customSections={resume.customSections ?? []}
                onToggleVisibility={handleToggleVisibility}
                themeColor={resume.themeColor}
                widthPercent="100%"
              />
              {/* Column resize handle */}
              {colIdx < resolvedLayout.columns.length - 1 && (
                <div
                  className="w-3 shrink-0 cursor-col-resize flex items-center justify-center group"
                  onMouseDown={(e) => handleResizeStart(e, colIdx)}
                >
                  <div
                    className={`w-0.5 h-full rounded-full transition-colors ${
                      isResizingColumns ? 'bg-indigo-500' : 'bg-transparent group-hover:bg-indigo-500/50'
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {typeof document !== 'undefined' && createPortal(
          <DragOverlay>
            {activeMeta && (
              <DragOverlayCard label={activeMeta.label} icon={activeMeta.icon} />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>

      {/* Hidden sections pool */}
      {resolvedLayout.hiddenSections.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
            Hidden Sections
          </div>
          <div className="flex flex-wrap gap-1.5">
            {resolvedLayout.hiddenSections.map((sectionId) => {
              const meta = getSectionMeta(sectionId, resume.customSections ?? []);
              return (
                <button
                  key={sectionId}
                  onClick={() => handleToggleVisibility(sectionId)}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-md border border-dashed border-[var(--border-color)] text-[10px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--text-muted)] transition-colors"
                >
                  <span>{meta.icon}</span>
                  <span>{meta.label}</span>
                  <Eye size={10} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Width ratio display for multi-column templates */}
      {templateMeta.columnCount > 1 && (
        <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
          <div className="text-[10px] text-[var(--text-muted)] text-center">
            Drag the divider between columns to resize • {columnWidths.join(' / ')}
          </div>
        </div>
      )}
    </div>
  );
}
