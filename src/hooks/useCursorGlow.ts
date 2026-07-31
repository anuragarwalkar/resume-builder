import { useState, useCallback, useRef, type RefObject, type CSSProperties } from 'react';

interface UseCursorGlowReturn {
  containerRef: RefObject<HTMLElement | null>;
  handlers: {
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
  };
  glowStyle: CSSProperties;
}

export function useCursorGlow(size = 500, color = 'rgba(99, 102, 241, 0.08)'): UseCursorGlowReturn {
  const containerRef = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const onMouseLeave = useCallback(() => {
    setPosition(null);
  }, []);

  const glowStyle: CSSProperties = position
    ? {
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        left: position.x - size / 2,
        top: position.y - size / 2,
        pointerEvents: 'none',
        zIndex: 1,
        transition: 'opacity 0.3s ease',
        opacity: 1,
      }
    : {
        position: 'absolute',
        width: 0,
        height: 0,
        opacity: 0,
        pointerEvents: 'none',
      };

  return {
    containerRef,
    handlers: { onMouseMove, onMouseLeave },
    glowStyle,
  };
}
