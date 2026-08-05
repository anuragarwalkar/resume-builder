import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePdfExport } from './usePdfExport';
import { defaultResume } from '../data/defaultResume';

// Mock the external analytics
vi.mock('../services/analyticsService', () => ({
  trackExport: vi.fn(),
}));

describe('usePdfExport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns export functions', () => {
    const { result } = renderHook(() => usePdfExport());
    expect(typeof result.current.exportPdf).toBe('function');
    expect(typeof result.current.openPdfPreview).toBe('function');
    expect(typeof result.current.generatePdfUrl).toBe('function');
  });

  // Note: generatePdfUrl uses complex dynamic imports (@react-pdf/renderer, templates).
  // Testing its full execution requires extensive mocking of those modules which is often brittle.
  // We're asserting the API surface of the hook here.
});
