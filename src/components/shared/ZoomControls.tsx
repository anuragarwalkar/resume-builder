import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';

interface ZoomControlsProps {
  zoom: number | 'auto';
  setZoom: Dispatch<SetStateAction<number | 'auto'>>;
  autoScale: number;
  className?: string;
}

export function ZoomControls({ zoom, setZoom, autoScale, className = '' }: ZoomControlsProps) {
  return (
    <div className={`flex items-center gap-1.5 bg-[var(--content-bg)] rounded-lg border border-[var(--border-color)] px-1.5 py-1 shadow-sm ${className}`}>
      <button 
        onClick={() => setZoom(prev => Math.max(0.2, (prev === 'auto' ? autoScale : prev) - 0.1))} 
        className="p-1 hover:bg-slate-200/50 rounded text-slate-500 transition-colors"
        title="Zoom Out"
      >
        <ZoomOut size={14} />
      </button>
      <span className="text-xs font-medium w-11 text-center select-none text-[var(--text-primary)]">
        {Math.round((zoom === 'auto' ? autoScale : zoom) * 100)}%
      </span>
      <button 
        onClick={() => setZoom(prev => Math.min(2, (prev === 'auto' ? autoScale : prev) + 0.1))} 
        className="p-1 hover:bg-slate-200/50 rounded text-slate-500 transition-colors"
        title="Zoom In"
      >
        <ZoomIn size={14} />
      </button>
      <div className="w-px h-3 bg-[var(--border-color)] mx-0.5"></div>
      <button 
        onClick={() => setZoom('auto')} 
        className={`p-1 rounded transition-colors ${zoom === 'auto' ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 dark:text-indigo-400' : 'text-slate-500 hover:bg-slate-200/50'}`} 
        title="Fit to Width"
      >
        <Maximize size={14} />
      </button>
    </div>
  );
}
