import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useMobilePreview } from '../../hooks/useMobilePreview';

export function PWAPrompt() {
  const { isInstallable, isInstalled, installPWA } = usePWAInstall();
  const { isMobile } = useMobilePreview();
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem('pwa_prompt_dismissed') === 'true';
  });

  if (!isMobile || !isInstallable || isInstalled || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('pwa_prompt_dismissed', 'true');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 z-[90] animate-in slide-in-from-bottom duration-300">
      <div className="bg-indigo-600 rounded-xl shadow-2xl p-4 flex items-center gap-4 text-white border border-indigo-500">
        <div className="flex-1 flex flex-col">
          <span className="font-semibold text-sm">Add zapCV to Home Screen</span>
          <span className="text-xs text-indigo-200">Get a fast, app-like experience</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={installPWA}
            className="flex items-center gap-1.5 bg-white text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-50 active:scale-95 transition-all"
          >
            <Download size={14} />
            Install
          </button>
          <button
            onClick={handleDismiss}
            className="p-1.5 text-indigo-200 hover:text-white rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
