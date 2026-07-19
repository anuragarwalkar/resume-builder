import type { ResumeData } from '../../types/resume';
import { ModernTemplate } from './templates/ModernTemplate';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { MinimalTemplate } from './templates/MinimalTemplate';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

export function ResumePreview({ resume, isEditable = false }: Props) {
  const scale = resume.fontSize === 'small' ? 0.9 : resume.fontSize === 'large' ? 1.1 : 1;

  return (
    <div
      id="resume-preview"
      className="w-full bg-white text-gray-800 shadow-2xl overflow-hidden relative"
    >
      {scale !== 1 && (
        <style>{`
          #resume-preview {
            --scale: ${scale};
          }
          #resume-preview .text-\\[10px\\] { font-size: calc(10px * var(--scale)) !important; line-height: calc(14px * var(--scale)) !important; }
          #resume-preview .text-xs { font-size: calc(0.75rem * var(--scale)) !important; line-height: calc(1rem * var(--scale)) !important; }
          #resume-preview .text-sm { font-size: calc(0.875rem * var(--scale)) !important; line-height: calc(1.25rem * var(--scale)) !important; }
          #resume-preview .text-base { font-size: calc(1rem * var(--scale)) !important; line-height: calc(1.5rem * var(--scale)) !important; }
          #resume-preview .text-lg { font-size: calc(1.125rem * var(--scale)) !important; line-height: calc(1.75rem * var(--scale)) !important; }
          #resume-preview .text-xl { font-size: calc(1.25rem * var(--scale)) !important; line-height: calc(1.75rem * var(--scale)) !important; }
          #resume-preview .text-2xl { font-size: calc(1.5rem * var(--scale)) !important; line-height: calc(2rem * var(--scale)) !important; }
          #resume-preview .text-3xl { font-size: calc(1.875rem * var(--scale)) !important; line-height: calc(2.25rem * var(--scale)) !important; }
          #resume-preview .text-4xl { font-size: calc(2.25rem * var(--scale)) !important; line-height: calc(2.5rem * var(--scale)) !important; }
        `}</style>
      )}
      {resume.template === 'classic' && <ClassicTemplate resume={resume} isEditable={isEditable} />}
      {resume.template === 'minimal' && <MinimalTemplate resume={resume} isEditable={isEditable} />}
      {(resume.template === 'modern' || !resume.template) && <ModernTemplate resume={resume} isEditable={isEditable} />}
    </div>
  );
}

