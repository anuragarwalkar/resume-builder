import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { formatResumeForATS } from '../services/atsFormatter';

export function useATSTextView() {
  const resume = useSelector((state: RootState) => state.resume.data);

  const atsText = useMemo(() => {
    return formatResumeForATS(resume);
  }, [resume]);

  return {
    atsText,
  };
}
