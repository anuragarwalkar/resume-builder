import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeColor, setFontFamily, setTemplate } from '../store/resumeSlice';
import type { RootState } from '../store';
import type { ResumeTemplate } from '../types/resume';

export type ToolbarMenu = 'colors' | 'fonts' | 'templates' | 'size' | 'layout' | 'section-layout' | 'ats' | null;

export function useDesignToolbar() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const [activeMenu, setActiveMenu] = useState<ToolbarMenu>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }

    if (activeMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeMenu]);

  const toggleMenu = (menu: ToolbarMenu) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleSetTemplate = (template: ResumeTemplate) => {
    dispatch(setTemplate(template));
  };

  const handleSetThemeColor = (color: string) => {
    dispatch(setThemeColor(color));
  };

  const handleSetFontFamily = (font: string) => {
    dispatch(setFontFamily(font));
  };

  return {
    resume,
    activeMenu,
    containerRef,
    toggleMenu,
    handleSetTemplate,
    handleSetThemeColor,
    handleSetFontFamily,
  };
}
