import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { DeleteResumeModal } from '../DeleteResumeModal';
import { renderWithProviders } from '../../../test/renderWithProviders';

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-user-id', displayName: 'Test User', email: 'test@zapcv.dev' },
    loading: false,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
  }),
}));

describe('DeleteResumeModal', () => {
  it('does not render anything when deleteModal is closed', () => {
    renderWithProviders(<DeleteResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [],
          activeResumeId: null,
          isLoading: false,
          isCreating: false,
          isDuplicating: null,
          deleteModal: {
            isOpen: false,
            resumeId: null,
            resumeTitle: '',
            isDeleting: false,
            error: null,
          },
          renameModal: {
            isOpen: false,
            resumeId: null,
            currentTitle: '',
            newTitle: '',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    expect(screen.queryByText('Delete Resume?')).not.toBeInTheDocument();
  });

  it('renders confirmation text and buttons when deleteModal is open', () => {
    renderWithProviders(<DeleteResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [],
          activeResumeId: null,
          isLoading: false,
          isCreating: false,
          isDuplicating: null,
          deleteModal: {
            isOpen: true,
            resumeId: 'res-1',
            resumeTitle: 'Senior Dev Resume',
            isDeleting: false,
            error: null,
          },
          renameModal: {
            isOpen: false,
            resumeId: null,
            currentTitle: '',
            newTitle: '',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    expect(screen.getByText('Delete Resume?')).toBeInTheDocument();
    expect(screen.getByText(/Senior Dev Resume/)).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Delete Resume')).toBeInTheDocument();
  });

  it('shows loading state and disables buttons when deletion is in progress', () => {
    renderWithProviders(<DeleteResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [],
          activeResumeId: null,
          isLoading: false,
          isCreating: false,
          isDuplicating: null,
          deleteModal: {
            isOpen: true,
            resumeId: 'res-1',
            resumeTitle: 'Senior Dev Resume',
            isDeleting: true,
            error: null,
          },
          renameModal: {
            isOpen: false,
            resumeId: null,
            currentTitle: '',
            newTitle: '',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    expect(screen.getByText('Deleting Resume...')).toBeInTheDocument();
    expect(screen.getByText('Deleting resume, please wait...')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeDisabled();
    expect(screen.getByText('Deleting...').closest('button')).toBeDisabled();
  });
});
