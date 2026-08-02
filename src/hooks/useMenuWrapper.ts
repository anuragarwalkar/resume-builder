import { useRef, useEffect } from 'react';
import type { TouchEvent } from 'react';

function isScrolledDown(target: EventTarget | null, root: HTMLElement | null): boolean {
  if (!target) return false;
  if (!(target instanceof HTMLElement)) return false;
  if (target === root) return false;
  if (target.scrollTop > 0) return true;
  return isScrolledDown(target.parentElement, root);
}

function resetSheetStyle(sheet: HTMLDivElement | null) {
  if (!sheet) return;
  sheet.style.transform = '';
  sheet.style.transition = '';
}

function applyDragStyle(sheet: HTMLDivElement | null, offset: number) {
  if (!sheet) return;
  sheet.style.transform = `translate3d(0, ${offset}px, 0)`;
}

function applyTransitionStyle(sheet: HTMLDivElement | null, transition: string, transform: string) {
  if (!sheet) return;
  sheet.style.transition = transition;
  sheet.style.transform = transform;
}

export function useMenuWrapper(isOpen: boolean, onClose: () => void) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const canDragRef = useRef<boolean>(false);
  const startYRef = useRef<number>(0);
  const startXRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const currentOffsetRef = useRef<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    resetSheetStyle(sheetRef.current);
    currentOffsetRef.current = 0;
  }, [isOpen]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!isOpen) return;
    if (window.innerWidth >= 768) return;
    if (!e.touches[0]) return;
    if (!sheetRef.current) return;
    if (isScrolledDown(e.target, sheetRef.current)) {
      canDragRef.current = false;
      return;
    }

    canDragRef.current = true;
    startYRef.current = e.touches[0].clientY;
    startXRef.current = e.touches[0].clientX;
    startTimeRef.current = Date.now();
    currentOffsetRef.current = 0;
    sheetRef.current.style.transition = 'none';
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!canDragRef.current) return;
    if (window.innerWidth >= 768) return;
    if (!e.touches[0]) return;
    if (!sheetRef.current) return;

    const deltaY = e.touches[0].clientY - startYRef.current;
    const deltaX = e.touches[0].clientX - startXRef.current;

    if (currentOffsetRef.current === 0 && Math.abs(deltaX) > Math.abs(deltaY)) {
      canDragRef.current = false;
      return;
    }

    if (deltaY < 0) {
      currentOffsetRef.current = 0;
      applyDragStyle(sheetRef.current, 0);
      return;
    }

    currentOffsetRef.current = deltaY;
    applyDragStyle(sheetRef.current, deltaY);
  };

  const handleTouchEnd = () => {
    if (!canDragRef.current) return;
    if (!sheetRef.current) return;
    if (currentOffsetRef.current <= 0) return;

    const duration = Date.now() - startTimeRef.current;
    const velocity = currentOffsetRef.current / (duration || 1);
    const shouldClose = currentOffsetRef.current > 80 || (currentOffsetRef.current > 40 && velocity > 0.4);

    if (!shouldClose) {
      applyTransitionStyle(sheetRef.current, 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)', 'translate3d(0, 0px, 0)');
      currentOffsetRef.current = 0;
      canDragRef.current = false;
      return;
    }

    applyTransitionStyle(sheetRef.current, 'transform 0.2s ease-in', 'translate3d(0, 100%, 0)');
    canDragRef.current = false;

    setTimeout(() => {
      onClose();
      resetSheetStyle(sheetRef.current);
    }, 200);
  };

  return {
    sheetRef,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
}
