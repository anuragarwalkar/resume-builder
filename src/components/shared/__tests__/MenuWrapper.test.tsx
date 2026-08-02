import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MenuWrapper } from '../MenuWrapper';

describe('MenuWrapper', () => {
  it('does not render when isOpen is false', () => {
    const handleClose = vi.fn();
    render(
      <MenuWrapper isOpen={false} onClose={handleClose}>
        <div>Test Content</div>
      </MenuWrapper>
    );

    expect(screen.queryByText('Test Content')).not.toBeInTheDocument();
  });

  it('renders children when isOpen is true', () => {
    const handleClose = vi.fn();
    render(
      <MenuWrapper isOpen={true} onClose={handleClose}>
        <div>Test Content</div>
      </MenuWrapper>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });
});
