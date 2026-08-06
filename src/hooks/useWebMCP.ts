import logger from '../utils/logger';
import { useEffect } from 'react';
import { useStore } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useResumeManager } from './useResumeManager';
import { createWebMCPTools } from '../services/webmcpService';
import type { RootState } from '../store';

export function useWebMCP(): void {
  const store = useStore<RootState>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createResume, deleteResume, activeResumeId } = useResumeManager();

  useEffect(() => {
    // Feature detection for WebMCP API
    if (!('modelContext' in document)) {
      return;
    }

    try {
      const tools = createWebMCPTools(
        store,
        navigate,
        user?.uid,
        createResume,
        deleteResume,
        activeResumeId
      );

      // Register all tools with the browser
      tools.forEach((tool) => {
        document.modelContext?.registerTool(tool).catch(e => {
            logger.error(`WebMCP: Failed to register tool ${tool.name}`, e);
        });
      });
      
      logger.info(`WebMCP: Registered ${tools.length} tools for AI agent discovery.`);
    } catch (error) {
       logger.error('WebMCP: Failed to initialize tools.', error);
    }

  }, [store, navigate, user, createResume, deleteResume, activeResumeId]);
}
