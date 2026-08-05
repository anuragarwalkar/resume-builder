import { describe, it, expect } from 'vitest';
import { THEME_COLORS, FONTS, TEMPLATES } from './designOptions';

describe('designOptions', () => {
  it('exports theme colors with labels and values', () => {
    expect(THEME_COLORS.length).toBeGreaterThan(0);
    expect(THEME_COLORS[0]).toHaveProperty('label');
    expect(THEME_COLORS[0]).toHaveProperty('value');
  });

  it('exports a list of fonts', () => {
    expect(FONTS.length).toBeGreaterThan(0);
    expect(typeof FONTS[0]).toBe('string');
  });

  it('exports templates with required properties', () => {
    expect(TEMPLATES.length).toBeGreaterThan(0);
    expect(TEMPLATES[0]).toHaveProperty('id');
    expect(TEMPLATES[0]).toHaveProperty('label');
    expect(TEMPLATES[0]).toHaveProperty('description');
  });
});
