import { useState, useRef, useLayoutEffect, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  maxWidth?: number;
  zoom?: number | 'auto';
  onAutoScaleChange?: (scale: number) => void;
}

export function PreviewScaler({ children, maxWidth = 800, zoom = 'auto', onAutoScaleChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | 'auto'>('auto');

  useLayoutEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const observer = new ResizeObserver(() => {
      // Allow for some padding in the container (e.g., 32px)
      const availableWidth = container.clientWidth - 32;
      let newScale = availableWidth / maxWidth;
      
      if (newScale > 1) newScale = 1; // Don't scale up beyond 100% for auto
      if (newScale < 0.2) newScale = 0.2; // Sensible minimum

      onAutoScaleChange?.(newScale);

      // Only apply auto scale if zoom is 'auto'
      if (zoom === 'auto') {
        setScale(newScale);
        setScaledHeight(content.scrollHeight * newScale);
      }
    });

    observer.observe(container);
    observer.observe(content);

    return () => observer.disconnect();
  }, [maxWidth, zoom, onAutoScaleChange]);

  // Effect to handle manual zoom changes
  useLayoutEffect(() => {
    if (zoom !== 'auto' && contentRef.current) {
      setScale(zoom);
      setScaledHeight(contentRef.current.scrollHeight * zoom);
    }
  }, [zoom]);

  return (
    <div ref={containerRef} className="w-full flex justify-center">
      <div 
        style={{ 
          height: scaledHeight === 'auto' ? 'auto' : `${scaledHeight}px`,
          width: `${maxWidth * scale}px`,
          position: 'relative',
        }}
      >
        <div
          ref={contentRef}
          style={{
            width: `${maxWidth}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
