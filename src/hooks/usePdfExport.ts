import React, { useCallback } from 'react';
import type { ResumeData } from '../types/resume';

interface PdfOptions {
  filename?: string;
}

export function usePdfExport() {
  const exportPdf = useCallback(async (resume: ResumeData, options: PdfOptions = {}) => {
    try {
      // Dynamically import @react-pdf/renderer and all templates
      const [
        { pdf }, 
        { ClassicPdfTemplate }, 
        { ModernPdfTemplate }, 
        { MinimalPdfTemplate }
      ] = await Promise.all([
        import('@react-pdf/renderer'),
        import('../components/preview/templates/ClassicPdfTemplate'),
        import('../components/preview/templates/ModernPdfTemplate'),
        import('../components/preview/templates/MinimalPdfTemplate')
      ]);

      let TemplateComponent;
      switch (resume.template) {
        case 'modern':
          TemplateComponent = ModernPdfTemplate;
          break;
        case 'minimal':
          TemplateComponent = MinimalPdfTemplate;
          break;
        case 'classic':
        default:
          TemplateComponent = ClassicPdfTemplate;
          break;
      }

      // Use React.createElement to avoid JSX syntax in a .ts file
      const element = React.createElement(TemplateComponent, { resume }) as any;
      
      // Generate the PDF blob using the WASM-based Yoga layout engine
      const blob = await pdf(element).toBlob();
      
      // Create a download link and trigger the download
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = options.filename ?? 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 100);

    } catch (err) {
      console.error('PDF export failed:', err);
    }
  }, []);

  return { exportPdf };
}
