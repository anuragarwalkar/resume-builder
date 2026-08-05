import {
  Brain,
  Sparkles,
  Gem,
  Server,
  Pencil,
  Trash2,
  Star,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { AIProviderConfig } from '../../types/ai';
import { useProviderCard } from '../../hooks/useProviderCard';

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  brain: <Brain size={18} />,
  sparkles: <Sparkles size={18} />,
  gem: <Gem size={18} />,
  server: <Server size={18} />,
};

interface ProviderCardProps {
  config: AIProviderConfig;
  isActive: boolean;
  onEdit: (config: AIProviderConfig) => void;
  onDelete: (id: string) => void;
  onSetActive: (id: string) => void;
}

export function ProviderCard({ config, isActive, onEdit, onDelete, onSetActive }: ProviderCardProps) {
  const { meta, canDelete, handleEdit, handleDelete, handleSetActive } = useProviderCard(
    config,
    isActive,
    onEdit,
    onDelete,
    onSetActive
  );

  return (
    <div
      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all cursor-pointer ${
        isActive
          ? 'border-indigo-500/50 bg-indigo-600/10'
          : 'border-[var(--border-color)] bg-[var(--panel-bg)] hover:border-[var(--border-color-hover)]'
      }`}
      onClick={handleSetActive}
    >
      {/* Provider icon */}
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          isActive ? 'bg-indigo-600/20 text-indigo-400' : 'bg-[var(--hover-overlay)] text-[var(--text-secondary)]'
        }`}
      >
        {PROVIDER_ICONS[meta.iconName] ?? <Brain size={18} />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
            {config.label}
          </span>
          {config.isDefault && (
            <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />
          )}
        </div>
        <span className="text-xs text-[var(--text-muted)] truncate block">
          {config.model}
        </span>
      </div>

      {/* Connection status */}
      <div className="flex items-center gap-1 shrink-0">
        {config.isConnected ? (
          <Wifi size={13} className="text-emerald-400" />
        ) : (
          <WifiOff size={13} className="text-[var(--text-muted)]" />
        )}
      </div>

      {/* Hover actions */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex items-center gap-1 bg-[var(--panel-bg)] rounded-md px-1">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleEdit();
          }}
          className="p-1 rounded text-[var(--text-muted)] hover:text-indigo-400 transition-colors"
          title="Edit"
        >
          <Pencil size={12} />
        </button>
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete();
            }}
            className="p-1 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
