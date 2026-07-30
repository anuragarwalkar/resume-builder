import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { loadGuestProfile } from '../services/guestProfileService';

export function useLoginModal() {
  const { user, loading } = useAuth();
  
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      setShowLoginModal(true);
    } else {
      setShowLoginModal(false);
    }
  }, [user, loading]);

  return { showLoginModal, setShowLoginModal };
}
