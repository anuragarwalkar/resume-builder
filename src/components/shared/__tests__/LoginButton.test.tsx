import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { LoginButton } from '../LoginButton';
import { useAuth } from '../../../context/AuthContext';

vi.mock('../../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../services/guestProfileService', () => ({
  loadGuestProfile: vi.fn().mockResolvedValue(null),
}));

describe('LoginButton', () => {
  it('renders sign in button for unauthenticated users', () => {
    (useAuth as any).mockReturnValue({
      user: null,
      loading: false,
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
    });

    renderWithProviders(<LoginButton />);
    expect(screen.getByText('Sign in')).toBeDefined();
  });

  it('calls signInWithGoogle on click', () => {
    const signInWithGoogle = vi.fn();
    (useAuth as any).mockReturnValue({
      user: null,
      loading: false,
      signInWithGoogle,
      signOut: vi.fn(),
    });

    renderWithProviders(<LoginButton />);
    fireEvent.click(screen.getByText('Sign in'));
    expect(signInWithGoogle).toHaveBeenCalled();
  });

  it('renders dropdown and sign out for authenticated users', () => {
    (useAuth as any).mockReturnValue({
      user: {
        uid: '123',
        displayName: 'Test User',
        email: 'test@example.com',
        photoURL: ''
      },
      loading: false,
      signInWithGoogle: vi.fn(),
      signOut: vi.fn(),
    });

    renderWithProviders(<LoginButton />);
    
    // Initial avatar with initials 'TU' for Test User
    expect(screen.getByText('TU')).toBeDefined();

    // Click avatar to open dropdown
    fireEvent.click(screen.getByText('TU'));
    
    expect(screen.getByText('Test User')).toBeDefined();
    expect(screen.getByText('Sign out')).toBeDefined();
  });
});
