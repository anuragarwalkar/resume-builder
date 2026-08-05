import { motion } from 'framer-motion';
import { Sparkles, Edit3 } from 'lucide-react';
import { useNewResumeAIModal } from '../../hooks/useNewResumeAIModal';
import { FuturisticAIAnimation } from './FuturisticAIAnimation';

export function NewResumeAIModal() {
  const { isOpen, showModal, isTransitioning, handleGenerateAI, handleManual } = useNewResumeAIModal();

  if (!isOpen || !showModal) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={handleManual}
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 32, filter: 'blur(10px)' }}
        animate={{ scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ scale: 0.96, opacity: 0, y: 16, filter: 'blur(6px)' }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-3xl shadow-[0_0_90px_rgba(99,102,241,0.28)] overflow-hidden flex flex-col p-6 sm:p-8"
      >
        {/* Decorative background gradients */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Futuristic Lottie-style Animation */}
        <div className="z-10 py-2">
          <FuturisticAIAnimation />
        </div>

        {isTransitioning ? (
          <div className="flex flex-col items-center justify-center py-6 z-10 space-y-5 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-bold bg-[var(--input-bg)] border border-cyan-500/40 text-cyan-500 dark:text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
              <Sparkles size={15} className="animate-spin text-cyan-400" />
              <span className="tracking-wider uppercase font-mono">Engaging Neural Architect...</span>
            </div>

            <p className="text-sm font-semibold bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 dark:from-cyan-400 dark:via-indigo-400 dark:to-fuchsia-400 animate-pulse text-center max-w-xs leading-relaxed">
              Calibrating prompt matrix & preparing layout canvas
            </p>

            {/* High-tech animated laser scan progress bar */}
            <div className="w-full max-w-xs h-2 rounded-full bg-[var(--input-bg)] overflow-hidden border border-[var(--border-color)] p-0.5 relative">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.9)]"
              />
            </div>
          </div>
        ) : (
          <>
            {/* Text Content */}
            <div className="text-center space-y-2 mb-8 z-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 dark:from-cyan-400 dark:via-indigo-400 dark:to-fuchsia-400 tracking-tight">
                Supercharge Your Resume
              </h2>
            </div>

            {/* Action Options */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 z-10">
              <button
                type="button"
                onClick={handleGenerateAI}
                className="group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm text-white overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:shadow-[0_0_35px_rgba(34,211,238,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <div className="absolute inset-0 w-full h-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <Sparkles size={18} className="text-cyan-300 group-hover:rotate-12 transition-transform duration-200" />
                <span>Generate from AI</span>
                <span className="ml-1 px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] uppercase font-mono tracking-wider">Recommended</span>
              </button>

              <button
                type="button"
                onClick={handleManual}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-[var(--text-secondary)] bg-[var(--input-bg)] hover:bg-[var(--hover-overlay)] border border-[var(--border-color)] hover:border-indigo-500/40 hover:text-[var(--text-primary)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer"
              >
                <Edit3 size={16} className="text-indigo-500 dark:text-indigo-400" />
                <span>Create Manually</span>
              </button>
            </div>

            <div className="mt-6 text-center z-10">
              <p className="text-[11px] text-[var(--text-muted)] font-mono opacity-80">
                Tip: You can switch between manual editing and AI assistance at any time from the toolbar.
              </p>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

