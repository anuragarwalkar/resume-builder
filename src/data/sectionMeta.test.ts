import { describe, it, expect } from 'vitest';
import { getSectionMeta } from './sectionMeta';
import type { CustomSection } from '../types/resume';

describe('sectionMeta', () => {
  describe('getSectionMeta', () => {
    it('returns meta for built-in sections', () => {
      const meta = getSectionMeta('experience', []);
      expect(meta.label).toBe('Experience');
      expect(meta.icon).toBeDefined();
    });

    it('returns custom section meta if custom section exists', () => {
      const customSections: CustomSection[] = [
        { id: 'custom-1', name: 'My Custom Section', items: [] }
      ];
      const meta = getSectionMeta('custom-1', customSections);
      expect(meta.label).toBe('My Custom Section');
      expect(meta.icon).toBe('📋');
    });

    it('returns fallback label if custom section not found', () => {
      const meta = getSectionMeta('unknown-id', []);
      expect(meta.label).toBe('unknown-id');
      expect(meta.icon).toBe('📋');
    });
  });
});
