import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import {
  toggleGenerateModal,
  setGenerateStatus,
  setGenerateError,
} from '../store/aiSlice';
import { loadResumeData } from '../store/resumeSlice';
import { generateResume } from '../services/langchainService';

export function useAIResumeModal() {
  const dispatch = useDispatch();
  const [prompt, setPrompt] = useState('');
  
  const isOpen = useSelector((state: RootState) => state.ai.generateModalOpen);
  const status = useSelector((state: RootState) => state.ai.generateStatus);
  const error = useSelector((state: RootState) => state.ai.generateError);
  
  const providers = useSelector((state: RootState) => state.ai.providers);
  const activeProviderId = useSelector((state: RootState) => state.ai.activeProviderId);
  const activeProvider = providers.find((p) => p.id === activeProviderId) ?? null;
  const currentResume = useSelector((state: RootState) => state.resume.data);

  const handleClose = useCallback(() => {
    dispatch(toggleGenerateModal(false));
  }, [dispatch]);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || !activeProvider) return;

    dispatch(setGenerateStatus('generating'));
    dispatch(setGenerateError(null));

    try {
      const generatedData = await generateResume(activeProvider, prompt);
      
      const mergedData = { ...generatedData };
      const currentPersonal = currentResume.personal;
      const genPersonal = mergedData.personal || {} as any;
      
      mergedData.personal = {
        ...genPersonal,
        // Prioritize existing non-empty personal details over AI generated ones
        name: currentPersonal.name || genPersonal.name || '',
        email: currentPersonal.email || genPersonal.email || '',
        phone: currentPersonal.phone || genPersonal.phone || '',
        location: currentPersonal.location || genPersonal.location || '',
        website: currentPersonal.website || genPersonal.website || '',
        linkedin: currentPersonal.linkedin || genPersonal.linkedin || '',
        github: currentPersonal.github || genPersonal.github || '',
        avatar: currentPersonal.avatar || genPersonal.avatar || '',
        // Let AI generate title and summary, but fallback to current if AI didn't provide
        title: genPersonal.title || currentPersonal.title || '',
        summary: genPersonal.summary || currentPersonal.summary || '',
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

  return {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
    activeProvider,
    handleClose,
    handleGenerate,
  };
}
