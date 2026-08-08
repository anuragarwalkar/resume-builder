import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResumeCardMenu } from '../ResumeCardMenu';

describe('ResumeCardMenu', () => {
  it('renders menu button and opens dropdown on click', () => {
    const onRename = vi.fn();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    
    render(
      <ResumeCardMenu
        resumeId="res-123"
        resumeTitle="Frontend Engineer Resume"
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />
    );

    const toggleButton = screen.getByTitle('More actions');
    expect(toggleButton).not.toBeDisabled();

    // Menu should be hidden initially
    expect(screen.queryByText('Duplicate')).not.toBeInTheDocument();

    // Click to open menu
    fireEvent.click(toggleButton);
    expect(screen.getByText('Rename')).toBeInTheDocument();
    expect(screen.getByText('Duplicate')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('calls onRename with resume id and title when rename is clicked', () => {
    const onRename = vi.fn();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();

    render(
      <ResumeCardMenu
        resumeId="res-123"
        resumeTitle="Frontend Engineer Resume"
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />
    );

    fireEvent.click(screen.getByTitle('More actions'));
    fireEvent.click(screen.getByText('Rename'));

    expect(onRename).toHaveBeenCalledTimes(1);
    expect(onRename).toHaveBeenCalledWith('res-123', 'Frontend Engineer Resume');
  });

  it('is disabled when disabled prop is true and does not open menu', () => {
    const onRename = vi.fn();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    
    render(
      <ResumeCardMenu
        resumeId="res-123"
        resumeTitle="Frontend Engineer Resume"
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        disabled={true}
      />
    );

    const toggleButton = screen.getByTitle('More actions');
    expect(toggleButton).toBeDisabled();

    // Attempting to click when disabled should not display dropdown options
    fireEvent.click(toggleButton);
    expect(screen.queryByText('Duplicate')).not.toBeInTheDocument();
  });
});
