/**
 * Helper utilities for rendering live and PDF resume templates.
 */

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!month) return dateStr;
  const d = new Date(Number(year), Number(month) - 1);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function cleanHtml(html?: string): string {
  if (!html) return '';
  return html.replace(/style=["'][^"']*["']/gi, '').replace(/class=["'][^"']*["']/gi, '');
}

export function getLighterColor(hex: string, alpha: number): string {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return '#f3f4f6';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  
  const mixedR = Math.round(r * alpha + 255 * (1 - alpha));
  const mixedG = Math.round(g * alpha + 255 * (1 - alpha));
  const mixedB = Math.round(b * alpha + 255 * (1 - alpha));
  
  return `#${mixedR.toString(16).padStart(2, '0')}${mixedG.toString(16).padStart(2, '0')}${mixedB.toString(16).padStart(2, '0')}`;
}
