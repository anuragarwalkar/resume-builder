export function AppFooter() {
  return (
    <footer className="w-full bg-[var(--editor-bg)] border-t border-[var(--border-color)] py-3 px-4 md:px-6 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-3 text-[10px] md:text-xs text-[var(--text-muted)] z-20 relative shrink-0">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="font-semibold text-[var(--text-secondary)] tracking-wider">zapCV</span>
        <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
        <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Privacy</a>
        <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Terms</a>
        <span className="flex items-center gap-1">
          Crafted with <span className="text-red-500">❤️</span> by Anurag Arwalkar
        </span>
      </div>
    </footer>
  );
}
