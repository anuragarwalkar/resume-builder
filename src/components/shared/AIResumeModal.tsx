import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FuturisticAIAnimation } from './FuturisticAIAnimation';
import {
  Sparkles,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bot,
  Copy,
  Check,
  Download,
  ChevronLeft,
  Terminal,
  ExternalLink,
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import { useAIResumeModal, GENERATE_SECTIONS } from '../../hooks/useAIResumeModal';
interface AIModalHeaderProps {
  onClose: () => void;
}

function AIModalHeader({ onClose }: AIModalHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)] shrink-0 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-indigo-600/20 text-indigo-400">
          <Sparkles size={18} />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
            Generate Resume with AI
          </h2>
          <p className="text-xs text-[var(--text-muted)] truncate">
            Describe your experience or refinement instructions and let AI build your resume
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onClose}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

interface AIStreamingViewProps {
  status: 'idle' | 'generating' | 'success' | 'error';
  streamingText: string;
  label: string;
}

function AIStreamingView({ status, streamingText, label }: AIStreamingViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [streamingText]);

  const isSuccess = status === 'success';
  const accentColor = 'indigo';

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full w-full space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between px-1 shrink-0">
        <div className="flex items-center gap-2">
          <Terminal size={14} className={`text-${accentColor}-500 dark:text-${accentColor}-400`} />
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
            Live AI Generation Feed
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900 border border-slate-700 shadow-sm">
          <span className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-slate-200">
            {isSuccess ? 'Resume Successfully Updated!' : `AI Drafting with ${label}...`}
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full bg-[#0a0a0f] border border-[var(--border-color)] rounded-xl p-5 font-mono text-xs text-emerald-400/90 shadow-inner overflow-y-auto leading-relaxed selection:bg-emerald-500/20"
      >
        {!streamingText ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0a0a0f]">
            <Loader2 size={24} className="animate-spin text-emerald-500/70" />
            <span className="text-emerald-500/60 font-semibold tracking-wide italic">Establishing secure connection to AI model...</span>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap break-words tracking-wide font-mono text-[11px] lg:text-xs">
            {streamingText}
            {!isSuccess && <span className="inline-block w-2 h-3 ml-0.5 bg-emerald-400 animate-pulse" />}
          </pre>
        )}
      </div>

      {isSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center gap-2 text-emerald-300 font-medium text-sm animate-in slide-in-from-bottom-2 duration-300">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>Resume structure parsed & applied! Returning to editor...</span>
        </div>
      )}
    </div>
  );
}

function AITransitionView() {
  return (
    <div className="flex flex-col items-center justify-center h-full animate-in fade-in zoom-in-95 duration-300 py-8">
      <div className="z-10 py-2">
        <FuturisticAIAnimation />
      </div>
      <div className="flex flex-col items-center justify-center py-6 z-10 space-y-5">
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
            transition={{ duration: 2, ease: "easeInOut" }}
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.9)]"
          />
        </div>
      </div>
    </div>
  );
}

interface AIGenerateInputsProps {
  prompt: string;
  setPrompt: (v: string) => void;
  selectedSections: string[];
  onToggleSection: (id: string) => void;
  disabled: boolean;
  providerLabel: string;
  uploadedFile: File | null;
  isExtracting: boolean;
  onFileUpload: (file: File) => void;
  onRemoveFile: () => void;
}

