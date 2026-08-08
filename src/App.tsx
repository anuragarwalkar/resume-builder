import { useTheme } from './hooks/useTheme';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAnalyticsPageView } from './hooks/useAnalyticsPageView';
import { UpdateToast } from './components/shared/UpdateToast';
import { PWAPrompt } from './components/shared/PWAPrompt';
import { PageTransition } from './components/shared/PageTransition';
import { useServiceWorkerUpdate } from './hooks/useServiceWorkerUpdate';
import { useWebMCP } from './hooks/useWebMCP';
import { useAIInitializer } from './hooks/useAIInitializer';
import { DeleteResumeModal } from './components/shared/DeleteResumeModal';
import { RenameResumeModal } from './components/shared/RenameResumeModal';

const BuilderRoute = lazy(() => 
  import('./components/layout/BuilderRoute').then(module => ({ 
    default: module.BuilderRoute 
  }))
);

const MarketingPage = lazy(() => 
  import('./components/home/HomePage').then(module => ({ 
    default: module.MarketingPage 
  }))
);

const DashboardPage = lazy(() => 
  import('./components/home/HomePage').then(module => ({ 
    default: module.DashboardPage 
  }))
);

const PublicResumeView = lazy(() => 
  import('./components/public/PublicResumeView').then(module => ({ 
    default: module.PublicResumeView 
  }))
);

function LoadingFallback() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--app-bg)]">
      <header className="h-16 border-b border-[var(--border-color)] bg-[var(--panel-bg)] flex items-center px-4 sm:px-6 lg:px-8 justify-between">
        <div className="w-32 h-8 bg-[var(--border-color)] rounded-lg animate-pulse opacity-50" />
        <div className="w-10 h-10 bg-[var(--border-color)] rounded-full animate-pulse opacity-50" />
      </header>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
        <div className="h-10 w-64 bg-[var(--border-color)] rounded-lg animate-pulse opacity-50 mb-10" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-40 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl animate-pulse opacity-50" />
          <div className="h-40 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl animate-pulse opacity-50 hidden sm:block" />
          <div className="h-40 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-2xl animate-pulse opacity-50 hidden lg:block" />
        </div>
      </main>
    </div>
  );
}

function App() {
  const { mode: themeMode, cycleTheme } = useTheme();
  const { needRefresh, updateApp, dismissUpdate } = useServiceWorkerUpdate();
  const location = useLocation();

  useAnalyticsPageView();
  useWebMCP();
  useAIInitializer();

  return (
    <>
      <Suspense fallback={<LoadingFallback />}>
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <MarketingPage />
                </PageTransition>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PageTransition>
                  <DashboardPage />
                </PageTransition>
              }
            />
            <Route path="/edit" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/edit/:id"
              element={
                <PageTransition>
                  <BuilderRoute themeMode={themeMode} cycleTheme={cycleTheme} />
                </PageTransition>
              }
            />
            <Route
              path="/s/:linkId"
              element={
                <PageTransition>
                  <PublicResumeView />
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <UpdateToast show={needRefresh} onUpdate={updateApp} onDismiss={dismissUpdate} />
      <PWAPrompt />
      <DeleteResumeModal />
      <RenameResumeModal />
    </>
  );
}

export default App;

