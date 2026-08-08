import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HomeNavbar } from './HomeNavbar';
import { HomeFooter } from './HomeFooter';
import { Sparkles, FileText, Globe, LayoutTemplate, Plus, RefreshCw, Loader2 } from 'lucide-react';
import { ResumeCardMenu } from './ResumeCardMenu';
import { useAuth } from '../../context/AuthContext';
import { useResumeDashboard } from '../../hooks/useResumeDashboard';
import { useTypewriter } from '../../hooks/useTypewriter';
import { useCursorGlow } from '../../hooks/useCursorGlow';
import { useEffect, useState } from 'react';
import { LoginModal } from '../auth/LoginModal';

import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

export function MarketingPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const isGuestResumeCreated = useSelector((state: RootState) => state.resume.isGuestResumeCreated);
  const [checkingGuest, setCheckingGuest] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (user || isGuestResumeCreated) {
      navigate('/dashboard', { replace: true });
      return;
    }
    
    // Also check if they filled out the guest profile form
    import('../../services/guestProfileService').then(({ loadGuestProfile }) => {
      loadGuestProfile().then(profile => {
        if (profile) {
          navigate('/dashboard', { replace: true });
        } else {
          setCheckingGuest(false);
        }
      });
    });
  }, [user, loading, isGuestResumeCreated, navigate]);

  if (loading || checkingGuest || user || isGuestResumeCreated) {
    return (
      <div className="flex flex-col min-h-screen bg-[var(--app-bg)] selection:bg-indigo-500/30">
        <HomeNavbar />
        <main className="flex-1 flex flex-col">
          <DashboardSkeleton showTitle={false} />
        </main>
        <HomeFooter />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[var(--app-bg)] selection:bg-indigo-500/30">
      <HomeNavbar />
      <main className="flex-1 flex flex-col">
        <MarketingHero onGetStarted={() => navigate('/dashboard?login=true')} />
      </main>
      <HomeFooter />
    </div>
  );
}

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (searchParams.get('login') === 'true' && !user) {
      setShowLoginModal(true);
      // Remove the parameter from the URL after reading it
      setSearchParams({});
      return;
    }

    if (!user) {
      import('../../services/guestProfileService').then(({ loadGuestProfile }) => {
        loadGuestProfile().then(profile => {
          if (!profile) {
            setShowLoginModal(true);
          }
        });
      });
    }
  }, [searchParams, user, authLoading, setSearchParams]);

  return (
    <div className="flex flex-col min-h-screen bg-[var(--app-bg)] selection:bg-indigo-500/30">
      <HomeNavbar />
      
      <main className="flex-1 flex flex-col">
        {authLoading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <ResumeDashboard />
            {showLoginModal && !user && <LoginModal onClose={() => setShowLoginModal(false)} />}
          </>
        )}
      </main>

      <HomeFooter />
    </div>
  );
}

