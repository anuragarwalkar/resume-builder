import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeColor, setFontFamily, setTemplate } from '../store/resumeSlice';
import type { RootState } from '../store';
import type { ResumeTemplate } from '../types/resume';

export const THEME_COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f43f5e', '#f59e0b', '#475569'];
export const FONTS = ['Inter', 'Ubuntu', 'Georgia', 'Merriweather', 'Roboto', 'Lato', 'Playfair Display'];
export const TEMPLATES: ResumeTemplate[] = ['modern', 'classic', 'minimal'];

export function useDesignToolbar() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const [activeMenu, setActiveMenu] = useState<'colors' | 'fonts' | 'templates' | null>(null);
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

  const toggleMenu = (menu: 'colors' | 'fonts' | 'templates') => {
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
