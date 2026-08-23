import type { ResumeData } from '../../types/resume';
import { ModernTemplate } from './templates/ModernTemplate';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { MinimalTemplate } from './templates/MinimalTemplate';
import { ExecutiveTemplate } from './templates/ExecutiveTemplate';
import { CompactTemplate } from './templates/CompactTemplate';
import { ProfessionalTemplate } from './templates/ProfessionalTemplate';
import { CreativeTemplate } from './templates/CreativeTemplate';
import { AtsPureTemplate } from './templates/AtsPureTemplate';
import { useResumePreview } from '../../hooks/useResumePreview';
import { buildVariableMap } from '../../utils/resumeVariables';
import { ResumeVariablesProvider } from '../../context/ResumeVariablesContext';

interface Props {
  resume: ResumeData;
  isEditable?: boolean;
}

export function ResumePreview({ resume, isEditable = false }: Props) {
  const { scale, qrCodeUrl } = useResumePreview(resume);
  const displayResume = resume;

  return (
    <div
      id="resume-preview"
      className={`w-full bg-white text-gray-800 shadow-2xl overflow-hidden relative ${qrCodeUrl && resume.template !== 'compact' ? 'pb-24' : ''}`}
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
      <ResumeVariablesProvider variables={buildVariableMap(resume)}>
        {displayResume.template === 'classic' && <ClassicTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'minimal' && <MinimalTemplate resume={displayResume} isEditable={isEditable} />}
        {(displayResume.template === 'modern' || !displayResume.template) && <ModernTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'executive' && <ExecutiveTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'compact' && <CompactTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'professional' && <ProfessionalTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'creative' && <CreativeTemplate resume={displayResume} isEditable={isEditable} />}
        {displayResume.template === 'ats-pure' && <AtsPureTemplate resume={displayResume} isEditable={isEditable} />}
      </ResumeVariablesProvider>
      
      {qrCodeUrl && (
        <div className={`absolute bottom-6 right-8 flex items-center justify-center gap-3 pt-4 border-t border-gray-200 bg-white ${resume.template === 'compact' ? 'left-[calc(35%+2rem)]' : 'left-8'}`}>
          <img src={qrCodeUrl} alt="QR Code" className="w-10 h-10" />
          <span className="text-[10px] text-gray-500 max-w-[200px]">
            Scan this QR code or open{' '}
            <a href={`https://zapcv.web.app/s/${resume.publicLink}`} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
              zapcv.web.app/s/{resume.publicLink}
            </a>
            {' '}to view the live, up-to-date version of my portfolio.
          </span>
        </div>
      )}
    </div>
  );
}

