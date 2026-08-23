import logger from '../utils/logger';
import React, { useCallback } from 'react';
import type { ResumeData } from '../types/resume';
import { resolveLayout } from './useResolvedLayout';
import { trackExport } from '../services/analyticsService';
import { buildVariableMap, resolveResumeData } from '../utils/resumeVariables';

interface PdfOptions {
  filename?: string;
}

const registeredFontsSet = new Set<string>();

export function usePdfExport() {
  const generatePdfUrl = useCallback(async (resume: ResumeData): Promise<string | null> => {
    try {
      // Dynamically import @react-pdf/renderer and all templates
      const [
        { pdf, Font }, 
        { ClassicPdfTemplate }, 
        { ModernPdfTemplate }, 
        { MinimalPdfTemplate },
        { ExecutivePdfTemplate },
        { CompactPdfTemplate },
        { ProfessionalPdfTemplate },
        { CreativePdfTemplate },
        { AtsPurePdfTemplate }
      ] = await Promise.all([
        import('@react-pdf/renderer'),
        import('../components/preview/templates/ClassicPdfTemplate'),
        import('../components/preview/templates/ModernPdfTemplate'),
        import('../components/preview/templates/MinimalPdfTemplate'),
        import('../components/preview/templates/ExecutivePdfTemplate'),
        import('../components/preview/templates/CompactPdfTemplate'),
        import('../components/preview/templates/ProfessionalPdfTemplate'),
        import('../components/preview/templates/CreativePdfTemplate'),
        import('../components/preview/templates/AtsPurePdfTemplate')
      ]);

      // Register fonts
      const fontUrls: Record<string, { regular: string, bold: string }> = {
        'Inter': {
          regular: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZhrib2Au-0.ttf',
          bold: 'https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Au-0.ttf',
        },
        'Ubuntu': {
          regular: 'https://fonts.gstatic.com/s/ubuntu/v21/4iCs6KVjbNBYlgo6eATxv0w.ttf',
          bold: 'https://fonts.gstatic.com/s/ubuntu/v21/4iCv6KVjbNBYlgoCxCvTt2aKH4Q.ttf',
        },
        'Merriweather': {
          regular: 'https://fonts.gstatic.com/s/merriweather/v33/u-4D0qyriQwlOrhSvowK_l5UcA6zuSYEqOzpPe3HOZJ5eX1WtLaQwmYiScCmDxhtNOKl8yDr3icqE1f0KvTyYg.ttf',
          bold: 'https://fonts.gstatic.com/s/merriweather/v33/u-4D0qyriQwlOrhSvowK_l5UcA6zuSYEqOzpPe3HOZJ5eX1WtLaQwmYiScCmDxhtNOKl8yDrOSAqE1f0KvTyYg.ttf',
        },
        'Roboto': {
          regular: 'https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWubEbWmTggvWlnwk.ttf',
          bold: 'https://fonts.gstatic.com/s/roboto/v51/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYjammTggvWlnwk.ttf',
        },
        'Lato': {
          regular: 'https://fonts.gstatic.com/s/lato/v25/S6uyw4BMUTPHvxk6WQev.ttf',
          bold: 'https://fonts.gstatic.com/s/lato/v25/S6u9w4BMUTPHh6UVew-FHi_o.ttf',
        },
        'Playfair Display': {
          regular: 'https://fonts.gstatic.com/s/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvUDQZNLo_HWo.ttf',
          bold: 'https://fonts.gstatic.com/s/playfairdisplay/v40/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKeiukDQZNLo_HWo.ttf',
        },
        'Georgia': { // Map Georgia to Merriweather as fallback since Georgia isn't on Google Fonts
          regular: 'https://fonts.gstatic.com/s/merriweather/v33/u-4D0qyriQwlOrhSvowK_l5UcA6zuSYEqOzpPe3HOZJ5eX1WtLaQwmYiScCmDxhtNOKl8yDr3icqE1f0KvTyYg.ttf',
          bold: 'https://fonts.gstatic.com/s/merriweather/v33/u-4D0qyriQwlOrhSvowK_l5UcA6zuSYEqOzpPe3HOZJ5eX1WtLaQwmYiScCmDxhtNOKl8yDrOSAqE1f0KvTyYg.ttf',
        }
      };

      const selectedFont = resume.fontFamily || 'Ubuntu';
      
      if (!registeredFontsSet.has(selectedFont) && fontUrls[selectedFont]) {
        Font.register({
          family: selectedFont,
          fonts: [
            { src: fontUrls[selectedFont].regular, fontWeight: 400 },
            { src: fontUrls[selectedFont].regular, fontStyle: 'italic', fontWeight: 400 },
            { src: fontUrls[selectedFont].bold, fontWeight: 700 },
            { src: fontUrls[selectedFont].bold, fontStyle: 'italic', fontWeight: 700 }
          ]
        });
        registeredFontsSet.add(selectedFont);
      }

      let TemplateComponent;
      switch (resume.template) {
        case 'modern':
          TemplateComponent = ModernPdfTemplate;
          break;
        case 'minimal':
          TemplateComponent = MinimalPdfTemplate;
          break;
        case 'executive':
          TemplateComponent = ExecutivePdfTemplate;
          break;
        case 'compact':
          TemplateComponent = CompactPdfTemplate;
          break;
        case 'professional':
          TemplateComponent = ProfessionalPdfTemplate;
          break;
        case 'creative':
          TemplateComponent = CreativePdfTemplate;
          break;
        case 'ats-pure':
          TemplateComponent = AtsPurePdfTemplate;
          break;
        case 'classic':
        default:
          TemplateComponent = ClassicPdfTemplate;
          break;
      }

      // Generate QR Code if enabled and public link exists
      let qrCodeUrl: string | undefined;
      if (resume.showQrCode !== false && resume.publicLink) {
        try {
          const portfolioUrl = `https://zapcv.web.app/s/${resume.publicLink}`;
          const { default: QRCode } = await import('qrcode');
          qrCodeUrl = await QRCode.toDataURL(portfolioUrl, {
            width: 120,
            margin: 0,
            color: {
              dark: '#000000',
              light: '#ffffff'
            }
          });
        } catch (e) {
          logger.error('Failed to generate QR Code', e);
        }
      }

      // Use React.createElement to avoid JSX syntax in a .ts file
      const resolvedResume = resolveResumeData(resume, buildVariableMap(resume));
      const layout = resolveLayout(resolvedResume);
      const element = React.createElement(TemplateComponent, { resume: resolvedResume, resolvedLayout: layout, qrCodeUrl }) as any;
      
      // Generate the PDF blob using the WASM-based Yoga layout engine
      const blob = await pdf(element).toBlob();
      
      return URL.createObjectURL(blob);
    } catch (err) {
      logger.error('PDF export failed:', err);
      return null;
    }
  }, []);

  const exportPdf = useCallback(async (resume: ResumeData, options: PdfOptions = {}) => {
    const url = await generatePdfUrl(resume);
    if (!url) return;

    // Create a download link and trigger the download
    const link = document.createElement('a');
    link.href = url;
    link.download = options.filename ?? 'resume.pdf';
    document.body.appendChild(link);
    link.click();
    trackExport('pdf', resume.template || 'classic');
    
    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
  }, [generatePdfUrl]);

  const openPdfPreview = useCallback(async (resume: ResumeData) => {
    const url = await generatePdfUrl(resume);
    if (!url) return;
    
    // Open in a new tab
    window.open(url, '_blank');
    
    // We can't reliably revoke the URL immediately if they are viewing it in a new tab,
    // as it might still be loading. But memory leak is minor for a few previews.
  }, [generatePdfUrl]);

  return { exportPdf, openPdfPreview, generatePdfUrl };
}
