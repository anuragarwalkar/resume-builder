import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  toggleGenerateModal,
  setGenerateStatus,
  setGenerateError,
  toggleSettingsModal,
} from '../store/aiSlice';
import { loadResumeData } from '../store/resumeSlice';
import { generateResume } from '../services/langchainService';
import { trackAIAction } from '../services/analyticsService';
import { buildGenerateResumePrompt } from '../services/promptBuilder';

export function useAIResumeModal() {
  const dispatch = useDispatch();
  const [prompt, setPrompt] = useState('');
  const [jsonPasteText, setJsonPasteText] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  
  const [fallbackMode, setFallbackMode] = useState<'options' | 'copy_paste'>('options');
  
  const isOpen = useSelector((state: RootState) => state.ai.generateModalOpen);
  const status = useSelector((state: RootState) => state.ai.generateStatus);
  const error = useSelector((state: RootState) => state.ai.generateError);
  
  const providers = useSelector((state: RootState) => state.ai.providers);
  const activeProviderId = useSelector((state: RootState) => state.ai.activeProviderId);
  const activeProvider = providers.find((p) => p.id === activeProviderId) ?? null;
  const currentResume = useSelector((state: RootState) => state.resume.data);

  const handleClose = useCallback(() => {
    dispatch(toggleGenerateModal(false));
    setPromptCopied(false);
    setJsonPasteText('');
    setImportError(null);
    setFallbackMode('options');
  }, [dispatch]);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !activeProvider) return;

    dispatch(setGenerateStatus('generating'));
    dispatch(setGenerateError(null));

    try {
      trackAIAction('generate', activeProvider.provider);
      const generatedData = await generateResume(activeProvider, prompt);
      
      const mergedData = { ...generatedData };
      const currentPersonal = currentResume.personal;
      const genPersonal = mergedData.personal || {} as any;
      
      mergedData.personal = {
        ...currentPersonal,
        summary: genPersonal.summary || currentPersonal.summary || '',
        title: genPersonal.title || currentPersonal.title || '',
      };

      dispatch(loadResumeData(mergedData));
      dispatch(setGenerateStatus('success'));
      
      // Auto-close after brief success showing
      setTimeout(() => {
        handleClose();
        setPrompt('');
      }, 1500);
      
    } catch (err: any) {
      dispatch(setGenerateError(err?.message || 'Failed to generate resume'));
      dispatch(setGenerateStatus('error'));
    }
  }, [prompt, activeProvider, currentResume, dispatch, handleClose]);

  const handleOpenSettings = useCallback(() => {
    dispatch(toggleGenerateModal(false));
    dispatch(toggleSettingsModal({ open: true, tab: 'ai' }));
  }, [dispatch]);

  const handleCopyPrompt = useCallback(() => {
    const fullPrompt = buildGenerateResumePrompt(prompt);
    navigator.clipboard.writeText(fullPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  }, [prompt]);

  const handleImportJson = useCallback(() => {
    setImportError(null);
    try {
      const parsed = JSON.parse(jsonPasteText);
      const currentPersonal = currentResume.personal;
      const genPersonal = parsed.personal || {} as any;
      
      const mergedData = { ...parsed };
      mergedData.personal = {
        ...currentPersonal,
        summary: genPersonal.summary || currentPersonal.summary || '',
        title: genPersonal.title || currentPersonal.title || '',
      };

      dispatch(loadResumeData(mergedData));
      handleClose();
      setPrompt('');
      setJsonPasteText('');
    } catch (err: any) {
      setImportError('Invalid JSON format. Please ensure you copied the exact JSON response from the AI.');
    }
  }, [jsonPasteText, currentResume, dispatch, handleClose]);

  return {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
    jsonPasteText,
    setJsonPasteText,
    promptCopied,
    importError,
    activeProvider,
    fallbackMode,
    setFallbackMode,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  };
}
