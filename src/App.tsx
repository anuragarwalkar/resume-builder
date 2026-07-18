import { LoginModal } from './components/auth/LoginModal';
import { useTheme } from './hooks/useTheme';
import { ResumeSyncProvider } from './components/providers/ResumeSyncProvider';
import { AppLayout } from './components/layout/AppLayout';
import { useLoginModal } from './hooks/useLoginModal';

function App() {
  const { mode: themeMode, cycleTheme } = useTheme();
  const { showLoginModal, setShowLoginModal } = useLoginModal();

  return (
    <ResumeSyncProvider>
      <AppLayout themeMode={themeMode} cycleTheme={cycleTheme} />
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </ResumeSyncProvider>
  );
}

export default App;
