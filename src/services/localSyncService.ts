import { get, set, del } from 'idb-keyval';
import type { ResumeData } from '../types/resume';

const RESUME_KEY = 'local_resume_data';

export const localSyncService = {
  async saveLocalResume(data: ResumeData): Promise<void> {
    try {
      await set(RESUME_KEY, data);
    } catch (error) {
      console.error('Failed to save resume locally:', error);
      throw error;
    }
  },

  async loadLocalResume(): Promise<ResumeData | null> {
    try {
      const data = await get<ResumeData>(RESUME_KEY);
      return data || null;
    } catch (error) {
      console.error('Failed to load local resume:', error);
      return null;
    }
  },

  async clearLocalResume(): Promise<void> {
    try {
      await del(RESUME_KEY);
    } catch (error) {
      console.error('Failed to clear local resume:', error);
      throw error;
    }
  }
};
