import { useCallback } from 'react';

interface PdfOptions {
  filename?: string;
}

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const A4_PX = 794;

// ─── Shared oklch → rgb converter ─────────────────────────────────────────────
const OKLCH_RE = /oklch\([^)]+\)/g;
let _colorCanvas: HTMLCanvasElement | null = null;
let _colorCtx: CanvasRenderingContext2D | null = null;

function getColorCtx() {
  if (!_colorCtx) {
    _colorCanvas = document.createElement('canvas');
    _colorCanvas.width = 1;
    _colorCanvas.height = 1;
    _colorCtx = _colorCanvas.getContext('2d');
  }
  return _colorCtx;
}

function convertOklch(oklch: string): string {
  const ctx = getColorCtx();
  if (!ctx) return oklch;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = oklch;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a < 255 ? `rgba(${r},${g},${b},${(a / 255).toFixed(3)})` : `rgb(${r},${g},${b})`;
}

/** Convert oklch() in a stylesheet rule text and inject into the clone. */
function patchOklchColors(clonedDoc: Document) {
  const rules: string[] = [];
  Array.from(document.styleSheets).forEach((sheet) => {
    try {
      Array.from(sheet.cssRules ?? []).forEach((rule) => {
        if (rule.cssText.includes('oklch'))
          rules.push(rule.cssText.replace(OKLCH_RE, convertOklch));
      });
    } catch { /* cross-origin */ }
  });
  if (rules.length) {
    const s = clonedDoc.createElement('style');
    s.textContent = rules.join('\n');
    clonedDoc.head.appendChild(s);
  }
}

// ─── SVG rasterization ────────────────────────────────────────────────────────
async function svgToDataUrl(svg: SVGSVGElement): Promise<string | null> {
  try {
    const rect = svg.getBoundingClientRect();
    const w = Math.ceil(rect.width) || 12;
    const h = Math.ceil(rect.height) || 12;
    const scale = 3;
    const color = window.getComputedStyle(svg).color;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('width', String(w * scale));
    clone.setAttribute('height', String(h * scale));
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.querySelectorAll<SVGElement>('*').forEach((el) => {
      if (el.getAttribute('stroke') === 'currentColor') el.setAttribute('stroke', color);
      if (el.getAttribute('fill') === 'currentColor') el.setAttribute('fill', color);
    });

    const blob = new Blob([new XMLSerializer().serializeToString(clone)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    return new Promise<string | null>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = w * scale;
        c.height = h * scale;
        c.getContext('2d')!.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  } catch {
    return null;
  }
}

// ─── Icon+text row fixer ──────────────────────────────────────────────────────
/**
 * After SVG→img replacement, find all small icon+text containers
 * (those whose first direct child is now an <img>) and convert their
 * layout from flex to inline-block so html2canvas renders them inline.
 *
 * We deliberately only target <a> and <span> elements to avoid touching
 * structural layout containers (<div>s with many children).
 */
function fixIconTextRows(clonedEl: HTMLElement) {
  clonedEl.querySelectorAll<HTMLElement>('a, span').forEach((el) => {
    const children = Array.from(el.children) as HTMLElement[];
    if (children.length === 0 || children[0].tagName !== 'IMG') return;

    // Convert this icon+text container from flex to inline layout
    el.style.setProperty('display', 'inline-flex', 'important');
    el.style.setProperty('align-items', 'center', 'important');
    el.style.setProperty('gap', '4px', 'important');
    el.style.setProperty('vertical-align', 'middle', 'important');
    el.style.setProperty('white-space', 'nowrap', 'important');
  });
}

// ─── Main hook ────────────────────────────────────────────────────────────────
export function usePdfExport() {
  const exportPdf = useCallback(async (elementId: string, options: PdfOptions = {}) => {
    const element = document.getElementById(elementId);
    if (!element) { console.error(`#${elementId} not found`); return; }

    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas'),
      ]);

      await document.fonts.ready;

      // 1. Tag and pre-rasterize every SVG icon before cloning
      const liveSvgs = Array.from(element.querySelectorAll<SVGSVGElement>('svg'));
      const svgData: Array<{ dataUrl: string; w: number; h: number }> = [];
      await Promise.all(liveSvgs.map(async (svg, i) => {
        svg.setAttribute('data-pdf-idx', String(i));
        const rect = svg.getBoundingClientRect();
        const dataUrl = await svgToDataUrl(svg);
        svgData[i] = { dataUrl: dataUrl ?? '', w: rect.width || 12, h: rect.height || 12 };
      }));

      // 2. Capture
      const canvas = await html2canvas(element as HTMLElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: A4_PX,
        windowWidth: A4_PX,
        onclone: (clonedDoc) => {
          // a) Patch stylesheet-level oklch colors
          patchOklchColors(clonedDoc);

          const clonedEl = clonedDoc.getElementById(elementId);
          if (!clonedEl) return;

          // b) Fix sizing and clipping
          clonedEl.style.cssText += `
            width:${A4_PX}px !important;
            overflow:visible !important;
            box-shadow:none !important;
          `;

          // c) Replace every tagged SVG with its pre-rasterized <img>
          clonedEl.querySelectorAll<SVGSVGElement>('svg[data-pdf-idx]').forEach((svg) => {
            const idx = Number(svg.getAttribute('data-pdf-idx'));
            const entry = svgData[idx];
            if (!entry?.dataUrl) return;
            const img = clonedDoc.createElement('img');
            img.src = entry.dataUrl;
            img.style.cssText = `
              width:${entry.w}px !important;
              height:${entry.h}px !important;
              display:inline-block !important;
              vertical-align:middle !important;
              flex-shrink:0 !important;
            `;
            svg.parentNode?.replaceChild(img, svg);
          });

          // d) Fix icon+text rows — ONLY after SVG→img replacement
          fixIconTextRows(clonedEl as HTMLElement);

          // e) Global helpers: section breaks, ensure imgs stay inline
          const style = clonedDoc.createElement('style');
          style.textContent = `
            * { box-sizing: border-box !important; }
            section { break-inside: avoid; page-break-inside: avoid; }
          `;
          clonedDoc.head.appendChild(style);
        },
      });

      // 3. Clean up data attributes on the live DOM
      liveSvgs.forEach((svg) => svg.removeAttribute('data-pdf-idx'));

      // 4. Build PDF
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      const pdfW = A4_WIDTH_MM;
      const pdfH = (canvas.height * A4_WIDTH_MM) / canvas.width;

      if (pdfH <= A4_HEIGHT_MM) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH);
      } else {
        let yMm = 0;
        let first = true;
        while (yMm < pdfH) {
          if (!first) pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, -yMm, pdfW, pdfH);
          yMm += A4_HEIGHT_MM;
          first = false;
        }
      }

      pdf.save(options.filename ?? 'resume.pdf');
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  }, []);

  return { exportPdf };
}
