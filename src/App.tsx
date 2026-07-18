import { LoginModal } from './components/auth/LoginModal';
import { useTheme } from './hooks/useTheme';
import { ResumeSyncProvider } from './components/providers/ResumeSyncProvider';
import { AppLayout } from './components/layout/AppLayout';
import { useLoginModal } from './hooks/useLoginModal';
import { Routes, Route } from 'react-router-dom';
import { PublicResumeView } from './components/public/PublicResumeView';

function BuilderRoute({ themeMode, cycleTheme }: { themeMode: any; cycleTheme: any }) {
  const { showLoginModal, setShowLoginModal } = useLoginModal();
  return (
    <ResumeSyncProvider>
      <AppLayout themeMode={themeMode} cycleTheme={cycleTheme} />
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </ResumeSyncProvider>
  );
}

function App() {
  const { mode: themeMode, cycleTheme } = useTheme();

  return (
    <Routes>
      <Route path="/" element={<BuilderRoute themeMode={themeMode} cycleTheme={cycleTheme} />} />
      <Route path="/p/:linkId" element={<PublicResumeView />} />
    </Routes>
  );
}

export default App;
