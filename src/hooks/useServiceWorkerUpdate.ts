import { useRegisterSW } from 'virtual:pwa-register/react';
import { useCallback, useEffect, useState } from 'react';

// Check for updates every 60 minutes
const UPDATE_INTERVAL = 60 * 60 * 1000;

export function useServiceWorkerUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false);

  const { updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_swUrl, r) {
      if (r) {
        // Run update check periodically
        setInterval(() => {
          if (!(!r.installing && navigator)) return;

          if ('connection' in navigator && !navigator.onLine) return;

          r.update().catch((err) => {
            console.error('Failed to check for SW update:', err);
          });
        }, UPDATE_INTERVAL);
      }
    },
    onRegisterError(error) {
      console.error('SW registration error', error);
    },
  });

  useEffect(() => {
    // When the service worker updates in the background (autoUpdate),
    // this event fires. We then show the toast to the user to reload the page.
    const handleControllerChange = () => {
      setNeedRefresh(true);
    };

    navigator.serviceWorker?.addEventListener('controllerchange', handleControllerChange);
    return () => {
      navigator.serviceWorker?.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const updateApp = useCallback(() => {
    // In autoUpdate mode, the SW is already updated.
    // Use the plugin's updateServiceWorker(true) which safely reloads the page.
    updateServiceWorker(true);
  }, [updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  return {
    needRefresh,
    updateApp,
    dismissUpdate,
  };
}
