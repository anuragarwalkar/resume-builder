import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ScanSearch, 
  AlertCircle, 
  AlertTriangle, 
  Lightbulb,
  ChevronDown,
  CheckCircle2,
  Sparkles,
  Loader2
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useATSAnalyzer } from '../../hooks/useATSAnalyzer';
import { ATSViewToggle } from '../preview/ATSViewToggle';
import { ATSTextView } from '../preview/ATSTextView';
import type { ATSIssue, ATSSectionScore } from '../../types/ats';

const SEVERITY_ICONS = {
  critical: <AlertCircle size={14} className="text-red-500" />,
  warning: <AlertTriangle size={14} className="text-amber-500" />,
  suggestion: <Lightbulb size={14} className="text-blue-500" />
};

const SEVERITY_COLORS = {
  critical: 'bg-red-500/10 border-red-500/20',
  warning: 'bg-amber-500/10 border-amber-500/20',
  suggestion: 'bg-blue-500/10 border-blue-500/20'
};

function IssueItem({ issue }: { issue: ATSIssue }) {
  const isCritical = issue.severity === 'critical';
  const isWarning = issue.severity === 'warning';
  const titleColor = isCritical ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-blue-500';

  return (
    <div className={`p-4 rounded-xl border mb-3 flex flex-col gap-2 ${SEVERITY_COLORS[issue.severity]}`}>
      <div className={`flex items-start gap-2 font-semibold ${titleColor}`}>
        <div className="mt-0.5">{SEVERITY_ICONS[issue.severity]}</div>
        <span className="text-sm">{issue.title}</span>
      </div>
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{issue.description}</p>
      <div className="mt-1 text-xs bg-[var(--hover-overlay)] border border-[var(--border-color)] p-3 rounded-lg text-[var(--text-primary)] leading-relaxed">
        <span className="font-semibold opacity-75">Fix: </span>
        {issue.fix}
      </div>
    </div>
  );
}

