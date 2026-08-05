import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { syncBuiltInProviders } from '../store/aiSlice';

/**
 * Container hook responsible for synchronizing built-in AI providers from environment variables
 * after Redux Persist rehydration finishes upon application startup.
 */
export function useAIInitializer() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(syncBuiltInProviders());
  }, [dispatch]);
}
