import { Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LoginButton } from '../shared/LoginButton';

export function HomeNavbar() {
  return (
    <nav className="border-b border-[var(--border-color)] bg-[var(--app-bg)]/95 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                <Zap size={18} fill="currentColor" />
              </div>
              <span className="font-bold text-xl tracking-tight text-[var(--text-primary)]">
                zapCV
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <LoginButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
