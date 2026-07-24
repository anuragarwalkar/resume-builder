import { useCallback, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import { analyzeATS } from '../services/atsEngine';
import {
  setResult,
  setStatus,
  setError,
  appendStreamText,
  resetStream,
  toggleAIReview,
} from '../store/atsSlice';

export function useATSAnalyzer() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);
  const { result, status, error, streamedText, useAIReview } = useSelector(
    (state: RootState) => state.ats
  );
  const activeProviderId = useSelector((state: RootState) => state.ai.activeProviderId);
  const providers = useSelector((state: RootState) => state.ai.providers);
  
  const activeProvider = providers.find(p => p.id === activeProviderId);
  const hasAIProvider = !!activeProvider;

  // Memoize the mapping of sections that have issues (for red dot indicators)
  const sectionIssueMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    if (!result) return map;

    result.sections.forEach(section => {
      if (section.issues.length > 0) {
        map[section.section] = true;
      }
    });
    return map;
  }, [result]);

  useEffect(() => {
    // Run offline analysis instantly when resume changes
    const offlineResult = analyzeATS(resume);
    dispatch(setResult(offlineResult));
  }, [resume, dispatch]);

  const runAnalysis = useCallback(async () => {
    try {
      dispatch(setStatus('analyzing'));
      dispatch(setError(null));
      dispatch(resetStream());

      const offlineResult = analyzeATS(resume);
      dispatch(setResult(offlineResult));

      // 2. If AI is requested and available, stream the review
      if (useAIReview && activeProvider) {
        dispatch(setStatus('streaming'));
        // Lazy load langchain service to keep bundle size small
        const { streamATSReview } = await import('../services/langchainService');
        
        const stream = streamATSReview(activeProvider, resume, offlineResult);
        
        for await (const chunk of stream) {
          dispatch(appendStreamText(chunk));
        }
        
        // Mark as AI enhanced
        dispatch(setResult({ ...offlineResult, isAIEnhanced: true }));
      }
      
      dispatch(setStatus('done'));
    } catch (err: any) {
      console.error('ATS Analysis Error:', err);
      dispatch(setError(err.message || 'Failed to complete ATS analysis'));
      dispatch(setStatus('error'));
    }
  }, [dispatch, resume, useAIReview, activeProvider]);

  const handleToggleAIReview = useCallback((enable: boolean) => {
    dispatch(toggleAIReview(enable));
  }, [dispatch]);

  return {
    result,
    status,
    error,
    streamedText,
    useAIReview,
    hasAIProvider,
    sectionIssueMap,
    runAnalysis,
    toggleAIReview: handleToggleAIReview,
  };
}
