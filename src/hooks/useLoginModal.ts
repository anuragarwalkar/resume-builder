import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export function useLoginModal() {
  const { user, loading } = useAuth();
  
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!user && localStorage.getItem('skipLoginModal') !== 'true') {
      setShowLoginModal(true);
    } else {
      setShowLoginModal(false);
    }
  }, [user, loading]);

  return { showLoginModal, setShowLoginModal };
}
