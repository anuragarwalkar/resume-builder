import type { ResumeData } from '../../types/resume';
import { ModernTemplate } from './templates/ModernTemplate';
import { ClassicTemplate } from './templates/ClassicTemplate';
import { MinimalTemplate } from './templates/MinimalTemplate';

interface Props {
  resume: ResumeData;
}

export function ResumePreview({ resume }: Props) {
  return (
    <div
      id="resume-preview"
      className="w-full bg-white text-gray-800 shadow-2xl overflow-hidden"
    >
      {resume.template === 'classic' && <ClassicTemplate resume={resume} />}
      {resume.template === 'minimal' && <MinimalTemplate resume={resume} />}
      {(resume.template === 'modern' || !resume.template) && <ModernTemplate resume={resume} />}
    </div>
  );
}

