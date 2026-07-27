import { useDispatch, useSelector } from 'react-redux';
import { setTemplate } from '../store/resumeSlice';
import type { RootState } from '../store';
import type { ResumeTemplate } from '../types/resume';
import { TEMPLATES } from '../data/designOptions';
import { trackTemplateChange } from '../services/analyticsService';

export function useTemplateSelector() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  const selectTemplate = (templateId: ResumeTemplate) => {
    dispatch(setTemplate(templateId));
    trackTemplateChange(templateId);
  };

  const getPreviewData = (templateId: ResumeTemplate) => {
    return {
      ...resume,
      template: templateId,
    };
  };

  return {
    resume,
    templates: TEMPLATES,
    selectTemplate,
    getPreviewData,
  };
}
