import { describe, it, expect } from 'vitest';
import { generateShortId } from './shortId';

describe('shortId', () => {
  describe('generateShortId', () => {
    it('generates an ID of default length 8', () => {
      const id = generateShortId();
      expect(id).toHaveLength(8);
      expect(typeof id).toBe('string');
    });

    it('generates an ID of specified length', () => {
      const id = generateShortId(12);
      expect(id).toHaveLength(12);
    });

    it('generates unique IDs', () => {
      const id1 = generateShortId();
      const id2 = generateShortId();
      expect(id1).not.toBe(id2);
    });

    it('contains only alphanumeric characters', () => {
      const id = generateShortId(100);
      expect(id).toMatch(/^[a-z0-9]+$/);
    });
  });
});
