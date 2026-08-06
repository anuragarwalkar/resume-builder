import logger from '../utils/logger';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useCallback } from 'react';

// Check for updates every 60 minutes
const UPDATE_INTERVAL = 60 * 60 * 1000;

export function useServiceWorkerUpdate() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, r) {
      if (r) {
        // Run update check periodically
        setInterval(() => {
          if (!(!r.installing && navigator)) return;

          if ('connection' in navigator && !navigator.onLine) return;

          r.update().catch((err) => {
            logger.error('Failed to check for SW update:', err);
          });
        }, UPDATE_INTERVAL);
      }
    },
    onRegisterError(error) {
      logger.error('SW registration error', error);
    },
  });

  const updateApp = useCallback(() => {
    updateServiceWorker(true);
  }, [updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  return {
    needRefresh,
    updateApp,
    dismissUpdate,
  };
}
