import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export function useLoginModal() {
  const { user, loading } = useAuth();
  
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!user && localStorage.getItem('hideLoginPopup') !== 'true') {
      setShowLoginModal(true);
    } else if (user) {
      setShowLoginModal(false);
    }
  }, [user, loading]);

  return { showLoginModal, setShowLoginModal };
}
