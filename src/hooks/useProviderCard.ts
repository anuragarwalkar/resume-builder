import { useCallback } from 'react';
import type { AIProviderConfig } from '../types/ai';
import { PROVIDER_META } from '../data/aiProviders';

export function useProviderCard(
  config: AIProviderConfig,
  isActive: boolean,
  onEdit: (config: AIProviderConfig) => void,
  onDelete: (id: string) => void,
  onSetActive: (id: string) => void
) {
  const meta = PROVIDER_META[config.provider];

  const handleEdit = useCallback(() => onEdit(config), [config, onEdit]);
  const handleDelete = useCallback(() => onDelete(config.id), [config.id, onDelete]);
  const handleSetActive = useCallback(() => onSetActive(config.id), [config.id, onSetActive]);

  return {
    meta,
    isActive,
    canDelete: !config.isBuiltIn,
    handleEdit,
    handleDelete,
    handleSetActive,
  };
}
