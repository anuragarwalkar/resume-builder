import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function useLoginModal() {
  const { user } = useAuth();
  
  const [showLoginModal, setShowLoginModal] = useState(() => {
    return !user && localStorage.getItem('hideLoginPopup') !== 'true';
  });

  return { showLoginModal, setShowLoginModal };
}
