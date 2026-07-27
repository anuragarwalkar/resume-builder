import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, X } from 'lucide-react';
import { useGuidedTour } from '../../hooks/useGuidedTour';

const TOUR_STEPS = [
  {
    target: '[data-tour-step="resume-switcher"]',
    title: 'Your Resumes',
    description: 'Create, manage, and switch between multiple resumes here.',
  },
  {
    target: '[data-tour-step="sidebar-nav"]',
    title: 'Section Navigator',
    description: 'Jump between sections like Experience, Skills, and Education.',
  },
  {
    target: '[data-tour-step="editor-panel"]',
    title: 'Edit Your Content',
    description: 'Fill in your details here. Changes appear instantly.',
  },
  {
    target: '[data-tour-step="live-preview"]',
    title: 'Live Preview',
    description: 'See your resume update in real-time as you type.',
  },
  {
    target: '[data-tour-step="mode-tabs"]',
    title: 'View Modes',
    description: 'Switch between Editor, Resume preview, and Portfolio view.',
  },
  {
    target: '[data-tour-step="ai-generate"]',
    title: 'AI Generate',
    description: 'Let AI help you craft the perfect resume content.',
  },
  {
    target: '[data-tour-step="download-pdf"]',
    title: 'Download PDF',
    description: 'Export your polished resume as a PDF.',
  },
  {
    target: '[data-tour-step="share-button"]',
    title: 'Share Your Resume',
    description: 'Create a public link to share with anyone.',
  },
];

export function GuidedTour() {
  const { tourActive, currentStep, next, prev, skip, complete } = useGuidedTour();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update target bounding box on step change or window resize
  useEffect(() => {
    if (!tourActive) return;

    const updateRect = () => {
      const stepConfig = TOUR_STEPS[currentStep];
      if (stepConfig && stepConfig.target) {
        const el = document.querySelector(stepConfig.target);
        if (el) {
          // Scroll target into view if needed
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
          
          // Small delay to allow scroll to complete
          setTimeout(() => {
            const rect = el.getBoundingClientRect();
            setTargetRect(rect);
          }, 300);
        } else {
          setTargetRect(null);
        }
      }
    };

    updateRect();
    
    // Retry finding element slightly later in case it's rendering
    const timeout = setTimeout(updateRect, 600);

    window.addEventListener('resize', updateRect);
    return () => {
      window.removeEventListener('resize', updateRect);
      clearTimeout(timeout);
    };
  }, [tourActive, currentStep]);

  if (!tourActive) return null;

  const step = TOUR_STEPS[currentStep];
  const isLast = currentStep === TOUR_STEPS.length - 1;
  const isFirst = currentStep === 0;

  // Calculate Tooltip position based on targetRect
  let tooltipStyle: React.CSSProperties = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  
  if (targetRect) {
    const padding = 16;
    const tooltipWidth = 320; // Approx max width
    
    // Default: try placing below
    let top = targetRect.bottom + padding;
    let left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
    
    // Check if it goes off bottom edge
    if (top + 200 > window.innerHeight) {
      // Place above instead
      top = targetRect.top - padding - 200; // 200 is approx height
    }
    
    // Check if it goes off right edge
    if (left + tooltipWidth > window.innerWidth) {
      left = window.innerWidth - tooltipWidth - padding;
    }
    
    // Check if it goes off left edge
    if (left < padding) {
      left = padding;
    }
    
    // Handle very large elements (like live preview) - just put it in the center
    if (targetRect.width > window.innerWidth * 0.5 && targetRect.height > window.innerHeight * 0.5) {
      top = targetRect.top + (targetRect.height / 2) - 100;
      left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
    }
    
    tooltipStyle = { top: `${top}px`, left: `${left}px` };
  }

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none" ref={containerRef}>
      {/* Transparent Background to capture clicks */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-transparent pointer-events-auto"
        onClick={() => {
          // If they click outside the tooltip, maybe don't do anything or skip
          // skip();
        }}
      />

      {/* Spotlight cutout */}
      <AnimatePresence>
        {targetRect && (
          <motion.div
            key="spotlight"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              top: targetRect.top - 8,
              left: targetRect.left - 8,
              width: targetRect.width + 16,
              height: targetRect.height + 16,
            }}
            transition={{ type: 'spring', damping: 25, stiffness: 150 }}
            className="absolute rounded-xl pointer-events-none z-10 box-content"
            style={{ 
              boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)', // dims everything around the spotlight
              border: '2px solid rgba(99, 102, 241, 0.8)',
              background: 'transparent'
            }}
          />
        )}
      </AnimatePresence>

      {/* Tooltip Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute z-20 w-full max-w-[320px] pointer-events-auto"
          style={tooltipStyle}
        >
          <div className="bg-[var(--panel-bg)] rounded-xl shadow-2xl border border-[var(--border-color)] overflow-hidden flex flex-col">
            <div className="px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                  Step {currentStep + 1} of {TOUR_STEPS.length}
                </span>
                <button 
                  onClick={skip}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors p-1"
                  title="Skip Tour"
                >
                  <X size={14} />
                </button>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
                {step?.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {step?.description}
              </p>
            </div>
            
            <div className="bg-[var(--editor-bg)] px-5 py-3 flex items-center justify-between border-t border-[var(--border-color)]">
              <button
                onClick={skip}
                className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Skip Tour
              </button>
              
              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    onClick={prev}
                    className="flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-overlay)] transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                )}
                
                <button
                  onClick={isLast ? complete : next}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-500 transition-colors shadow-sm"
                >
                  {isLast ? 'Done' : 'Next'}
                  {!isLast && <ChevronRight size={16} />}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
