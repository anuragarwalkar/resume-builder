import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from './AuthContext';
import { MemoryRouter } from 'react-router-dom';
import * as firebaseAuth from 'firebase/auth';

// Mock dependencies
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(),
  onAuthStateChanged: vi.fn((_auth, cb) => {
    // Initial call with no user
    cb(null);
    return () => {};
  }),
  signInWithPopup: vi.fn().mockResolvedValue({}),
  signOut: vi.fn().mockResolvedValue(undefined),
  GoogleAuthProvider: class {},
}));

vi.mock('../firebase/firebaseConfig', () => ({
  auth: {},
  googleProvider: {},
}));

vi.mock('../services/analyticsService', () => ({
  trackAuth: vi.fn(),
  setAnalyticsUserId: vi.fn(),
  setGuestUserProperties: vi.fn(),
}));

vi.mock('idb-keyval', () => ({
  clear: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../services/guestProfileService', () => ({
  loadGuestProfile: vi.fn().mockResolvedValue(null),
}));

vi.mock('../services/e2eMockService', () => ({
  isE2EMode: vi.fn().mockReturnValue(false),
  getE2EMockUser: vi.fn().mockReturnValue(null),
}));

const TestComponent = () => {
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div data-testid="user">{user ? user.uid : 'No user'}</div>
      <button onClick={signInWithGoogle}>Sign In</button>
      <button onClick={signOut}>Sign Out</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // mock window.location.href setter
    Object.defineProperty(window, 'location', {
      value: { href: '' },
      writable: true,
    });
  });

  it('throws error if useAuth is used outside provider', () => {
    // We expect a console error from React due to the thrown error, silence it for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => render(<TestComponent />)).toThrow('useAuth must be used within AuthProvider');
    
    consoleSpy.mockRestore();
  });

  it('renders loading state initially then resolves to no user', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MemoryRouter>
    );

    // Initial state after onAuthStateChanged fires immediately with null
    expect(await screen.findByText('No user')).toBeInTheDocument();
  });

  it('calls signInWithPopup when signInWithGoogle is called', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findByText('No user');
    
    const user = userEvent.setup();
    await user.click(screen.getByText('Sign In'));

    expect(firebaseAuth.signInWithPopup).toHaveBeenCalled();
  });

  it('calls firebase signOut and redirects when signOut is called', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findByText('No user');
    
    const user = userEvent.setup();
    await user.click(screen.getByText('Sign Out'));

    expect(firebaseAuth.signOut).toHaveBeenCalled();
    expect(window.location.href).toBe('/');
  });
});
