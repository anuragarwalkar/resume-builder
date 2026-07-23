import { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { DragEndEvent, DragStartEvent, DragOverEvent } from '@dnd-kit/core';
import { setLayoutConfig, toggleSectionVisibility } from '../store/resumeSlice';
import { getTemplateLayoutMeta } from '../data/templateRegistry';
import { useResolvedLayout } from './useResolvedLayout';
import type { RootState } from '../store';
import type { LayoutConfig } from '../types/resume';

export function useLayoutCustomizer() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const resolvedLayout = useResolvedLayout(resume);
  const templateMeta = getTemplateLayoutMeta(resume.template);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  // Column width resize state
  const [isResizingColumns, setIsResizingColumns] = useState(false);
  const resizeStartX = useRef(0);
  const resizeStartRatios = useRef<number[]>([]);

  const buildLayoutConfig = useCallback(
    (columns: { sectionIds: string[] }[], hiddenSections: string[], widthRatios?: number[]): LayoutConfig => ({
      columns: columns.map(c => ({ sectionIds: [...c.sectionIds] })),
      hiddenSections: [...hiddenSections],
      columnWidthRatios: widthRatios ?? resolvedLayout.columnWidthRatios,
    }),
    [resolvedLayout.columnWidthRatios]
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  }, []);

  const handleDragOver = useCallback((_event: DragOverEvent) => {
    // Visual feedback handled by dnd-kit's overlay
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragId(null);
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      // Determine source column
      let sourceColIdx = -1;
      const columns = resolvedLayout.columns.map(c => ({ sectionIds: [...c.sectionIds] }));

      for (let i = 0; i < columns.length; i++) {
        if (columns[i].sectionIds.includes(activeId)) {
          sourceColIdx = i;
          break;
        }
      }

      // Determine target: is it a column container or a section within a column?
      let targetColIdx = -1;
      let targetIndex = -1;

      // Check if overId is a column container id (e.g. "column-0", "column-1")
      if (overId.startsWith('column-')) {
        targetColIdx = parseInt(overId.replace('column-', ''), 10);
        targetIndex = columns[targetColIdx]?.sectionIds.length ?? 0;
      } else {
        // It's a section id — find which column it's in
        for (let i = 0; i < columns.length; i++) {
          const idx = columns[i].sectionIds.indexOf(overId);
          if (idx >= 0) {
            targetColIdx = i;
            targetIndex = idx;
            break;
          }
        }
      }

      if (sourceColIdx < 0 || targetColIdx < 0) return;
      if (sourceColIdx === targetColIdx && columns[sourceColIdx].sectionIds.indexOf(activeId) === targetIndex) return;

      // Remove from source
      columns[sourceColIdx].sectionIds = columns[sourceColIdx].sectionIds.filter(id => id !== activeId);

      // Insert at target
      columns[targetColIdx].sectionIds.splice(targetIndex, 0, activeId);

      dispatch(setLayoutConfig(buildLayoutConfig(columns, resolvedLayout.hiddenSections)));
    },
    [dispatch, resolvedLayout, buildLayoutConfig]
  );

  const handleToggleVisibility = useCallback(
    (sectionId: string) => {
      dispatch(toggleSectionVisibility(sectionId));
    },
    [dispatch]
  );

  const handleColumnWidthChange = useCallback(
    (ratios: number[]) => {
      dispatch(
        setLayoutConfig(
          buildLayoutConfig(resolvedLayout.columns, resolvedLayout.hiddenSections, ratios)
        )
      );
    },
    [dispatch, resolvedLayout, buildLayoutConfig]
  );

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, _dividerIndex: number) => {
      e.preventDefault();
      setIsResizingColumns(true);
      resizeStartX.current = e.clientX;
      resizeStartRatios.current = [...resolvedLayout.columnWidthRatios];
    },
    [resolvedLayout.columnWidthRatios]
  );

  const handleResizeMove = useCallback(
    (e: MouseEvent, containerWidth: number) => {
      if (!isResizingColumns) return;

      const delta = e.clientX - resizeStartX.current;
      const totalRatio = resizeStartRatios.current.reduce((a, b) => a + b, 0);
      const ratioDelta = (delta / containerWidth) * totalRatio;

      const newRatios = [...resizeStartRatios.current];
      const minRatio = 0.2;
      newRatios[0] = Math.max(minRatio, newRatios[0] + ratioDelta);
      newRatios[1] = Math.max(minRatio, newRatios[1] - ratioDelta);

      handleColumnWidthChange(newRatios);
    },
    [isResizingColumns, handleColumnWidthChange]
  );

  const handleResizeEnd = useCallback(() => {
    setIsResizingColumns(false);
  }, []);

  return {
    resume,
    resolvedLayout,
    templateMeta,
    activeDragId,
    isResizingColumns,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleToggleVisibility,
    handleColumnWidthChange,
    handleResizeStart,
    handleResizeMove,
    handleResizeEnd,
  };
}
