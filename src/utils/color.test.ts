import { describe, it, expect } from 'vitest';
import { hexToRgba } from './color';

describe('color utils', () => {
  describe('hexToRgba', () => {
    it('converts a 6-digit hex color to rgba', () => {
      expect(hexToRgba('#ff0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
      expect(hexToRgba('#00ff00', 1)).toBe('rgba(0, 255, 0, 1)');
      expect(hexToRgba('#0000ff', 0)).toBe('rgba(0, 0, 255, 0)');
    });

    it('converts a 3-digit hex color to rgba', () => {
      expect(hexToRgba('#f00', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
      expect(hexToRgba('#0f0', 1)).toBe('rgba(0, 255, 0, 1)');
      expect(hexToRgba('#00f', 0)).toBe('rgba(0, 0, 255, 0)');
    });

    it('handles uppercase hex codes', () => {
      expect(hexToRgba('#FF0000', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
      expect(hexToRgba('#F00', 0.5)).toBe('rgba(255, 0, 0, 0.5)');
    });
  });
});
