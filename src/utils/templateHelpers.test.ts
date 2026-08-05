import { describe, it, expect } from 'vitest';
import { formatDate, cleanHtml, getLighterColor } from './templateHelpers';

describe('templateHelpers', () => {
  describe('formatDate', () => {
    it('returns empty string if no date provided', () => {
      expect(formatDate()).toBe('');
      expect(formatDate('')).toBe('');
    });

    it('formats YYYY-MM correctly', () => {
      expect(formatDate('2023-01')).toBe('Jan 2023');
      expect(formatDate('2022-12')).toBe('Dec 2022');
    });

    it('returns original string if format is invalid', () => {
      expect(formatDate('2023')).toBe('2023');
    });
  });

  describe('cleanHtml', () => {
    it('returns empty string if no html provided', () => {
      expect(cleanHtml()).toBe('');
      expect(cleanHtml('')).toBe('');
    });

    it('removes style attributes', () => {
      expect(cleanHtml('<p style="color: red;">text</p>')).toBe('<p >text</p>');
    });

    it('removes class attributes', () => {
      expect(cleanHtml('<p class="my-class">text</p>')).toBe('<p >text</p>');
    });

    it('leaves other html intact', () => {
      expect(cleanHtml('<strong>bold</strong>')).toBe('<strong>bold</strong>');
    });
  });

  describe('getLighterColor', () => {
    it('returns default fallback for invalid hex', () => {
      expect(getLighterColor('', 0.1)).toBe('#f3f4f6');
      expect(getLighterColor('invalid', 0.1)).toBe('#f3f4f6');
      expect(getLighterColor('#fff', 0.1)).toBe('#f3f4f6');
    });

    it('calculates lighter color correctly with alpha', () => {
      // #000000 (black) with alpha 0.1 mixed with white
      expect(getLighterColor('#000000', 0.1)).toBe('#e6e6e6'); 
      // Actually Math.round(0*0.1 + 255*0.9) = Math.round(229.5) = 230 -> 'e6'
    });
  });
});
