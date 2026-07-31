export function HomeFooter() {
  const year = new Date().getFullYear();
  
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--app-bg)] py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-[var(--text-secondary)] text-sm">
          &copy; {year} zapCV. All rights reserved.
        </div>
        <div className="text-[var(--text-secondary)] text-sm flex items-center gap-1">
          Crafted with <span className="text-red-500">♥</span> by Anurag Arwalkar
        </div>
      </div>
    </footer>
  );
}
