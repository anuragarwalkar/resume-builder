export function hexToRgba(hex: string, alpha: number) {
  let c = hex.substring(1).split('');
  if (c.length === 3) {
    c = [c[0], c[0], c[1], c[1], c[2], c[2]];
  }
  const cStr = c.join('');
  const r = parseInt(cStr.slice(0, 2), 16);
  const g = parseInt(cStr.slice(2, 4), 16);
  const b = parseInt(cStr.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
