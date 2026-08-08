import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { RenameResumeModal } from '../RenameResumeModal';
import { renderWithProviders } from '../../../test/renderWithProviders';

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-user-id', displayName: 'Test User', email: 'test@zapcv.dev' },
    loading: false,
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
  }),
}));

describe('RenameResumeModal', () => {
  it('does not render when renameModal is closed', () => {
    renderWithProviders(<RenameResumeModal />, {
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

    expect(screen.queryByText('Rename Resume')).not.toBeInTheDocument();
  });

  it('renders rename modal UI when open', () => {
    renderWithProviders(<RenameResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [{ id: 'res-1', title: 'Senior Dev Resume', createdAt: 1, updatedAt: 1 }],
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
            isOpen: true,
            resumeId: 'res-1',
            currentTitle: 'Senior Dev Resume',
            newTitle: 'Senior Dev Resume',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    expect(screen.getByText('Rename Resume')).toBeInTheDocument();
    expect(screen.getByLabelText('Resume name')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Senior Dev Resume')).toBeInTheDocument();
    expect(screen.getByText('Save Name')).toBeInTheDocument();
  });

  it('updates input value through store when typing', () => {
    renderWithProviders(<RenameResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [{ id: 'res-1', title: 'Senior Dev Resume', createdAt: 1, updatedAt: 1 }],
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
            isOpen: true,
            resumeId: 'res-1',
            currentTitle: 'Senior Dev Resume',
            newTitle: 'Senior Dev Resume',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    const input = screen.getByLabelText('Resume name') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Senior Dev Resume v2' } });

    expect(input.value).toBe('Senior Dev Resume v2');
  });

  it('shows validation error when trying to save an empty name', async () => {
    renderWithProviders(<RenameResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [{ id: 'res-1', title: 'Senior Dev Resume', createdAt: 1, updatedAt: 1 }],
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
            isOpen: true,
            resumeId: 'res-1',
            currentTitle: 'Senior Dev Resume',
            newTitle: 'Senior Dev Resume',
            isRenaming: false,
            error: null,
          },
        },
      },
    });

    const input = screen.getByLabelText('Resume name') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(screen.getByText('Save Name'));

    expect(await screen.findByText('Resume name cannot be empty.')).toBeInTheDocument();
  });

  it('renders renaming state with disabled controls', () => {
    renderWithProviders(<RenameResumeModal />, {
      preloadedState: {
        resumeManager: {
          resumes: [{ id: 'res-1', title: 'Senior Dev Resume', createdAt: 1, updatedAt: 1 }],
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
            isOpen: true,
            resumeId: 'res-1',
            currentTitle: 'Senior Dev Resume',
            newTitle: 'Senior Dev Resume Updated',
            isRenaming: true,
            error: null,
          },
        },
      },
    });

    expect(screen.getByText('Renaming Resume...')).toBeInTheDocument();
    expect(screen.getByText('Renaming...').closest('button')).toBeDisabled();
    expect(screen.getByText('Cancel')).toBeDisabled();
  });
});
