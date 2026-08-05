import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCursorGlow } from './useCursorGlow';

describe('useCursorGlow', () => {
  it('initializes with hidden glow style', () => {
    const { result } = renderHook(() => useCursorGlow());
    expect(result.current.glowStyle.opacity).toBe(0);
  });

  it('updates glow style on mouse move', () => {
    const { result } = renderHook(() => useCursorGlow(200, 'red'));
    
    // Mock container
    const mockContainer = document.createElement('div');
    mockContainer.getBoundingClientRect = () => ({
      left: 10,
      top: 20,
      width: 100,
      height: 100,
      right: 110,
      bottom: 120,
      x: 10,
      y: 20,
      toJSON: () => {}
    });
    
    // Manually set the ref
    (result.current.containerRef as any).current = mockContainer;

    act(() => {
      result.current.handlers.onMouseMove({
        clientX: 50,
        clientY: 60,
      } as any);
    });

    // x = 50 - 10 = 40, y = 60 - 20 = 40
    // left = 40 - 200/2 = -60, top = 40 - 200/2 = -60
    expect(result.current.glowStyle.opacity).toBe(1);
    expect(result.current.glowStyle.left).toBe(-60);
    expect(result.current.glowStyle.top).toBe(-60);
  });

  it('hides glow style on mouse leave', () => {
    const { result } = renderHook(() => useCursorGlow());
    
    // Simulate active glow
    const mockContainer = document.createElement('div');
    mockContainer.getBoundingClientRect = () => ({ left: 0, top: 0 } as any);
    (result.current.containerRef as any).current = mockContainer;
    
    act(() => {
      result.current.handlers.onMouseMove({ clientX: 10, clientY: 10 } as any);
    });
    expect(result.current.glowStyle.opacity).toBe(1);

    // Simulate mouse leave
    act(() => {
      result.current.handlers.onMouseLeave();
    });
    expect(result.current.glowStyle.opacity).toBe(0);
  });
});