function DashboardSkeleton({ showTitle = true }: { showTitle?: boolean }) {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full max-w-7xl mx-auto">
      <div className="mb-10">
        {showTitle ? (
          <>
            <h2 className="text-3xl font-bold text-[var(--text-primary)]">Your Resumes</h2>
            <p className="text-[var(--text-secondary)] mt-2">Manage and edit your saved resumes.</p>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="h-9 w-48 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-lg animate-pulse"></div>
            <div className="h-5 w-72 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-lg animate-pulse"></div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex flex-col gap-4 p-6 rounded-2xl bg-[var(--panel-bg)] border border-[var(--border-color)] animate-pulse h-[160px]">
            <div className="w-12 h-12 rounded-xl bg-[var(--app-bg)] border border-[var(--border-color)]"></div>
            <div>
              <div className="h-5 bg-[var(--app-bg)] rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-[var(--app-bg)] rounded w-1/3"></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const ROTATING_WORDS = [
  'Designed by AI',
  'Crafted in Seconds',
  'Built to Impress',
  'Ready to Deploy',
  'Tailored for You',
];

function MarketingHero({ onGetStarted }: { onGetStarted: () => void }) {
  const { text } = useTypewriter({ words: ROTATING_WORDS, typeSpeed: 70, deleteSpeed: 40, pauseAfterType: 2200 });
  const { containerRef, handlers, glowStyle } = useCursorGlow(600, 'rgba(99, 102, 241, 0.06)');

  return (
    <>
      {/* Hero Section */}
      <section
        ref={containerRef as React.RefObject<HTMLElement>}
        {...handlers}
        className="relative px-4 sm:px-6 lg:px-8 pt-28 pb-20 sm:pt-36 sm:pb-28 overflow-hidden flex-1 flex flex-col justify-center"
      >
        {/* Cursor glow */}
        <div style={glowStyle} />

        {/* Animated grid background */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />

        {/* Floating orbs */}
        <div className="absolute top-[15%] left-[10%] w-72 h-72 bg-indigo-500/15 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-[10%] right-[8%] w-96 h-96 bg-violet-500/10 rounded-full blur-[120px] animate-pulse pointer-events-none" style={{ animationDelay: '1s' }} />
        <div className="absolute top-[40%] right-[25%] w-48 h-48 bg-cyan-400/8 rounded-full blur-[80px] animate-pulse pointer-events-none" style={{ animationDelay: '2s' }} />

        {/* Radial vignette overlay */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, var(--app-bg) 100%)',
        }} />

        <div className="relative max-w-5xl mx-auto text-center z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-10 border border-indigo-500/20" style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(139, 92, 246, 0.08))',
            color: '#a5b4fc',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.1)',
          }}>
            <Sparkles size={14} />
            <span>Free &amp; Open to All</span>
          </div>
          
          {/* Headline */}
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight mb-8 leading-[1.05] flex flex-col items-center justify-start min-h-[220px] sm:min-h-[260px] lg:min-h-[240px]" style={{ color: 'var(--text-primary)' }}>
            <span className="text-center">Your Winning Resume,</span>
            <span className="text-transparent bg-clip-text inline-block text-center mt-2 sm:mt-4" style={{
              backgroundImage: 'linear-gradient(135deg, #818cf8, #a78bfa, #c084fc, #818cf8)',
              backgroundSize: '300% 100%',
              animation: 'shimmer 6s linear infinite',
            }}>
              {text}
              <span className="typewriter-cursor" />
            </span>
          </h1>
          
          {/* Subheading */}
          <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-12 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Create resumes that get interviews. Powered by AI, designed for humans. Export to PDF or deploy as a live portfolio — all in one place.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="group relative w-full sm:w-auto px-10 py-4 rounded-2xl text-white font-bold text-lg transition-all active:scale-95 overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                boxShadow: '0 0 30px rgba(99, 102, 241, 0.3), 0 4px 20px rgba(99, 102, 241, 0.2)',
              }}
            >
              <span className="relative z-10">Get Started — It's Free</span>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 sm:gap-12 mt-16">
            <StatItem value="100%" label="Free Forever" />
            <div className="w-px h-8 bg-[var(--border-color)]" />
            <StatItem value="AI" label="Powered" />
            <div className="w-px h-8 bg-[var(--border-color)]" />
            <StatItem value="PDF" label="& Portfolio" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-28 overflow-hidden border-y border-[var(--border-color)]" style={{
        background: 'var(--panel-bg)',
      }}>
        {/* Section grid bg */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `
            linear-gradient(rgba(99, 102, 241, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }} />

        <div className="relative max-w-7xl mx-auto z-10">
          <div className="text-center mb-20">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-4" style={{ color: '#818cf8' }}>
              Everything You Need
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5" style={{ color: 'var(--text-primary)' }}>
              One Tool. Three Outputs.
            </h2>
            <p className="max-w-xl mx-auto text-base" style={{ color: 'var(--text-secondary)' }}>
              Write once, publish everywhere. zapCV transforms your data into a resume, PDF, and portfolio — instantly.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <FuturisticCard 
              icon={<LayoutTemplate size={24} />}
              accentColor="#818cf8"
              title="Live Split Editor"
              description="Dark-themed sidebar with a real-time A4 preview. Every keystroke updates instantly — no save button needed."
            />
            <FuturisticCard 
              icon={<FileText size={24} />}
              accentColor="#a78bfa"
              title="Pixel-Perfect PDF"
              description="Multiple professional templates. Choose your theme, font, and layout — then export a crisp, ATS-friendly PDF."
            />
            <FuturisticCard 
              icon={<Globe size={24} />}
              accentColor="#22d3ee"
              title="Live Portfolio"
              description="Deploy a stunning dark-themed web portfolio with dynamic timelines, skill bars, and smooth scroll animations."
            />
          </div>
        </div>
      </section>

      {/* AI-powered section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-24 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-8 border border-violet-500/20" style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(192, 132, 252, 0.08))',
            color: '#c4b5fd',
          }}>
            <Sparkles size={14} />
            <span>AI Integration</span>
          </div>
          
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-6" style={{ color: 'var(--text-primary)' }}>
            Let AI Write Your{' '}
            <span className="text-transparent bg-clip-text" style={{
              backgroundImage: 'linear-gradient(135deg, #a78bfa, #c084fc)',
            }}>
              Best Version
            </span>
          </h2>
          <p className="text-base sm:text-lg max-w-2xl mx-auto mb-12" style={{ color: 'var(--text-secondary)' }}>
            Connect OpenAI, Anthropic, Google, or run Ollama locally. Generate tailored resumes, optimize bullet points, and score against job descriptions — all from your browser.
          </p>
          
          <div className="grid sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            <AIProviderPill label="OpenAI" />
            <AIProviderPill label="Anthropic" />
            <AIProviderPill label="Google AI" />
            <AIProviderPill label="Ollama" />
          </div>
        </div>
      </section>
    </>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</div>
      <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  );
}

function FuturisticCard({ icon, accentColor, title, description }: { icon: React.ReactNode; accentColor: string; title: string; description: string }) {
  return (
    <div className="group relative p-6 rounded-2xl border border-[var(--border-color)] hover:border-transparent transition-all duration-300 overflow-hidden" style={{
      background: 'var(--app-bg)',
    }}>
      {/* Hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl" style={{
        background: `radial-gradient(400px circle at 50% 0%, ${accentColor}10, transparent 70%)`,
        border: `1px solid ${accentColor}30`,
        borderRadius: 'inherit',
      }} />

      <div className="relative z-10">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110" style={{
          background: `${accentColor}12`,
          color: accentColor,
          border: `1px solid ${accentColor}20`,
        }}>
          {icon}
        </div>
        <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      </div>
    </div>
  );
}

function AIProviderPill({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[var(--border-color)] text-sm font-medium transition-colors hover:border-violet-500/30 hover:bg-violet-500/5 cursor-default" style={{
      background: 'var(--panel-bg)',
      color: 'var(--text-secondary)',
    }}>
      {label}
    </div>
  );
}

export function ResumeDashboard() {
  const {
    resumes,
    isListLoading,
    isReloading,
    isListError,
    handleReload,
    handleRename,
    duplicateResume,
    deleteResume,
    isCreating,
    isDuplicating,
    isAnyActionInProgress,
    canCreate,
    handleCreate,
  } = useResumeDashboard();

  if (isListLoading) return <DashboardSkeleton />;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full max-w-7xl mx-auto">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Your Resumes</h2>
        <p className="text-[var(--text-secondary)] mt-2">Manage and edit your saved resumes.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => {
              const isThisDuplicating = isDuplicating === resume.id;
              return (
                <Link 
                  key={resume.id} 
                  to={isAnyActionInProgress ? '#' : `/edit/${resume.id}`}
                  onClick={(e) => {
                    if (isAnyActionInProgress) e.preventDefault();
                  }}
                  className={`flex flex-col gap-4 p-6 rounded-2xl bg-[var(--panel-bg)] border transition-all group h-[160px] relative ${
                    isThisDuplicating
                      ? 'border-indigo-500/60 shadow-lg shadow-indigo-500/10 opacity-80 pointer-events-none'
                      : isAnyActionInProgress
                      ? 'border-[var(--border-color)] opacity-60 pointer-events-none'
                      : 'border-[var(--border-color)] hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded-xl bg-[var(--app-bg)] border border-[var(--border-color)] flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
                      {isThisDuplicating ? (
                        <Loader2 size={24} className="text-indigo-400 animate-spin" />
                      ) : (
                        <FileText size={24} className="text-[var(--text-primary)] group-hover:text-indigo-400 transition-colors" />
                      )}
                    </div>
                    <ResumeCardMenu
                      resumeId={resume.id}
                      resumeTitle={resume.title || 'Untitled Resume'}
                      onRename={handleRename}
                      onDuplicate={duplicateResume}
                      onDelete={deleteResume}
                      disabled={isAnyActionInProgress}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">{resume.title || 'Untitled Resume'}</h3>
                    {isThisDuplicating ? (
                      <p className="text-sm font-medium text-indigo-400 mt-1 flex items-center gap-2 animate-pulse">
                        <span>Duplicating resume...</span>
                      </p>
                    ) : (
                      <p className="text-sm text-[var(--text-secondary)] mt-1">
                        Last updated: {new Date(resume.updatedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}

            {isReloading ? (
              <div className="flex flex-col items-center justify-center gap-4 p-6 rounded-2xl border-2 border-dashed border-indigo-500/40 bg-indigo-500/5 transition-all h-full min-h-[160px] cursor-wait">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center scale-110">
                  <Loader2 size={24} className="text-indigo-400 animate-spin" />
                </div>
                <div className="text-center">
                  <span className="font-semibold text-indigo-400 block">Reloading...</span>
                </div>
              </div>
            ) : isListError ? (
              <button
                onClick={handleReload}
                className="flex flex-col items-center justify-center gap-4 p-6 rounded-2xl border-2 border-dashed border-red-500/30 hover:border-red-500/50 hover:bg-red-500/5 transition-all group cursor-pointer h-full min-h-[160px]"
              >
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <RefreshCw size={24} className="text-red-500 group-hover:text-red-400 transition-colors" />
                </div>
                <span className="font-semibold text-red-500 group-hover:text-red-400 text-center">Failed to load.<br/>Click to reload</span>
              </button>
            ) : canCreate && (
              <button
                type="button"
                onClick={handleCreate}
                disabled={isAnyActionInProgress}
                className={`flex flex-col items-center justify-center gap-4 p-6 rounded-2xl border-2 border-dashed border-[var(--border-color)] transition-all group h-full min-h-[160px] ${
                  isCreating
                    ? 'bg-indigo-500/5 border-indigo-500/40 cursor-wait'
                    : isAnyActionInProgress
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:border-indigo-500/50 hover:bg-[var(--panel-bg)] cursor-pointer'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl bg-[var(--panel-bg)] border border-[var(--border-color)] flex items-center justify-center transition-transform ${
                  isCreating ? 'scale-110 bg-indigo-500/10 border-indigo-500/30' : 'group-hover:scale-110'
                }`}>
                  {isCreating ? (
                    <Loader2 size={24} className="text-indigo-400 animate-spin" />
                  ) : (
                    <Plus size={24} className="text-[var(--text-secondary)] group-hover:text-indigo-400 transition-colors" />
                  )}
                </div>
                <div className="text-center">
                  <span className={`font-semibold transition-colors block ${
                    isCreating ? 'text-indigo-400' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                  }`}>
                    {isCreating ? 'Creating resume...' : 'Create New Resume'}
                  </span>
                  {isCreating && (
                    <span className="text-xs text-[var(--text-muted)] mt-1 block animate-pulse">
                      Setting up your resume document...
                    </span>
                  )}
                </div>
              </button>
            )}
      </div>
    </section>
  );
}
