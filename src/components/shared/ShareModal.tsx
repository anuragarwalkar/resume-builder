import { useState, useEffect } from 'react';
import { X, Check, Globe, Loader2, AlertCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { useCheckLinkAvailabilityQuery } from '../../store/resumeApi';
import { useAuth } from '../../context/AuthContext';
import { generateShortId } from '../../utils/shortId';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (customLink: string) => void;
  isSubmitting: boolean;
  currentLink?: string;
  onRemoveLink?: () => void;
}

export function ShareModal({ isOpen, onClose, onSubmit, isSubmitting, currentLink, onRemoveLink }: ShareModalProps) {
  const { user, signInWithGoogle } = useAuth();
  const [signingIn, setSigningIn] = useState(false);
  const [slug, setSlug] = useState('');
  const [debouncedSlug, setDebouncedSlug] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const userResumes = useSelector((state: RootState) => state.resumeManager.resumes);
  const activeResumeId = useSelector((state: RootState) => state.resumeManager.activeResumeId);

  // Set initial suggestion when modal opens or editing starts
  useEffect(() => {
    if (isOpen) {
      if (!currentLink || isEditing) {
        setSlug(generateShortId(8));
      } else {
        setSlug('');
      }
    }
  }, [isOpen, currentLink, isEditing]);

  // Debounce slug for API check
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSlug(slug);
    }, 500);
    return () => clearTimeout(handler);
  }, [slug]);

  // Check availability
  const { data: isAvailable, isFetching } = useCheckLinkAvailabilityQuery(debouncedSlug, {
    skip: debouncedSlug.length < 3,
  });

  if (!isOpen) return null;

  if (!user) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <div className="bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl flex flex-col w-full max-w-sm overflow-hidden p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
          
          <Globe size={48} className="mx-auto text-indigo-500/50 mb-4 mt-2" />
          <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Sign in to Share</h3>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            You need to sign in with your Google account to create and share a live public URL for your resume.
          </p>
          
          <button
            onClick={async () => {
              setSigningIn(true);
              try {
                await signInWithGoogle();
              } catch (e) {
                console.error('Sign-in failed:', e);
              } finally {
                setSigningIn(false);
              }
            }}
            disabled={signingIn}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-70"
          >
            {signingIn ? <Loader2 size={16} className="animate-spin" /> : null}
            {signingIn ? 'Signing in...' : 'Sign in with Google'}
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setSlug(val);
  };

  const isLengthValid = slug.length >= 3;
  const canSubmit = isLengthValid && isAvailable === true && !isFetching && !isSubmitting;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl flex flex-col w-full max-w-md overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)] bg-[var(--editor-bg)]">
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-indigo-400" />
            <h3 className="font-semibold text-[var(--text-primary)]">
              {currentLink ? 'Update Public Link' : 'Create Public Link'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6">
          {currentLink && (
            <div className={`p-4 rounded-lg bg-indigo-500/10 border border-indigo-500/20 ${(!currentLink || isEditing) ? 'mb-6' : ''}`}>
              <div className="mb-2">
                <label className="block text-xs font-medium text-indigo-400 uppercase tracking-wider">
                  Current Active Link
                </label>
              </div>
              <div className="flex flex-col gap-3">
                <div className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-md p-2">
                  <code className="block w-full text-sm text-[var(--text-primary)] select-all truncate">
                    {window.location.host}/s/{currentLink}
                  </code>
                </div>
                <div className="flex items-center justify-end gap-2 mt-1">
                  {!isEditing && (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-600 dark:text-indigo-300 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      {onRemoveLink && (
                        <button
                          onClick={onRemoveLink}
                          className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                        >
                          Unlink
                        </button>
                      )}
                    </>
                  )}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/s/${currentLink}`);
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-md transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}

          {(!currentLink || isEditing) && (
            <>
              <p className="text-sm text-[var(--text-secondary)] mb-4 leading-relaxed">
                {currentLink 
                  ? "We've generated a new short link for you. You can use it, or type your own custom vanity URL (like your name)."
                  : "We've generated a unique short link for your resume. You can use it, or edit it to create a custom vanity URL."}
              </p>
              
              <div className="mb-2">
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5 uppercase tracking-wider">
                  Your Public URL
                </label>
                <div className="flex rounded-lg overflow-hidden border border-[var(--border-color)] bg-[var(--editor-bg)] focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
                  <span className="flex items-center px-3 text-sm text-[var(--text-muted)] bg-[var(--sidebar-bg)] border-r border-[var(--border-color)] select-none">
                    {window.location.host}/s/
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={handleChange}
                    placeholder="your-name"
                    className="flex-1 bg-transparent px-3 py-2 text-sm text-[var(--text-primary)] outline-none"
                    autoFocus
                  />
                </div>
              </div>

              {/* Validation Feedback */}
              <div className="h-6 flex items-center text-xs">
                {!isLengthValid && slug.length > 0 && (
                  <span className="text-amber-500 flex items-center gap-1"><AlertCircle size={12}/> Must be at least 3 characters</span>
                )}
                {isLengthValid && isFetching && (
                  <span className="text-indigo-400 flex items-center gap-1"><Loader2 size={12} className="animate-spin"/> Checking availability...</span>
                )}
                {isLengthValid && !isFetching && debouncedSlug === slug && isAvailable === true && (
                  <span className="text-emerald-500 flex items-center gap-1"><Check size={12}/> Available!</span>
                )}
                {isLengthValid && !isFetching && debouncedSlug === slug && isAvailable === false && (
                  <span className="text-red-400 flex items-center gap-1"><AlertCircle size={12}/> This link is already taken</span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {(!currentLink || isEditing) ? (
          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[var(--border-color)] bg-[var(--editor-bg)]">
            <button
              onClick={() => {
                if (currentLink) setIsEditing(false);
                else onClose();
              }}
              className="px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => onSubmit(slug)}
              disabled={!canSubmit}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg shadow-md transition-all cursor-pointer"
            >
              {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
              {isSubmitting ? (currentLink ? 'Updating...' : 'Creating...') : (currentLink ? 'Update Link' : 'Create Link')}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-[var(--border-color)] bg-[var(--editor-bg)]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[var(--text-primary)] bg-[var(--hover-overlay)] hover:bg-[var(--border-color)] rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