function AIGenerateInputs({
  prompt,
  setPrompt,
  selectedSections,
  onToggleSection,
  disabled,
  providerLabel,
  uploadedFile,
  isExtracting,
  onFileUpload,
  onRemoveFile,
}: AIGenerateInputsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isExtracting) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (disabled || isExtracting) return;
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/png',
        'image/jpeg',
        'image/jpg'
      ];
      if (validTypes.includes(file.type) || file.name.endsWith('.docx')) {
        onFileUpload(file);
      }
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 space-y-4 animate-in fade-in duration-150">
      <div className="flex items-center justify-between shrink-0">
        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          1. Select Sections to Apply
        </label>
        <div className="text-[10px] bg-[var(--hover-overlay)] px-2 py-0.5 rounded text-[var(--text-secondary)]">
          Model: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{providerLabel}</span>
        </div>
      </div>

      {/* Section Filter Chips */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {GENERATE_SECTIONS.map((section) => {
          const isSelected = selectedSections.includes(section.id);
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onToggleSection(section.id)}
              disabled={disabled}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border-indigo-500/30 dark:border-indigo-500/40 shadow-sm'
                  : 'bg-[var(--input-bg)] text-[var(--text-muted)] border-[var(--border-color)] hover:border-indigo-500/30 hover:text-[var(--text-secondary)]'
              } disabled:opacity-50`}
            >
              {isSelected ? `✓ ${section.label}` : `+ ${section.label}`}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col flex-1 min-h-0">
        <label className="block text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-3 shrink-0">
          2. Upload Existing CV or Describe Goals
        </label>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/jpg"
          className="hidden"
        />

        {!uploadedFile && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            disabled={disabled || isExtracting}
            className={`w-full mb-3 flex flex-col items-center justify-center py-3 px-4 border-2 border-dashed rounded-xl transition-all cursor-pointer disabled:opacity-50 group shrink-0 ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/20 shadow-inner shadow-indigo-500/10'
                : 'border-indigo-500/30 bg-indigo-500/5 hover:bg-indigo-500/10 hover:border-indigo-500/50'
            }`}
          >
            {isExtracting ? (
              <>
                <Loader2 size={20} className="animate-spin text-indigo-500 dark:text-indigo-400 mb-1.5" />
                <span className="text-[13px] font-semibold text-indigo-600 dark:text-indigo-300">Extracting text...</span>
              </>
            ) : (
              <>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform ${isDragging ? 'bg-indigo-500/20' : 'bg-indigo-500/10 shadow-inner shadow-indigo-500/20'}`}>
                  <Upload size={16} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="text-[13px] font-semibold text-indigo-700 dark:text-indigo-300 mb-0.5">
                  {isDragging ? 'Drop file here' : 'Upload or Drag CV'}
                </span>
                <span className="text-[11px] text-indigo-600/70 dark:text-indigo-300/70">Supports PDF, DOCX, PNG, JPG</span>
              </>
            )}
          </button>
        )}

        {uploadedFile && (
          <div className="flex items-center justify-between mb-3 p-2.5 rounded-lg bg-[var(--editor-bg)] border border-indigo-500/30">
            <div className="flex items-center gap-3">
              {uploadedFile.type === 'application/pdf' ? (
                <FileText size={18} className="text-red-400 shrink-0" />
              ) : (
                <ImageIcon size={18} className="text-blue-400 shrink-0" />
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-[var(--text-primary)] truncate max-w-[200px]">
                  {uploadedFile.name}
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  {(uploadedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
            
            <button
              onClick={onRemoveFile}
              disabled={disabled || isExtracting}
              className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. I am a software engineer with 5 years of experience... Tailor my resume for a Senior React position..."
          className="w-full flex-1 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none leading-relaxed min-h-[6rem]"
          disabled={disabled}
        />
      </div>
    </div>
  );
}

interface AIFallbackViewProps {
  fallbackMode: 'options' | 'copy_paste';
  setFallbackMode: (m: 'options' | 'copy_paste') => void;
  prompt: string;
  setPrompt: (v: string) => void;
  jsonPasteText: string;
  setJsonPasteText: (v: string) => void;
  promptCopied: boolean;
  importError: string | null;
  onOpenSettings: () => void;
  onCopyPrompt: () => void;
  onImportJson: () => void;
}

function AIFallbackView({
  fallbackMode,
  setFallbackMode,
  prompt,
  setPrompt,
  jsonPasteText,
  setJsonPasteText,
  promptCopied,
  importError,
  onOpenSettings,
  onCopyPrompt,
  onImportJson,
}: AIFallbackViewProps) {
  if (fallbackMode === 'options') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">Choose AI Generation Method</h3>
          <p className="text-xs text-[var(--text-muted)]">You don't have an AI API key configured yet. Select an option below.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-indigo-500/50 transition-colors cursor-pointer group"
            onClick={onOpenSettings}
          >
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-3 group-hover:bg-indigo-500/20 transition-colors">
              <Bot size={20} className="text-indigo-400" />
            </div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Configure AI Model Key</h4>
            <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
              Add your own API key (OpenAI, Anthropic, Gemini, Ollama) and enjoy real-time streaming inside the editor.
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); onOpenSettings(); }}
              className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md"
            >
              Open AI Settings
            </button>
          </div>

          <div
            className="border border-[var(--border-color)] bg-[var(--editor-bg)] rounded-xl p-5 flex flex-col hover:border-emerald-500/50 transition-colors cursor-pointer group"
            onClick={() => setFallbackMode('copy_paste')}
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3 group-hover:bg-emerald-500/20 transition-colors">
              <Copy size={20} className="text-emerald-400" />
            </div>
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-2">Use Any AI (Copy & Paste)</h4>
            <p className="text-xs text-[var(--text-muted)] mb-4 flex-1">
              Generate a formatted prompt (with schema) for ChatGPT, Claude, or Gemini, then paste the JSON back here.
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); setFallbackMode('copy_paste'); }}
              className="w-full py-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-md"
            >
              Use Copy & Paste
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={() => setFallbackMode('options')}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
        >
          <ChevronLeft size={18} />
        </button>
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Use External AI (Copy & Paste)</h3>
      </div>

      <div className="border border-[var(--border-color)] rounded-xl p-5">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs">1</span>
          Enter instructions for generating your resume
        </h4>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={"e.g. I am a software engineer with 5 years of experience... Tailor my resume..."}
          className="w-full h-24 mb-3 bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 transition-all resize-none"
        />
        <button
          onClick={onCopyPrompt}
          disabled={!prompt.trim()}
          className={`w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold transition-all mb-3 ${
            promptCopied
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'bg-[var(--hover-overlay)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-indigo-500/30'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {promptCopied ? <Check size={14} /> : <Copy size={14} />}
          {promptCopied ? 'Prompt & Schema Copied!' : 'Copy Prompt & Schema to Clipboard'}
        </button>

        <div className="flex items-center gap-2 justify-center">
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">Open:</span>
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            ChatGPT <ExternalLink size={10} />
          </a>
          <span className="text-[var(--border-color)]">•</span>
          <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            Claude <ExternalLink size={10} />
          </a>
          <span className="text-[var(--border-color)]">•</span>
          <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-indigo-400 flex items-center gap-1 transition-colors">
            Gemini <ExternalLink size={10} />
          </a>
        </div>
      </div>

      <div className="border border-[var(--border-color)] rounded-xl p-5">
        <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">2</span>
          Paste JSON Result
        </h4>
        <textarea
          value={jsonPasteText}
          onChange={(e) => setJsonPasteText(e.target.value)}
          placeholder='Paste the resulting JSON here (e.g. { "personal": { ... } })...'
          className="w-full h-32 mb-3 font-mono text-xs bg-[var(--input-bg)] border border-[var(--border-color)] rounded-xl p-3 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/40 transition-all resize-none"
        />
        {importError && (
          <div className="mb-3 px-3 py-2 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
            <AlertCircle size={14} className="shrink-0 mt-0.5" />
            <span>{importError}</span>
          </div>
        )}
        <button
          onClick={onImportJson}
          disabled={!jsonPasteText.trim()}
          className="w-full py-2 flex items-center justify-center gap-2 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20"
        >
          <Download size={14} />
          Import Resume
        </button>
      </div>
    </div>
  );
}

export function AIResumeModal() {
  const {
    isOpen,
    status,
    error,
    prompt,
    setPrompt,
    selectedSections,
    toggleSection,
    streamingText,
    jsonPasteText,
    setJsonPasteText,
    promptCopied,
    importError,
    activeProvider,
    fallbackMode,
    setFallbackMode,
    isTransitioning,
    uploadedFile,
    isExtracting,
    handleFileUpload,
    handleRemoveFile,
    handleClose,
    handleGenerate,
    handleOpenSettings,
    handleCopyPrompt,
    handleImportJson,
  } = useAIResumeModal();

  if (!isOpen) return null;

  const isExecuting = status === 'generating' || status === 'success';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity" onClick={handleClose} />

      <div className="relative w-full h-full md:h-auto md:max-w-3xl md:mx-4 bg-[var(--panel-bg)] md:border border-[var(--border-color)] rounded-none md:rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-none md:max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        <AIModalHeader onClose={handleClose} />

        <div className="p-6 flex flex-col overflow-y-auto h-[28rem] md:h-[32rem]">
          {!activeProvider ? (
            <AIFallbackView
              fallbackMode={fallbackMode}
              setFallbackMode={setFallbackMode}
              prompt={prompt}
              setPrompt={setPrompt}
              jsonPasteText={jsonPasteText}
              setJsonPasteText={setJsonPasteText}
              promptCopied={promptCopied}
              importError={importError}
              onOpenSettings={handleOpenSettings}
              onCopyPrompt={handleCopyPrompt}
              onImportJson={handleImportJson}
            />
          ) : isExecuting ? (
            isTransitioning ? (
              <AITransitionView />
            ) : (
              <AIStreamingView
                status={status}
                streamingText={streamingText}
                label={activeProvider.label}
              />
            )
          ) : (
            <>
              <AIGenerateInputs
                prompt={prompt}
                setPrompt={setPrompt}
                selectedSections={selectedSections}
                onToggleSection={toggleSection}
                disabled={isExecuting}
                providerLabel={activeProvider.label}
                uploadedFile={uploadedFile}
                isExtracting={isExtracting}
                onFileUpload={handleFileUpload}
                onRemoveFile={handleRemoveFile}
              />

              {error && (
                <div className="mt-4 px-4 py-3 rounded-lg text-xs flex items-start gap-2 bg-red-500/10 border border-red-500/20 text-red-300">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="mt-auto flex justify-end gap-3 pt-4 border-t border-[var(--border-color)] shrink-0">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-all"
                  disabled={false}
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 transition-all shadow-lg justify-center w-40 bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20 border border-indigo-500/30`}
                >
                  <Sparkles size={16} />
                  <span>Generate</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
