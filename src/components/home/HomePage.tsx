import { Link, useNavigate } from 'react-router-dom';
import { HomeNavbar } from './HomeNavbar';
import { HomeFooter } from './HomeFooter';
import { Sparkles, FileText, Globe, LayoutTemplate, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useResumeManager } from '../../hooks/useResumeManager';
import { useEffect, useState } from 'react';

export function HomePage() {
  const { user, loading: authLoading } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-[var(--app-bg)] selection:bg-indigo-500/30">
      <HomeNavbar />
      
      <main className="flex-1 flex flex-col">
        {authLoading ? (
          <DashboardSkeleton />
        ) : user ? (
          <ResumeDashboard />
        ) : (
          <MarketingHero />
        )}
      </main>

      <HomeFooter />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <section className="px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full max-w-7xl mx-auto">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Your Resumes</h2>
        <p className="text-[var(--text-secondary)] mt-2">Manage and edit your saved resumes.</p>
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

function MarketingHero() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-32 sm:pb-24 overflow-hidden flex-1 flex flex-col justify-center">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-[120px] mix-blend-screen" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8">
            <Sparkles size={16} />
            <span>AI-Powered Resume Builder</span>
          </div>
          
          <h1 className="text-5xl sm:text-7xl font-extrabold text-[var(--text-primary)] tracking-tight mb-8 leading-tight">
            Build Your Engineering <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Identity</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-10 leading-relaxed">
            Craft a stunning resume, export it as a pixel-perfect PDF, or deploy it instantly as a dark-themed web portfolio. Powered by local and cloud AI models.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/edit/default"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
            >
              Start Building Free
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 sm:px-6 lg:px-8 py-24 bg-[var(--panel-bg)] border-y border-[var(--border-color)] relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[var(--text-primary)] mb-4">Three Modes. Complete Control.</h2>
            <p className="text-[var(--text-secondary)] max-w-2xl mx-auto">
              zapCV is designed to adapt to your needs, whether you are actively editing, preparing for a printout, or sharing your profile online.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<LayoutTemplate size={24} className="text-indigo-400" />}
              title="Split-pane Editor"
              description="A highly productive dark-themed sidebar editor with a live auto-updating A4 preview. See changes instantly as you type."
            />
            <FeatureCard 
              icon={<FileText size={24} className="text-violet-400" />}
              title="Pixel-Perfect PDF"
              description="Export your resume as a clean, professional A4 PDF. Choose from multiple layout formats, theme colors, and modern fonts."
            />
            <FeatureCard 
              icon={<Globe size={24} className="text-emerald-400" />}
              title="Deployable Portfolio"
              description="Transform your resume into a stunning, responsive web portfolio with one click. Features dynamic timelines and smooth animations."
            />
          </div>
        </div>
      </section>
    </>
  );
}

function ResumeDashboard() {
  const { resumes, loadResumeList, createResume, deleteResume } = useResumeManager();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    loadResumeList().finally(() => {
      if (mounted) setIsLoading(false);
    });
    return () => { mounted = false; };
  }, [loadResumeList]);

  const handleCreate = async () => {
    const newId = await createResume('New Resume');
    if (newId) {
      navigate(`/edit/${newId}`);
    }
  };

  if (isLoading) return <DashboardSkeleton />;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-16 flex-1 w-full max-w-7xl mx-auto">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Your Resumes</h2>
        <p className="text-[var(--text-secondary)] mt-2">Manage and edit your saved resumes.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => (
              <Link 
                key={resume.id} 
                to={`/edit/${resume.id}`}
                className="flex flex-col gap-4 p-6 rounded-2xl bg-[var(--panel-bg)] border border-[var(--border-color)] hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10 transition-all group h-[160px] relative"
              >
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-[var(--app-bg)] border border-[var(--border-color)] flex items-center justify-center group-hover:bg-indigo-500/10 transition-colors">
                    <FileText size={24} className="text-[var(--text-primary)] group-hover:text-indigo-400 transition-colors" />
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      deleteResume(resume.id);
                    }}
                    className="p-2 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title="Delete Resume"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)] truncate">{resume.title || 'Untitled Resume'}</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Last updated: {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))}

            {resumes.length < 3 && (
              <button
                onClick={handleCreate}
                className="flex flex-col items-center justify-center gap-4 p-6 rounded-2xl border-2 border-dashed border-[var(--border-color)] hover:border-indigo-500/50 hover:bg-[var(--panel-bg)] transition-all group cursor-pointer h-full min-h-[160px]"
              >
                <div className="w-12 h-12 rounded-xl bg-[var(--panel-bg)] border border-[var(--border-color)] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus size={24} className="text-[var(--text-secondary)] group-hover:text-indigo-400 transition-colors" />
                </div>
                <span className="font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">Create New Resume</span>
              </button>
            )}
      </div>
    </section>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl bg-[var(--app-bg)] border border-[var(--border-color)] hover:border-indigo-500/30 transition-colors group">
      <div className="w-12 h-12 rounded-xl bg-[var(--panel-bg)] border border-[var(--border-color)] flex items-center justify-center group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="text-[var(--text-secondary)] leading-relaxed">
        {description}
      </p>
    </div>
  );
}
