import logger from '../../utils/logger';
import { useState } from 'react';
import { Layers, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GuestProfileForm } from './GuestProfileForm';
import { loadGuestProfile } from '../../services/guestProfileService';

function GoogleLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

interface LoginModalProps {
  onClose: () => void;
}

export function LoginModal({ onClose }: LoginModalProps) {
  const { signInWithGoogle } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'login' | 'guest-profile'>('login');

  const handleSignIn = async () => {
    setSigningIn(true);
    setError('');
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      logger.error('Sign-in failed:', err);
      setError('Sign-in failed. Please try again.');
      setSigningIn(false);
    }
  };

  const handleSkip = async () => {
    localStorage.setItem('skipLoginModal', 'true');
    const profile = await loadGuestProfile();
    if (profile) {
      onClose();
    } else {
      setStep('guest-profile');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div 
        className="relative flex flex-col items-center gap-6 px-8 py-10 rounded-2xl border border-[var(--border-color)] max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        style={{
          background: 'var(--panel-bg)',
          boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4), 0 0 0 1px var(--border-color)',
        }}
      >
        {step === 'login' ? (
          <>
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
                }}
              >
                <Layers size={20} className="text-white" />
              </div>
              <div className="text-center">
                <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                  Save Your Progress
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                  Sign in to save your resume to the cloud, or skip to save it locally on this device.
                </p>
              </div>
            </div>

            <div className="w-full flex flex-col gap-3 mt-2">
              <button
                onClick={handleSignIn}
                disabled={signingIn}
                className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed border border-[var(--border-color)] hover:border-[#4285F4]/40 hover:bg-[#4285F4]/8 active:scale-[0.98]"
                style={{ color: 'var(--text-primary)', background: 'var(--input-bg)' }}
              >
                {signingIn ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <GoogleLogo size={20} />
                )}
                {signingIn ? 'Signing in…' : 'Sign in with Google'}
              </button>

              <button
                onClick={handleSkip}
                disabled={signingIn}
                className="w-full flex items-center justify-center px-5 py-3 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Skip for now
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 w-full mt-2">
                <AlertCircle size={14} className="text-red-400 shrink-0" />
                <span className="text-xs text-red-400">{error}</span>
              </div>
            )}
          </>
        ) : (
          <GuestProfileForm
            onComplete={onClose}
            onBack={() => setStep('login')}
          />
        )}
      </div>
    </div>
  );
}
