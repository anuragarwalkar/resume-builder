import { useEffect, useState } from 'react';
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
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (resume.showQrCode !== false && resume.publicLink) {
      const url = `https://zapcv.web.app/s/${resume.publicLink}`;
      import('qrcode').then(({ default: QRCode }) => {
        QRCode.toDataURL(url, {
          width: 120,
          margin: 0,
          color: { dark: '#000000', light: '#ffffff' }
        }).then(setQrCodeUrl).catch(console.error);
      }).catch(console.error);
    } else {
      setQrCodeUrl(null);
    }
  }, [resume.showQrCode, resume.publicLink]);

  return (
    <div
      id="resume-preview"
      className={`w-full bg-white text-gray-800 shadow-2xl overflow-hidden relative ${qrCodeUrl ? 'pb-24' : ''}`}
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
      
      {qrCodeUrl && (
        <div className="absolute bottom-6 left-8 right-8 flex items-center justify-center gap-3 pt-4 border-t border-gray-200 bg-white">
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

