import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X } from 'lucide-react';

interface UpdateToastProps {
  show: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
}

export function UpdateToast({ show, onUpdate, onDismiss }: UpdateToastProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--panel-bg)]/90 p-4 shadow-xl backdrop-blur-md sm:bottom-8 sm:right-8"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              A new version is available!
            </span>
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              <button
                onClick={onUpdate}
                className="group flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-light)]"
              >
                <RefreshCw size={14} className="transition-transform group-hover:rotate-180" />
                Refresh to Update
              </button>
              <button
                onClick={onDismiss}
                className="flex rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-overlay)] hover:text-[var(--text-primary)]"
                aria-label="Dismiss update notification"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
