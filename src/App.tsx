import { useTheme } from './hooks/useTheme';
import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { useAnalyticsPageView } from './hooks/useAnalyticsPageView';
import { BuilderRoute } from './components/layout/BuilderRoute';

import { DashboardPage, MarketingPage } from './components/home/HomePage';

const PublicResumeView = lazy(() => 
  import('./components/public/PublicResumeView').then(module => ({ 
    default: module.PublicResumeView 
  }))
);

function App() {
  const { mode: themeMode, cycleTheme } = useTheme();
  
  useAnalyticsPageView();

  return (
    <Routes>
      <Route path="/" element={<MarketingPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/edit" element={<BuilderRoute themeMode={themeMode} cycleTheme={cycleTheme} />} />
      <Route path="/edit/:id" element={<BuilderRoute themeMode={themeMode} cycleTheme={cycleTheme} />} />
      <Route path="/s/:linkId" element={
        <Suspense fallback={
          <div className="flex h-screen items-center justify-center bg-[var(--content-bg)]">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          <PublicResumeView />
        </Suspense>
      } />
    </Routes>
  );
}

export default App;

