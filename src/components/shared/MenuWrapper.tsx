import type { ReactNode } from 'react';
import { useMenuWrapper } from '../../hooks/useMenuWrapper';

interface MenuWrapperProps {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  mobileHeight?: string;
  desktopClassName?: string;
}

export function MenuWrapper({
  children,
  isOpen,
  onClose,
  mobileHeight = 'auto',
  desktopClassName = '',
}: MenuWrapperProps) {
  const { sheetRef, handleTouchStart, handleTouchMove, handleTouchEnd } = useMenuWrapper(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[90] md:hidden" onClick={onClose} />
      <div
        ref={sheetRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`fixed inset-x-0 bottom-0 z-[100] bg-[var(--editor-bg)] rounded-t-3xl p-4 shadow-2xl border-t border-[var(--border-color)] bottom-sheet-up md:absolute md:inset-auto md:top-full md:mt-3 md:rounded-xl md:p-3 md:border md:animate-none flex flex-col overscroll-y-none ${desktopClassName}`}
        style={{ height: mobileHeight }}
      >
        {/* Mobile drag indicator */}
        <div className="w-full pb-3 -mt-1 flex justify-center md:hidden touch-none cursor-grab">
          <div className="w-12 h-1.5 bg-[var(--border-color)] rounded-full" />
        </div>
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {children}
        </div>
      </div>
    </>
  );
}
