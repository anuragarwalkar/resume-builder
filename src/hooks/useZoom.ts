import { useState, useCallback, useEffect } from 'react';

export function useZoom(initialScale = 1) {
  const [zoom, setZoom] = useState<number | 'auto'>('auto');
  const [autoScale, setAutoScale] = useState<number>(initialScale);
  const [containerNode, setContainerNode] = useState<HTMLElement | null>(null);

  const containerRef = useCallback((node: HTMLElement | null) => {
    setContainerNode(node);
  }, []);

  useEffect(() => {
    if (!containerNode) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        // Adjust zoom speed based on delta (typically around 100 per tick for mouse wheel)
        const delta = e.deltaY * -0.002; 
        setZoom(prev => {
          const current = prev === 'auto' ? autoScale : prev;
          return Math.max(0.2, Math.min(2, current + delta));
        });
      }
    };

    containerNode.addEventListener('wheel', handleWheel, { passive: false });
    return () => containerNode.removeEventListener('wheel', handleWheel);
  }, [containerNode, autoScale]);

  return { zoom, setZoom, autoScale, setAutoScale, containerRef };
}
