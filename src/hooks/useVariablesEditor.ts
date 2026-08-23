import { useState } from 'react';
import { useResumeVariables } from './useResumeVariables';

export function useVariablesEditor() {
  const { variableList } = useResumeVariables();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToken = async (key: string, token: string) => {
    await navigator.clipboard.writeText(token);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  return { variableList, copiedKey, copyToken };
}