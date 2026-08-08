import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { ResumeDashboard } from '../HomePage';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { useResumeDashboard } from '../../../hooks/useResumeDashboard';

vi.mock('../../../hooks/useResumeDashboard', () => ({
  useResumeDashboard: vi.fn(),
}));

describe('ResumeDashboard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading skeleton when isListLoading is true', () => {
    vi.mocked(useResumeDashboard).mockReturnValue({
      resumes: [],
      isListLoading: true,
      isListFetching: false,
      isReloading: false,
      isListError: false,
      handleReload: vi.fn(),
      handleRename: vi.fn() as any,
      refetchResumes: vi.fn() as any,
      duplicateResume: vi.fn() as any,
      deleteResume: vi.fn() as any,
      isCreating: false,
      isDuplicating: null,
      isRenaming: false,
      isAnyActionInProgress: false,
      canCreate: false,
      handleCreate: vi.fn() as any,
    });

    renderWithProviders(<ResumeDashboard />);

    expect(screen.queryByText('Create New Resume')).not.toBeInTheDocument();
    expect(screen.queryByText('Reloading...')).not.toBeInTheDocument();
    expect(screen.queryByText(/Failed to load/i)).not.toBeInTheDocument();
  });

  it('displays "Failed to load. Click to reload" when isListError is true and calls handleReload on click', () => {
    const mockReload = vi.fn();
    vi.mocked(useResumeDashboard).mockReturnValue({
      resumes: [],
      isListLoading: false,
      isListFetching: false,
      isReloading: false,
      isListError: true,
      handleReload: mockReload,
      handleRename: vi.fn() as any,
      refetchResumes: vi.fn() as any,
      duplicateResume: vi.fn() as any,
      deleteResume: vi.fn() as any,
      isCreating: false,
      isDuplicating: null,
      isRenaming: false,
      isAnyActionInProgress: false,
      canCreate: true,
      handleCreate: vi.fn() as any,
    });

    renderWithProviders(<ResumeDashboard />);

    const retryButton = screen.getByText(/Failed to load/i).closest('button');
    expect(retryButton).toBeInTheDocument();
    expect(screen.getByText(/Click to reload/i)).toBeInTheDocument();

    fireEvent.click(retryButton!);
    expect(mockReload).toHaveBeenCalledTimes(1);
  });

  it('displays "Reloading..." spinner card when isReloading is true during retry', () => {
    vi.mocked(useResumeDashboard).mockReturnValue({
      resumes: [],
      isListLoading: false,
      isListFetching: true,
      isReloading: true,
      isListError: true,
      handleReload: vi.fn(),
      handleRename: vi.fn() as any,
      refetchResumes: vi.fn() as any,
      duplicateResume: vi.fn() as any,
      deleteResume: vi.fn() as any,
      isCreating: false,
      isDuplicating: null,
      isRenaming: false,
      isAnyActionInProgress: false,
      canCreate: true,
      handleCreate: vi.fn() as any,
    });

    renderWithProviders(<ResumeDashboard />);

    expect(screen.getByText('Reloading...')).toBeInTheDocument();
    expect(screen.queryByText(/Failed to load/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Create New Resume')).not.toBeInTheDocument();
  });

  it('renders resume list and "Create New Resume" button when loaded without error', () => {
    const mockCreate = vi.fn();
    vi.mocked(useResumeDashboard).mockReturnValue({
      resumes: [
        { id: 'res-1', title: 'Frontend Engineer Resume', updatedAt: 1710000000000, createdAt: 1710000000000 },
      ],
      isListLoading: false,
      isListFetching: false,
      isReloading: false,
      isListError: false,
      handleReload: vi.fn(),
      handleRename: vi.fn() as any,
      refetchResumes: vi.fn() as any,
      duplicateResume: vi.fn() as any,
      deleteResume: vi.fn() as any,
      isCreating: false,
      isDuplicating: null,
      isRenaming: false,
      isAnyActionInProgress: false,
      canCreate: true,
      handleCreate: mockCreate,
    });

    renderWithProviders(<ResumeDashboard />);

    expect(screen.getByText('Frontend Engineer Resume')).toBeInTheDocument();
    
    const createBtn = screen.getByText('Create New Resume').closest('button');
    expect(createBtn).toBeInTheDocument();
    
    fireEvent.click(createBtn!);
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });
});
