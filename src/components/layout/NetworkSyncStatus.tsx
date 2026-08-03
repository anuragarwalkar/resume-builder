import { useState, useRef, useEffect } from 'react';
import { Cloud, CloudOff, Wifi, WifiOff } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';

export function NetworkSyncStatus() {
  const saveStatus = useSelector((state: RootState) => state.resume.saveStatus);
  const saveError = useSelector((state: RootState) => state.resume.saveError);
  const isOffline = useSelector((state: RootState) => state.resume.isOffline);
  const hasUnsyncedChanges = useSelector((state: RootState) => state.resume.hasUnsyncedChanges);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative hidden sm:block" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
          isOffline || saveStatus === 'error'
            ? 'border-red-400/50 bg-red-400/10 hover:bg-red-400/20'
            : hasUnsyncedChanges
            ? 'border-amber-400/50 bg-amber-400/10 hover:bg-amber-400/20'
            : 'border-[var(--border-color)] hover:bg-[var(--hover-overlay)]'
        }`}
        title="Network & Sync Status"
      >
        {isOffline ? (
          <WifiOff size={16} className="text-red-400" />
        ) : (
          <Wifi size={16} className="text-emerald-400" />
        )}

        {isOffline && hasUnsyncedChanges ? (
          <CloudOff size={16} className="text-red-400" />
        ) : saveStatus === 'saving' ? (
          <Cloud size={16} className="text-[var(--text-muted)] animate-pulse" />
        ) : saveStatus === 'error' ? (
          <CloudOff size={16} className="text-red-400" />
        ) : hasUnsyncedChanges ? (
           <Cloud size={16} className="text-amber-400" />
        ) : (
          <Cloud size={16} className="text-emerald-400" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 p-3 flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
             <div className={`p-1.5 rounded-md ${isOffline ? 'bg-red-400/10' : 'bg-emerald-400/10'}`}>
               {isOffline ? <WifiOff size={16} className="text-red-400" /> : <Wifi size={16} className="text-emerald-400" />}
             </div>
             <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">{isOffline ? 'Offline Mode' : 'Connected to Network'}</div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5">
                  {isOffline ? 'App is running from cache.' : 'Internet connection is stable.'}
                </div>
             </div>
          </div>

          <div className="h-px w-full bg-[var(--border-color)]"></div>

          <div className="flex items-start gap-2.5">
             <div className={`p-1.5 rounded-md ${hasUnsyncedChanges ? 'bg-amber-400/10' : saveStatus === 'error' ? 'bg-red-400/10' : 'bg-emerald-400/10'}`}>
               {hasUnsyncedChanges && isOffline ? <CloudOff size={16} className="text-red-400" /> : hasUnsyncedChanges ? <Cloud size={16} className="text-amber-400" /> : saveStatus === 'error' ? <CloudOff size={16} className="text-red-400" /> : <Cloud size={16} className="text-emerald-400" />}
             </div>
             <div>
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  {isOffline && hasUnsyncedChanges ? 'Unsynced Changes' : saveStatus === 'error' ? 'Sync Error' : hasUnsyncedChanges ? 'Syncing...' : 'All changes saved'}
                </div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-snug">
                  {isOffline && hasUnsyncedChanges 
                    ? 'Your latest changes are saved locally and will sync when you reconnect.' 
                    : saveStatus === 'error'
                    ? (saveError || 'Failed to save to cloud.')
                    : hasUnsyncedChanges 
                    ? 'Saving your latest changes to cloud.'
                    : 'Your resume is securely backed up.'}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
