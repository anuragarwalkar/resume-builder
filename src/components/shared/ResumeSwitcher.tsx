import { 
  ChevronDown, 
  FileText, 
  Plus, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  Globe, 
  Check,
  Loader2,
} from 'lucide-react';
import { useResumeSwitcher } from '../../hooks/useResumeSwitcher';
import { useState } from 'react';

export function ResumeSwitcher() {
  const {
    isOpen,
    toggleDropdown,
    dropdownRef,
    resumes,
    activeResumeId,
    activeResume,
    editingId,
    editTitle,
    setEditTitle,
    handleSwitch,
    handleCreate,
    startRename,
    submitRename,
    handleRenameKeyDown,
    handleDelete,
    isCreating,
    isAnyActionInProgress,
  } = useResumeSwitcher();

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpenId(menuOpenId === id ? null : id);
  };

  if (!activeResume) return null;

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--hover-overlay)] transition-colors group max-w-48 lg:max-w-64"
      >
        <span className="text-sm text-[var(--text-primary)] font-medium truncate">
          {activeResume.title}
        </span>
        <ChevronDown 
          size={14} 
          className={`text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-xl shadow-2xl z-[100] flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-3 py-2 border-b border-[var(--border-color)] bg-[var(--sidebar-bg)] flex justify-between items-center">
            <span className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Your Resumes</span>
            <span className="text-xs text-[var(--text-muted)] bg-[var(--editor-bg)] px-1.5 py-0.5 rounded-md border border-[var(--border-color)]">
                {resumes.length}/3
            </span>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 flex flex-col gap-1">
            {resumes.map(resume => {
              const isActive = resume.id === activeResumeId;
              const isEditing = resume.id === editingId;
              const isMenuOpen = resume.id === menuOpenId;

              return (
                <div 
                  key={resume.id}
                  onClick={() => handleSwitch(resume.id)}
                  className={`relative flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors group ${
                    isActive 
                      ? 'bg-indigo-500/10 border border-indigo-500/20' 
                      : 'hover:bg-[var(--hover-overlay)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-md ${
                        isActive ? 'bg-indigo-600 text-white shadow-md' : 'bg-[var(--editor-bg)] text-[var(--text-secondary)] border border-[var(--border-color)] group-hover:text-[var(--text-primary)]'
                    }`}>
                        <FileText size={14} />
                    </div>
                    
                    <div className="flex flex-col flex-1 min-w-0">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input 
                            type="text"
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            onBlur={submitRename}
                            onKeyDown={handleRenameKeyDown}
                            autoFocus
                            onClick={e => e.stopPropagation()}
                            className="w-full bg-[var(--content-bg)] border border-indigo-500 rounded px-1.5 py-0.5 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-indigo-500/50"
                          />
                          <button
                            onMouseDown={(e) => {
                              e.preventDefault(); // Prevent onBlur from firing before onClick
                              submitRename();
                            }}
                            className="p-1 rounded bg-indigo-500 hover:bg-indigo-600 text-white shrink-0 shadow-sm transition-colors"
                            title="Save name"
                          >
                            <Check size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                            <span className={`text-sm font-medium truncate ${isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'}`}>
                            {resume.title}
                            </span>
                            {resume.publicLink && (
                                <span title="Publicly shared" className="flex items-center shrink-0">
                                    <Globe size={10} className="text-emerald-500" />
                                </span>
                            )}
                        </div>
                      )}
                      
                      {!isEditing && (
                        <span className="text-[10px] text-[var(--text-muted)] truncate">
                          Updated {new Date(resume.updatedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1 shrink-0 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {isActive && <Check size={14} className="text-indigo-500 mr-1" />}
                      
                      <div className="relative">
                        <button 
                          onClick={(e) => toggleMenu(resume.id, e)}
                          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--sidebar-bg)] rounded transition-colors"
                        >
                          <MoreVertical size={14} />
                        </button>
                        
                        {isMenuOpen && (
                          <div className="absolute right-0 top-full mt-1 w-32 bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-lg shadow-xl z-50 py-1 flex flex-col animate-in fade-in zoom-in-95 duration-100">
                            <button 
                              onClick={(e) => {
                                setMenuOpenId(null);
                                startRename(resume.id, resume.title, e);
                              }}
                              className="w-full text-left px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] flex items-center gap-2"
                            >
                              <Edit2 size={12} /> Rename
                            </button>
                            <button 
                              onClick={(e) => {
                                setMenuOpenId(null);
                                handleDelete(resume.id, e);
                              }}
                              className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 flex items-center gap-2"
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-2 border-t border-[var(--border-color)] bg-[var(--sidebar-bg)]">
            <button
              type="button"
              onClick={handleCreate}
              disabled={resumes.length >= 3 || isAnyActionInProgress}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-500/20"
            >
              {isCreating ? (
                <>
                  <Loader2 size={16} className="animate-spin shrink-0" />
                  <span>Creating resume...</span>
                </>
              ) : (
                <>
                  <Plus size={16} className="shrink-0" />
                  <span>{resumes.length >= 3 ? 'Limit Reached (3/3)' : 'Create New Resume'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
