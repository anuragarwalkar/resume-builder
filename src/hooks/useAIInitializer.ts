import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { syncBuiltInProviders } from '../store/aiSlice';
import { initializeRemoteConfigProvider } from '../data/aiProviders';

/**
 * Container hook responsible for synchronizing built-in AI providers from environment variables
 * or Firebase Remote Config after Redux Persist rehydration finishes upon application startup.
 */
export function useAIInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await initializeRemoteConfigProvider();
      if (mounted) {
        dispatch(syncBuiltInProviders());
      }
    };
    init();
    
    return () => {
      mounted = false;
    };
  }, [dispatch]);
}

