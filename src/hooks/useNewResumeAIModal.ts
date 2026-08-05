import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleNewResumeModal, toggleGenerateModal } from '../store/aiSlice';
import type { RootState } from '../store';

export function useNewResumeAIModal() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.ai.newResumeModalOpen);
  const [showModal, setShowModal] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowModal(false);
      setIsTransitioning(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowModal(true);
    }, 500);

    return () => clearTimeout(timer);
  }, [isOpen]);

  const handleGenerateAI = useCallback(() => {
    setIsTransitioning(true);
    setTimeout(() => {
      dispatch(toggleNewResumeModal(false));
      dispatch(toggleGenerateModal(true));
      setIsTransitioning(false);
    }, 500);
  }, [dispatch]);

  const handleManual = useCallback(() => {
    if (isTransitioning) return;
    dispatch(toggleNewResumeModal(false));
  }, [dispatch, isTransitioning]);

  return {
    isOpen,
    showModal,
    isTransitioning,
    handleGenerateAI,
    handleManual,
  };
}