function SectionScoreCard({ 
  sectionScore, 
  aiAnalysis,
  status 
}: { 
  sectionScore: ATSSectionScore;
  aiAnalysis?: string;
  status: 'idle' | 'analyzing' | 'streaming' | 'done' | 'error';
}) {
  const hasIssues = sectionScore.issues.length > 0;
  const [expanded, setExpanded] = useState(hasIssues || !!aiAnalysis);
  
  return (
    <div className="bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-xl overflow-hidden mb-3">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-[var(--hover-overlay)] transition-colors text-left"
      >
        <div>
          <h3 className="font-semibold text-sm capitalize">{sectionScore.section}</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-32 h-1.5 bg-[var(--border-color)] rounded-full overflow-hidden">
              <div 
                className={`h-full ${sectionScore.score >= 80 ? 'bg-emerald-500' : sectionScore.score >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${sectionScore.score}%` }}
              />
            </div>
            <span className="text-xs text-[var(--text-muted)] font-medium">
              {Math.round(sectionScore.score)}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {hasIssues ? (
            <span className="text-xs font-semibold px-2 py-1 bg-[var(--panel-bg)] rounded-md border border-[var(--border-color)]">
              {sectionScore.issues.length} Issues
            </span>
          ) : (
            <CheckCircle2 size={16} className="text-emerald-500" />
          )}
          <ChevronDown 
            size={16} 
            className={`text-[var(--text-muted)] transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 border-t border-[var(--border-color)]">
              {hasIssues ? (
                sectionScore.issues.map(issue => (
                  <IssueItem key={issue.id} issue={issue} />
                ))
              ) : (
                <div className="text-sm text-[var(--text-secondary)] flex items-center gap-2 py-2 mb-2">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  No manual issues found in this section!
                </div>
              )}

              {(aiAnalysis || status === 'streaming') && (
                <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2 flex items-center gap-2">
                    <Sparkles size={12} /> AI Feedback
                  </h4>
                  <div className="text-sm max-w-none text-[var(--text-secondary)]">
                    {aiAnalysis ? (
                      <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
                    ) : status === 'streaming' ? (
                      <div className="flex items-center gap-2 text-[var(--text-muted)] opacity-50">
                        <Loader2 size={12} className="animate-spin" /> Waiting for AI analysis...
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ATSScorePanel() {
  const { 
    result, 
    status, 
    error, 
    streamedText,
    sectionAIAnalysis,
    useAIReview,
    viewMode,
    hasAIProvider, 
    runAnalysis, 
    toggleAIReview 
  } = useATSAnalyzer();
  const isATS = viewMode === 'ats';

  return (
    <div className="flex flex-col h-full">
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
            <ScanSearch size={20} className="text-indigo-500" />
            ATS Analyzer
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Optimize your resume for applicant tracking systems.
          </p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={status === 'analyzing' || status === 'streaming'}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20"
        >
          {(status === 'analyzing' || status === 'streaming') ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ScanSearch size={16} />
          )}
          {status === 'idle' ? 'Analyze Now' : 'Re-analyze'}
        </button>
      </div>

      <ATSViewToggle />

      {isATS && <ATSTextView />}

      {!isATS && hasAIProvider && (
        <div className="mb-6 bg-[var(--editor-bg)] border border-indigo-500/30 rounded-xl p-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-indigo-500 flex items-center gap-2">
              <Sparkles size={16} />
              AI Enhanced Review
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 max-w-[200px]">
              Use your AI provider for deep keyword analysis and suggestions.
            </p>
          </div>
          
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={useAIReview}
              onChange={(e) => toggleAIReview(e.target.checked)}
              disabled={status === 'analyzing' || status === 'streaming'}
            />
            <div className="w-11 h-6 bg-[var(--border-color)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
          </label>
        </div>
      )}

      {!isATS && error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-300 flex items-start gap-2">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {!isATS && status === 'idle' && !result && !error && (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50">
          <ScanSearch size={48} className="mb-4" />
          <p className="text-sm font-medium">Ready to scan your resume</p>
          <p className="text-xs mt-1">Click Analyze Now to begin.</p>
        </div>
      )}

      {!isATS && result && (
        <div className="flex-1 overflow-y-auto pr-1 -mr-1">
          <div className="flex items-center gap-6 mb-8 bg-[var(--editor-bg)] p-6 rounded-2xl border border-[var(--border-color)]">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-color)" strokeWidth="10" />
                <motion.circle 
                  initial={{ strokeDashoffset: 283 }}
                  animate={{ strokeDashoffset: 283 - (283 * result.overallScore) / 100 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  cx="50" cy="50" r="45" fill="none" 
                  stroke={result.overallScore >= 80 ? '#10b981' : result.overallScore >= 50 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="10" strokeDasharray="283"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{result.overallScore}</span>
              </div>
            </div>
            
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h3 className="text-xl font-bold">Grade: {result.grade}</h3>
                {result.isAIEnhanced && (
                  <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-500 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    AI Reviewed
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--text-muted)]">
                {result.overallScore >= 80 
                  ? "Great job! Your resume is highly optimized for ATS."
                  : result.overallScore >= 50
                  ? "Good start, but there's room for improvement."
                  : "Significant improvements needed for ATS parsing."}
              </p>
            </div>
          </div>

          {(status === 'streaming' || (status === 'done' && streamedText)) && (
            <div className="mb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3 flex items-center gap-2">
                <Sparkles size={14} className="text-indigo-500" />
                Overall AI Analysis
              </h3>
              <div className="bg-[var(--editor-bg)] border border-indigo-500/20 rounded-xl p-5 text-sm max-w-none shadow-[0_0_15px_rgba(99,102,241,0.05)] text-[var(--text-secondary)]">
                {sectionAIAnalysis.overall ? (
                  <ReactMarkdown>{sectionAIAnalysis.overall}</ReactMarkdown>
                ) : (
                  <div className="flex items-center gap-2 text-[var(--text-muted)]">
                    <Loader2 size={14} className="animate-spin" />
                    Analyzing resume...
                  </div>
                )}
                {status === 'streaming' && !sectionAIAnalysis.overall && (
                  <span className="inline-block w-2 h-4 ml-1 bg-indigo-500 animate-pulse align-middle" />
                )}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Section Breakdown
            </h3>
            {result.sections.map(section => (
              <SectionScoreCard 
                key={section.section} 
                sectionScore={section} 
                aiAnalysis={sectionAIAnalysis[section.section]}
                status={status}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
