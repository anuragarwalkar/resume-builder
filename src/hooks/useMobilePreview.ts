import { useState, useEffect } from 'react';

export function useMobilePreview() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      setIsMobile(mobile);
      if (!mobile) {
        setIsPreviewOpen(false); // Auto-close on desktop
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return { isPreviewOpen, setIsPreviewOpen, isMobile };
}
