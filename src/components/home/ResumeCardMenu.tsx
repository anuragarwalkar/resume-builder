import { MoreVertical, Copy, Pencil, Trash2 } from 'lucide-react';
import { useResumeCardMenu } from '../../hooks/useResumeCardMenu';
import { AnimatePresence, motion } from 'framer-motion';

interface ResumeCardMenuProps {
  resumeId: string;
  resumeTitle: string;
  disabled?: boolean;
  onRename: (id: string, title: string) => void;
  onDuplicate: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function ResumeCardMenu(props: ResumeCardMenuProps) {
  const { isOpen, menuRef, toggleMenu, handleRename, handleDuplicate, handleDelete } = useResumeCardMenu(props);

  return (
    <div ref={menuRef} className="relative z-20">
      <button
        onClick={toggleMenu}
        disabled={props.disabled}
        className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border-color)] transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 disabled:opacity-40 disabled:cursor-not-allowed"
        title="More actions"
        aria-label="More actions"
      >
        <MoreVertical size={18} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-10 w-44 rounded-xl py-1.5 shadow-xl border border-[var(--border-color)] bg-[var(--sidebar-bg)] shadow-black/50 backdrop-blur-md z-30"
          >
            <button
              onClick={handleRename}
              className="w-full px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-blue-500/15 hover:text-blue-400 flex items-center gap-2.5 transition-colors text-left font-medium"
            >
              <Pencil size={15} />
              <span>Rename</span>
            </button>
            <button
              onClick={handleDuplicate}
              className="w-full px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-indigo-500/15 hover:text-indigo-400 flex items-center gap-2.5 transition-colors text-left font-medium"
            >
              <Copy size={15} />
              <span>Duplicate</span>
            </button>
            <button
              onClick={handleDelete}
              className="w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/15 flex items-center gap-2.5 transition-colors text-left font-medium"
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
