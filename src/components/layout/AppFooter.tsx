export function AppFooter() {
  return (
    <footer className="w-full bg-[var(--editor-bg)] border-t border-[var(--border-color)] py-2 px-6 flex items-center justify-between text-[10px] text-[var(--text-muted)] z-20 relative shrink-0">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-[var(--text-secondary)] tracking-wider">zapCV</span>
        <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
      </div>
      <div className="flex items-center gap-4">
        <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Privacy</a>
        <a href="#" className="hover:text-[var(--text-primary)] transition-colors">Terms</a>
        <span className="flex items-center gap-1">
          Crafted with <span className="text-red-500">❤️</span> by Anurag Arwalkar
        </span>
      </div>
    </footer>
  );
}
