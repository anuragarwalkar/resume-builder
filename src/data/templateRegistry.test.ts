import { describe, it, expect } from 'vitest';
import { getTemplateLayoutMeta, TEMPLATE_LAYOUT_REGISTRY } from './templateRegistry';

describe('templateRegistry', () => {
  it('exports a layout registry with all templates', () => {
    expect(Object.keys(TEMPLATE_LAYOUT_REGISTRY).length).toBe(8); // 'modern', 'classic', 'minimal', 'executive', 'compact', 'professional', 'creative', 'ats-pure'
  });

  describe('getTemplateLayoutMeta', () => {
    it('returns meta for modern template', () => {
      const meta = getTemplateLayoutMeta('modern');
      expect(meta.id).toBe('modern');
      expect(meta.columnCount).toBe(2);
      expect(meta.defaultLayout.columns.length).toBe(2);
    });

    it('returns meta for classic template', () => {
      const meta = getTemplateLayoutMeta('classic');
      expect(meta.columnCount).toBe(1);
    });

    it('returns meta for compact template', () => {
      const meta = getTemplateLayoutMeta('compact');
      expect(meta.columnCount).toBe(2);
    });
  });
});
