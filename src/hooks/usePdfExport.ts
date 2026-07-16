import { useRef, useCallback } from 'react';

interface PdfOptions {
  filename?: string;
  title?: string;
}

export function usePdfExport() {
  const isExporting = useRef(false);

  const exportPdf = useCallback(async (elementId: string, options: PdfOptions = {}) => {
    if (isExporting.current) return;
    isExporting.current = true;

    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element #${elementId} not found`);
      isExporting.current = false;
      return;
    }

    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const filename = options.filename ?? 'resume.pdf';

      const opt = {
        margin: [0, 0, 0, 0] as [number, number, number, number],
        filename,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait' as const,
        },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      isExporting.current = false;
    }
  }, []);

  return { exportPdf };
}
