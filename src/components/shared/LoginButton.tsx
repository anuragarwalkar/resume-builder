import logger from '../../utils/logger';
import { useState, useRef, useEffect } from 'react';
import { LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

function GoogleLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.0 24.0 0 0 0 0 21.56l7.98-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

export function LoginButton() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      logger.error('Sign-in failed:', err);
    } finally {
      setSigningIn(false);
    }
  };

  const guestResumeName = useSelector((state: RootState) => state.resume.data.personal.name);
  const isGuestResumeCreated = useSelector((state: RootState) => state.resume.isGuestResumeCreated);
  const [guestProfileName, setGuestProfileName] = useState('');
  const [hasGuestProfile, setHasGuestProfile] = useState(false);
  
  useEffect(() => {
    const fetchProfile = () => {
      if (!user) {
        import('../../services/guestProfileService').then(({ loadGuestProfile }) => {
          loadGuestProfile().then(profile => {
            if (profile) {
              setHasGuestProfile(true);
              if (profile.name) {
                setGuestProfileName(profile.name);
              }
            } else {
              setHasGuestProfile(false);
              setGuestProfileName('');
            }
          });
        });
      }
    };
    
    fetchProfile();
    window.addEventListener('guest-profile-updated', fetchProfile);
    return () => window.removeEventListener('guest-profile-updated', fetchProfile);
  }, [user]);

  if (loading) {
    return (
      <div className="w-[84px] h-[34px] bg-[var(--hover-overlay)] animate-pulse rounded-lg border border-[var(--border-color)]"></div>
    );
  }

  // ─── Render Sign-in Button (if completely fresh) ───
  if (!user && !isGuestResumeCreated && !hasGuestProfile) {
    return (
      <button
        onClick={handleSignIn}
        disabled={signingIn}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border border-[var(--border-color)] hover:border-[#4285F4]/50 hover:bg-[#4285F4]/10 disabled:opacity-60"
        style={{ color: 'var(--text-primary)' }}
      >
        <GoogleLogo size={14} />
        <span className="hidden sm:inline">{signingIn ? 'Signing in…' : 'Sign in'}</span>
      </button>
    );
  }

  // ─── Render Avatar + Dropdown ───
  const isGuest = !user;
  
  const displayGuestName = (guestProfileName || guestResumeName || '').trim() || 'Guest User';
  
  const initials = isGuest 
    ? (displayGuestName === 'Guest User' ? 'G' : displayGuestName.charAt(0).toUpperCase())
    : (user.displayName || user.email || '?')
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const photoURL = user?.photoURL;
  const displayName = user?.displayName || (isGuest ? displayGuestName : 'User');
  const email = user?.email || (isGuest ? 'Not signed in' : '');

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen((p) => !p)}
        className="group flex items-center justify-center px-1.5 h-10 md:h-8 rounded-lg transition-all cursor-pointer border border-[var(--border-color)] hover:bg-[var(--hover-overlay)]"
      >
        {photoURL ? (
          <img
            src={photoURL}
            alt={displayName}
            className="w-6 h-6 rounded-full object-cover shrink-0"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
            style={{ background: '#6366f1' }}
          >
            {initials}
          </div>
        )}
        <ChevronDown size={12} className="text-[var(--text-muted)] shrink-0 ml-1.5" />
      </button>

      {dropdownOpen && (
        <div
          className="absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-[var(--border-color)] shadow-2xl z-[100] overflow-hidden"
          style={{ background: 'var(--panel-bg)' }}
        >
          {/* User info header */}
          <div className="px-3.5 py-3 border-b border-[var(--border-color)]">
            <div className="flex items-center gap-2.5">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ background: '#6366f1' }}
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {displayName}
                </p>
                {email && (
                  <p className="text-[10px] text-[var(--text-muted)] truncate">
                    {email}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-1.5">
            {isGuest ? (
              <>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    handleSignIn();
                  }}
                  disabled={signingIn}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] disabled:opacity-60"
                >
                  <GoogleLogo size={14} />
                  {signingIn ? 'Signing in…' : 'Sign in with Google'}
                </button>
                <div className="h-px bg-[var(--border-color)] my-1.5 mx-1" />
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    if (window.confirm('Are you sure you want to clear your guest session? All your local data, including your resume draft, will be permanently deleted.')) {
                      signOut();
                    }
                  }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                >
                  <LogOut size={13} />
                  Clear Data & Exit
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  signOut();
                }}
                className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
              >
                <LogOut size={13} />
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
