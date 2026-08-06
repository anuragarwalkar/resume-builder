import logger from '../utils/logger';
import { useDispatch, useSelector } from 'react-redux';
import { loadResumeData } from '../store/resumeSlice';
import type { RootState } from '../store';
import type { ResumeData } from '../types/resume';
import { trackExport, trackImport } from '../services/analyticsService';

export function useJsonExportImport() {
  const dispatch = useDispatch();
  const resume = useSelector((state: RootState) => state.resume.data);

  const exportAsJson = () => {
    // We export the resume data as it's defined in the schema
    const dataStr = JSON.stringify(resume, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
    const baseName = resume.personal.name.replace(/\s+/g, '_') || 'resume';
    
    link.download = `${baseName}_v0.1_${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    trackExport('json');
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importFromJson = (file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content) as Partial<ResumeData>;
          
          if (parsed && typeof parsed === 'object') {
             // Strip publicLink so we don't accidentally copy the old resume's link to the new resume
             const { publicLink, ...safeData } = parsed;
             // We dispatch loadResumeData to merge it with defaults
             dispatch(loadResumeData(safeData));
             trackImport();
             resolve();
          } else {
            reject(new Error('Invalid JSON format'));
          }
        } catch (err) {
          logger.error('Failed to parse JSON', err);
          reject(err);
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  };

  return { exportAsJson, importFromJson };
}
