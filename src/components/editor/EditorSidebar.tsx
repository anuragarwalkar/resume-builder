import { useRef, type TouchEvent } from 'react';
import {
  User,
  Briefcase,
  GraduationCap,
  Code2,
  FolderGit2,
  Award,
  Palette,
  ChevronRight,
  Upload,
  Download,
  LayoutGrid,
  Braces,
} from 'lucide-react';
import type { ResumeData } from '../../types/resume';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../../store';
import { loadResumeData } from '../../store/resumeSlice';
import { PersonalEditor } from './PersonalEditor';
import { ExperienceEditor } from './ExperienceEditor';
import { EducationEditor } from './EducationEditor';
import { SkillsEditor } from './SkillsEditor';
import { ProjectsEditor } from './ProjectsEditor';
import { CertificationsEditor } from './CertificationsEditor';
import { CustomSectionsEditor } from './CustomSectionsEditor';
import { DesignEditor } from './DesignEditor';
import { useATSAnalyzer } from '../../hooks/useATSAnalyzer';
import { useMobileEditorNav } from '../../hooks/useMobileEditorNav';
import { MobileBottomNav } from './MobileBottomNav';
import { VariablesEditor } from './VariablesEditor';

// Update EditorSection type locally if needed or rely on string typing.
// To avoid TS errors for sectionComponents, we use string keys.

interface SectionMeta {
  id: string; // Changed from EditorSection to string
  label: string;
  icon: React.ReactNode;
  count?: (r: ResumeData) => number | undefined;
}

const sections: SectionMeta[] = [
  { id: 'personal', label: 'Personal Info', icon: <User size={15} /> },
  {
    id: 'experience',
    label: 'Experience',
    icon: <Briefcase size={15} />,
    count: (r) => r.experience.length,
  },
  {
    id: 'education',
    label: 'Education',
    icon: <GraduationCap size={15} />,
    count: (r) => r.education.length,
  },
  {
    id: 'skills',
    label: 'Skills',
    icon: <Code2 size={15} />,
    count: (r) => r.skills.length,
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: <FolderGit2 size={15} />,
    count: (r) => r.projects.length,
  },
  {
    id: 'certifications',
    label: 'Certifications',
    icon: <Award size={15} />,
    count: (r) => r.certifications.length,
  },
  {
    id: 'customSections',
    label: 'Custom Sections',
    icon: <LayoutGrid size={15} />,
    count: (r) => r.customSections?.length,
  },
  { id: 'variables', label: 'Variables', icon: <Braces size={15} /> },
  { id: 'design', label: 'Design', icon: <Palette size={15} /> },
];

const sectionComponents: Record<string, React.ReactNode> = {
  personal: <PersonalEditor />,
  summary: null,
  experience: <ExperienceEditor />,
  education: <EducationEditor />,
  skills: <SkillsEditor />,
  projects: <ProjectsEditor />,
  certifications: <CertificationsEditor />,
  customSections: <CustomSectionsEditor />,
  variables: <VariablesEditor />,
  design: <DesignEditor />,
};

export function EditorSidebar({ panelWidth }: { panelWidth: number }) {
  const resume = useSelector((state: RootState) => state.resume.data);
  const dispatch = useDispatch();
  const { sectionIssueMap } = useATSAnalyzer();

  const navSections = sections.map((s) => ({
    id: s.id,
    label: s.label,
    icon: s.icon,
    count: s.count ? (s.count(resume) ?? 0) : undefined,
    hasIssue: !!sectionIssueMap[s.id],
  }));

  const { active, setActive, currentIndex, prevSection, nextSection, isLast, goNext, goPrev, total } =
    useMobileEditorNav(navSections);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        dispatch(loadResumeData(data));
      } catch {
        alert('Invalid resume JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;

    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) goNext();
    else if (distance < -50) goPrev();

    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <aside className="flex flex-col md:flex-row h-full w-full md:w-auto bg-[var(--sidebar-bg)] border-r border-[var(--border-color)]">
      {/* Nav rail */}
      <nav data-tour-step="sidebar-nav" className="w-full md:w-14 flex flex-row md:flex-col items-center justify-center md:justify-start py-2 md:py-4 px-2 md:px-0 gap-1 md:border-r border-b md:border-b-0 border-[var(--border-color)] shrink-0 overflow-x-auto hide-scrollbar">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            title={s.label}
            className={`relative shrink-0 w-10 h-10 flex items-center justify-center rounded-lg transition-all ${
              active === s.id
                ? 'bg-indigo-600/20 text-indigo-400'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)]'
            }`}
          >
            {s.icon}
            {s.count && (s.count(resume) ?? 0) > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-indigo-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {s.count(resume)}
              </span>
            )}
            {sectionIssueMap[s.id] && (
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse border-2 border-[var(--sidebar-bg)]" />
            )}
          </button>
        ))}

        <div className="hidden md:block md:flex-auto" />

        {/* Import */}
        <label title="Import JSON" className="hidden md:flex w-10 h-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all cursor-pointer">
          <Upload size={15} />
          <input type="file" accept=".json" className="hidden" onChange={importJson} />
        </label>
        {/* Export */}
        <button title="Export JSON" onClick={exportJson} className="hidden md:flex w-10 h-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all">
          <Download size={15} />
        </button>
      </nav>

      {/* Panel */}
      <div 
        data-tour-step="editor-panel"
        style={{ '--panel-width': `${panelWidth}px` } as React.CSSProperties} 
        className="flex flex-col min-h-0 min-w-0 shrink-0 flex-1 md:flex-none md:w-[var(--panel-width)]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center gap-2 px-4 py-3.5 border-b border-[var(--border-color)] shrink-0">
          <span className="text-[var(--text-secondary)]">
            {sections.find((s) => s.id === active)?.icon}
          </span>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {sections.find((s) => s.id === active)?.label}
          </h2>
          <ChevronRight size={12} className="text-[var(--text-muted)] ml-auto" />
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-4">
          {sectionComponents[active]}
        </div>

        <MobileBottomNav
          currentIndex={currentIndex}
          total={total}
          prevSection={prevSection}
          nextSection={nextSection}
          isLast={isLast}
          onPrev={goPrev}
          onNext={goNext}
        />
      </div>
    </aside>
  );
}

