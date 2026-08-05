import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { AIGenerateMode } from '../types/ai';
import {
  toggleGenerateModal,
  setGenerateStatus,
  setGenerateError,
  setGenerateMode,
  toggleSettingsModal,
} from '../store/aiSlice';
import { loadResumeData } from '../store/resumeSlice';
import {
  streamGenerateResume,
  streamRefineResume,
  parseAIResumeResponse,
} from '../services/langchainService';
import { trackAIAction } from '../services/analyticsService';
import { buildGenerateResumePrompt, buildRefineResumePrompt } from '../services/promptBuilder';

export const REFINE_SECTIONS = [
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
] as const;

export function useAIResumeModal() {
  const dispatch = useDispatch();
  const [prompt, setPrompt] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'summary', 'experience', 'education', 'skills', 'projects', 'certifications'
  ]);
  const [streamingText, setStreamingText] = useState('');
  const [jsonPasteText, setJsonPasteText] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  
  const [fallbackMode, setFallbackMode] = useState<'options' | 'copy_paste'>('options');
  
  const isOpen = useSelector((state: RootState) => state.ai.generateModalOpen);
  const status = useSelector((state: RootState) => state.ai.generateStatus);
  const error = useSelector((state: RootState) => state.ai.generateError);
  const mode = useSelector((state: RootState) => state.ai.generateMode);
  
  const providers = useSelector((state: RootState) => state.ai.providers);
  const activeProviderId = useSelector((state: RootState) => state.ai.activeProviderId);
  const activeProvider = providers.find((p) => p.id === activeProviderId) ?? null;
  const currentResume = useSelector((state: RootState) => state.resume.data);

  const handleClose = useCallback(() => {
    dispatch(toggleGenerateModal(false));
    setPromptCopied(false);
    setJsonPasteText('');
    setImportError(null);
    setStreamingText('');
    setFallbackMode('options');
  }, [dispatch]);

  const handleSwitchMode = useCallback((newMode: AIGenerateMode) => {
    dispatch(setGenerateMode(newMode));
  }, [dispatch]);

  const toggleSection = useCallback((sectionId: string) => {
    setSelectedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((s) => s !== sectionId)
        : [...prev, sectionId]
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !activeProvider) return;

    dispatch(setGenerateStatus('generating'));
    dispatch(setGenerateError(null));
    setStreamingText('');

    try {
      trackAIAction(mode, activeProvider.provider);
      let accumulatedText = '';
      
      const stream = mode === 'generate'
        ? streamGenerateResume(activeProvider, prompt)
        : streamRefineResume(activeProvider, currentResume, prompt, jobDescription, selectedSections);

      for await (const chunk of stream) {
        accumulatedText += chunk;
        setStreamingText(accumulatedText);
      }

      const parsedData = parseAIResumeResponse(accumulatedText);
      
      const mergedData = { ...parsedData };
      const currentPersonal = currentResume.personal || {} as any;
      const genPersonal = mergedData.personal || {} as any;
      
      if (mode === 'refine') {
        // In refine mode, preserve contact details unless AI returned updated values
        mergedData.personal = {
          ...currentPersonal,
          ...genPersonal,
          name: genPersonal.name || currentPersonal.name || '',
          email: genPersonal.email || currentPersonal.email || '',
          phone: genPersonal.phone || currentPersonal.phone || '',
          avatar: currentPersonal.avatar || genPersonal.avatar,
        };
      } else {
        mergedData.personal = {
          ...currentPersonal,
          ...genPersonal,
          summary: genPersonal.summary || currentPersonal.summary || '',
          title: genPersonal.title || currentPersonal.title || '',
        };
      }

      dispatch(loadResumeData(mergedData));
      dispatch(setGenerateStatus('success'));
      
      setTimeout(() => {
        handleClose();
        setPrompt('');
        setJobDescription('');
      }, 1800);
      
    } catch (err: any) {
      dispatch(setGenerateError(err?.message || `Failed to ${mode} resume`));
      dispatch(setGenerateStatus('error'));
    }
  }, [prompt, jobDescription, selectedSections, activeProvider, mode, currentResume, dispatch, handleClose]);

  const handleOpenSettings = useCallback(() => {
    dispatch(toggleGenerateModal(false));
    dispatch(toggleSettingsModal({ open: true, tab: 'ai' }));
  }, [dispatch]);

  const handleCopyPrompt = useCallback(() => {
    const fullPrompt = mode === 'generate'
      ? buildGenerateResumePrompt(prompt)
      : buildRefineResumePrompt(currentResume, prompt, jobDescription, selectedSections);

    navigator.clipboard.writeText(fullPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  }, [mode, prompt, jobDescription, selectedSections, currentResume]);

  const handleImportJson = useCallback(() => {
    setImportError(null);
    try {
      const parsed = JSON.parse(jsonPasteText);
      const currentPersonal = currentResume.personal || {} as any;
      const genPersonal = parsed.personal || {} as any;
      
      const mergedData = { ...parsed };
      mergedData.personal = {
        ...currentPersonal,
        ...genPersonal,
        summary: genPersonal.summary || currentPersonal.summary || '',
        title: genPersonal.title || currentPersonal.title || '',
      };

      dispatch(loadResumeData(mergedData));
      handleClose();
      setPrompt('');
      setJobDescription('');
      setJsonPasteText('');
    } catch {
      setImportError('Invalid JSON format. Please ensure you copied the exact JSON response from the AI.');
    }
  }, [jsonPasteText, currentResume, dispatch, handleClose]);

  return {
    isOpen,
    status,
    error,
    mode,
    prompt,
    setPrompt,
    jobDescription,
    setJobDescription,
    selectedSections,
    toggleSection,
    streamingText,
    jsonPasteText,
    setJsonPasteText,
    promptCopied,
    importError,
    activeProvider,
    fallbackMode,
    setFallbackMode,
    handleSwitchMode,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  };
}

