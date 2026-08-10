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
import {
  streamGenerateResume,
  parseAIResumeResponse,
} from '../services/langchainService';
import { trackAIAction } from '../services/analyticsService';
import { buildGenerateResumePrompt } from '../services/promptBuilder';
import { extractTextFromFile } from '../services/fileExtractionService';

export const GENERATE_SECTIONS = [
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
  const [selectedSections, setSelectedSections] = useState<string[]>([
    'summary', 'experience', 'education', 'skills', 'projects', 'certifications'
  ]);
  const [streamingText, setStreamingText] = useState('');
  const [jsonPasteText, setJsonPasteText] = useState('');
  const [promptCopied, setPromptCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState('');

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
    setStreamingText('');
    setFallbackMode('options');
    setUploadedFile(null);
    setExtractedText('');
    setIsExtracting(false);
  }, [dispatch]);

  const handleFileUpload = useCallback(async (file: File) => {
    setUploadedFile(file);
    setIsExtracting(true);
    setExtractedText('');
    try {
      const text = await extractTextFromFile(file);
      setExtractedText(text);
      setPrompt((prev) => {
        const base = prev.trim() ? prev + '\n\n' : '';
        return base + `--- EXTRACTED CV CONTENT ---\n${text}\n----------------------------`;
      });
    } catch (err: any) {
      dispatch(setGenerateError('Failed to extract text from file. Please try again or paste your CV text directly.'));
      setUploadedFile(null);
    } finally {
      setIsExtracting(false);
    }
  }, [dispatch]);

  const handleRemoveFile = useCallback(() => {
    setUploadedFile(null);
    setExtractedText('');
  }, []);

  const toggleSection = useCallback((sectionId: string) => {
    setSelectedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((s) => s !== sectionId)
        : [...prev, sectionId]
    );
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !activeProvider) return;

    setIsTransitioning(true);
    dispatch(setGenerateStatus('generating'));
    dispatch(setGenerateError(null));
    setStreamingText('');

    // Artificial delay for UX transition animation
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsTransitioning(false);

    try {
      trackAIAction('generate', activeProvider.provider);
      let accumulatedText = '';

      const stream = streamGenerateResume(activeProvider, prompt, currentResume, selectedSections);

      for await (const chunk of stream) {
        accumulatedText += chunk;
        setStreamingText(accumulatedText);
      }

      const parsedData = parseAIResumeResponse(accumulatedText);

      const mergedData = { ...parsedData };
      const currentPersonal = currentResume.personal || {} as any;
      const genPersonal = mergedData.personal || {} as any;

      // Preserve contact details unless AI returned updated values
      mergedData.personal = {
        ...currentPersonal,
        ...genPersonal,
        name: genPersonal.name || currentPersonal.name || '',
        email: genPersonal.email || currentPersonal.email || '',
        phone: genPersonal.phone || currentPersonal.phone || '',
        avatar: currentPersonal.avatar || genPersonal.avatar,
        summary: genPersonal.summary || currentPersonal.summary || '',
        title: genPersonal.title || currentPersonal.title || '',
      };

      dispatch(loadResumeData(mergedData));
      dispatch(setGenerateStatus('success'));

      setTimeout(() => {
        handleClose();
        setPrompt('');
      }, 1800);

    } catch (err: any) {
      dispatch(setGenerateError(err?.message || `Failed to generate resume`));
      dispatch(setGenerateStatus('error'));
    }
  }, [prompt, selectedSections, activeProvider, currentResume, dispatch, handleClose]);

  const handleOpenSettings = useCallback(() => {
    dispatch(toggleGenerateModal(false));
    dispatch(toggleSettingsModal({ open: true, tab: 'ai' }));
  }, [dispatch]);

  const handleCopyPrompt = useCallback(() => {
    const fullPrompt = buildGenerateResumePrompt(prompt, currentResume, selectedSections);

    navigator.clipboard.writeText(fullPrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 2000);
  }, [prompt, selectedSections, currentResume]);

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
      setJsonPasteText('');
    } catch {
      setImportError('Invalid JSON format. Please ensure you copied the exact JSON response from the AI.');
    }
  }, [jsonPasteText, currentResume, dispatch, handleClose]);

  return {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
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
    isTransitioning,
    uploadedFile,
    isExtracting,
    extractedText,
    handleFileUpload,
    handleRemoveFile,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  };
}

