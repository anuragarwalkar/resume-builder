import { useTheme } from './hooks/useTheme';
import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { useAnalyticsPageView } from './hooks/useAnalyticsPageView';

const PublicResumeView = lazy(() => 
  import('./components/public/PublicResumeView').then(module => ({ 
    default: module.PublicResumeView 
  }))
);

const BuilderRoute = lazy(() =>
  import('./components/layout/BuilderRoute').then(module => ({
    default: module.BuilderRoute
  }))
);

function App() {
  const { mode: themeMode, cycleTheme } = useTheme();
  
  useAnalyticsPageView();

  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-[var(--content-bg)]">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <Routes>
        <Route path="/" element={<BuilderRoute themeMode={themeMode} cycleTheme={cycleTheme} />} />
        <Route path="/s/:linkId" element={<PublicResumeView />} />
      </Routes>
    </Suspense>
  );
}

export default App;
