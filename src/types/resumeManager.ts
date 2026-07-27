export interface ResumeMeta {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  publicLink?: string;
}

export interface ResumeManagerState {
  resumes: ResumeMeta[];
  activeResumeId: string | null;
  isLoading: boolean;
}
