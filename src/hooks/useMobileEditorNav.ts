import { useState } from 'react';

export interface NavSection {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  hasIssue?: boolean;
}

export function useMobileEditorNav(sections: NavSection[]) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? '');

  const currentIndex = sections.findIndex((s) => s.id === active);
  const prevSection = currentIndex > 0 ? sections[currentIndex - 1] : null;
  const nextSection = currentIndex < sections.length - 1 ? sections[currentIndex + 1] : null;
  const isLast = currentIndex === sections.length - 1;

  const goNext = () => {
    if (nextSection) setActive(nextSection.id);
  };

  const goPrev = () => {
    if (prevSection) setActive(prevSection.id);
  };

  return {
    active,
    setActive,
    currentIndex,
    prevSection,
    nextSection,
    isLast,
    goNext,
    goPrev,
    total: sections.length,
  };
}
