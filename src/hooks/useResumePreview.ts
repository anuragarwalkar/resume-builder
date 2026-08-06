import logger from '../utils/logger';
import { useEffect, useState } from 'react';
import type { ResumeData } from '../types/resume';

export function useResumePreview(resume: ResumeData) {
  const scale = resume.fontSize === 'small' ? 0.9 : resume.fontSize === 'large' ? 1.1 : 1;
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (resume.showQrCode === false || !resume.publicLink) {
      setQrCodeUrl(null);
      return;
    }
    const url = `https://zapcv.web.app/s/${resume.publicLink}`;
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(url, {
          width: 120,
          margin: 0,
          color: { dark: '#000000', light: '#ffffff' },
        })
      )
      .then(setQrCodeUrl)
      .catch(logger.error);
  }, [resume.showQrCode, resume.publicLink]);

  return {
    scale,
    qrCodeUrl,
  };
}
