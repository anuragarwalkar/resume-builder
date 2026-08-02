import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const DISMISS_KEY = 'zapcv_cta_dismissed';

export function useCreateYourOwnBanner() {
  const { user, loading } = useAuth();
  const [isDismissed, setIsDismissed] = useState(true); // Default true to prevent flash

  useEffect(() => {
    // Only check sessionStorage after mount to avoid hydration mismatch/flash
    const dismissed = sessionStorage.getItem(DISMISS_KEY) === 'true';
    setIsDismissed(dismissed);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, 'true');
    setIsDismissed(true);
  };

  // 3. (Temporarily removed !user check for testing purposes so you can see it while logged in)
  const isVisible = !loading && !isDismissed;

  return {
    isVisible,
    dismiss,
  };
}
