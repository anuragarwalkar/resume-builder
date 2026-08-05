export interface ResumeMeta {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  publicLink?: string;
}

export interface DeleteResumeModalState {
  isOpen: boolean;
  resumeId: string | null;
  resumeTitle: string;
  isDeleting: boolean;
  error: string | null;
}

export interface ResumeManagerState {
  resumes: ResumeMeta[];
  activeResumeId: string | null;
  isLoading: boolean;
  isCreating: boolean;
  isDuplicating: string | null;
  deleteModal: DeleteResumeModalState;
}
