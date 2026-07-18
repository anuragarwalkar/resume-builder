import { Loader2, Check, AlertCircle } from 'lucide-react';
import type { SaveStatus } from '../../store/resumeSlice';

export function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  if (status === 'idle') return null;
  const config = {
    saving: { icon: <Loader2 size={12} className="animate-spin" />, text: 'Saving…', color: 'var(--text-muted)' },
    saved: { icon: <Check size={12} />, text: 'Saved', color: '#10b981' },
    error: { icon: <AlertCircle size={12} />, text: 'Save failed', color: '#f43f5e' },
  } as const;
  const c = config[status];
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium" style={{ color: c.color }}>
      {c.icon} {c.text}
    </span>
  );
}
