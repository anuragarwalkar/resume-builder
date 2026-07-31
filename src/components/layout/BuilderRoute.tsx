import { LoginModal } from '../auth/LoginModal';
import { ResumeSyncProvider } from '../providers/ResumeSyncProvider';
import { AppLayout } from './AppLayout';
import { useLoginModal } from '../../hooks/useLoginModal';

import { useParams } from 'react-router-dom';

export function BuilderRoute({ themeMode, cycleTheme }: { themeMode: any; cycleTheme: any }) {
  const { showLoginModal, setShowLoginModal } = useLoginModal();
  const { id } = useParams<{ id: string }>();

  return (
    <ResumeSyncProvider routeResumeId={id}>
      <AppLayout themeMode={themeMode} cycleTheme={cycleTheme} />
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
    </ResumeSyncProvider>
  );
}
