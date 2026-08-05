import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useZoom } from './useZoom';

describe('useZoom', () => {
  it('initializes with default values', () => {
    const { result } = renderHook(() => useZoom());
    expect(result.current.zoom).toBe('auto');
    expect(result.current.autoScale).toBe(1);
  });

  it('initializes with provided scale', () => {
    const { result } = renderHook(() => useZoom(0.5));
    expect(result.current.autoScale).toBe(0.5);
  });

  it('allows manual zoom update', () => {
    const { result } = renderHook(() => useZoom());
    act(() => {
      result.current.setZoom(1.5);
    });
    expect(result.current.zoom).toBe(1.5);
  });

  it('allows autoScale update', () => {
    const { result } = renderHook(() => useZoom());
    act(() => {
      result.current.setAutoScale(0.8);
    });
    expect(result.current.autoScale).toBe(0.8);
  });

  it('handles wheel events on container when ctrl is pressed', () => {
    const { result } = renderHook(() => useZoom(1));
    const mockContainer = document.createElement('div');
    
    act(() => {
      result.current.containerRef(mockContainer);
    });

    const preventDefaultSpy = vi.fn();
    
    // Create custom wheel event
    const wheelEvent = new Event('wheel') as any;
    wheelEvent.ctrlKey = true;
    wheelEvent.deltaY = -100; // scroll up (zoom in)
    wheelEvent.preventDefault = preventDefaultSpy;

    act(() => {
      mockContainer.dispatchEvent(wheelEvent);
    });

    expect(preventDefaultSpy).toHaveBeenCalled();
    // delta = -100 * -0.002 = 0.2
    // initial 'auto' -> uses autoScale 1
    // new zoom = 1 + 0.2 = 1.2
    expect(result.current.zoom).toBe(1.2);
  });

  it('ignores wheel events if ctrl/meta is not pressed', () => {
    const { result } = renderHook(() => useZoom(1));
    const mockContainer = document.createElement('div');
    
    act(() => {
      result.current.containerRef(mockContainer);
    });
    
    const wheelEvent = new Event('wheel') as any;
    wheelEvent.ctrlKey = false;
    wheelEvent.metaKey = false;
    wheelEvent.deltaY = -100;

    act(() => {
      mockContainer.dispatchEvent(wheelEvent);
    });

    expect(result.current.zoom).toBe('auto'); // unchanged
  });
});
