import { LoginModal } from '../auth/LoginModal';
import { ResumeSyncProvider } from '../providers/ResumeSyncProvider';
import { AppLayout } from './AppLayout';
import { useLoginModal } from '../../hooks/useLoginModal';

export function BuilderRoute({ themeMode, cycleTheme }: { themeMode: any; cycleTheme: any }) {
  const { showLoginModal, setShowLoginModal } = useLoginModal();
  return (
    <ResumeSyncProvider>
      <AppLayout themeMode={themeMode} cycleTheme={cycleTheme} />
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </ResumeSyncProvider>
  );
}
