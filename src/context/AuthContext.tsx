import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/firebaseConfig';
import { trackAuth, setAnalyticsUserId, setGuestUserProperties } from '../services/analyticsService';
import { loadGuestProfile } from '../services/guestProfileService';

import { isE2EMode, getE2EMockUser } from '../services/e2eMockService';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (isE2EMode()) {
      const mockUser = getE2EMockUser();
      setUser(mockUser);
      setLoading(false);
      setAnalyticsUserId(mockUser ? mockUser.uid : null);
      return () => {};
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      setAnalyticsUserId(firebaseUser ? firebaseUser.uid : null);
      
      if (!firebaseUser) {
        const guestProfile = await loadGuestProfile();
        if (guestProfile) {
          setGuestUserProperties(guestProfile);
        }
      }
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    trackAuth('login');
  };

  const signOut = async () => {
    // Immediately navigate to home page to prevent UI flashing (e.g. login popup on dashboard)
    navigate('/', { replace: true });

    await firebaseSignOut(auth);
    trackAuth('logout');
    
    // Clear all storage for a completely fresh start
    localStorage.clear();
    sessionStorage.clear();
    
    const { clear: clearIdb } = await import('idb-keyval');
    await clearIdb();
    
    // Force a full page reload to clear all in-memory Redux state
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
