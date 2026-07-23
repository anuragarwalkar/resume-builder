import React from 'react';
import { PreviewScaler } from '../preview/PreviewScaler';

/**
 * Skeleton loading components that mirror the editor layout structure.
 * Used during initial data load to provide a polished, content-aware placeholder
 * instead of a generic full-page spinner.
 */

function SkeletonPulse({ className = '', style }: { className?: string, style?: React.CSSProperties }) {
  return (
    <div className={`animate-pulse rounded bg-[var(--border-color)]/50 ${className}`} style={style} />
  );
}

/* ── Sidebar Skeleton ────────────────────────────────────── */
function SidebarSkeleton({ panelWidth }: { panelWidth: number }) {
  return (
    <aside className="flex h-full w-full md:w-auto bg-[var(--sidebar-bg)] border-r border-[var(--border-color)]">
      {/* Nav rail */}
      <nav className="w-14 flex flex-col items-center py-4 gap-3 border-r border-[var(--border-color)] shrink-0">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonPulse key={i} className="w-8 h-8 rounded-lg" />
        ))}
      </nav>

      {/* Panel */}
      <div
        style={{ '--panel-width': `${panelWidth}px` } as React.CSSProperties}
        className="flex flex-col min-w-0 shrink-0 flex-1 md:flex-none md:w-[var(--panel-width)]"
      >
        {/* Panel header */}
        <div className="flex items-center gap-2 px-4 py-3.5 border-b border-[var(--border-color)] shrink-0">
          <SkeletonPulse className="w-4 h-4 rounded" />
          <SkeletonPulse className="w-24 h-4" />
        </div>

        {/* Panel content — form field placeholders */}
        <div className="flex-1 overflow-hidden p-4 space-y-5">
          {/* Simulated form groups */}
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <SkeletonPulse className="w-20 h-3" />
              <SkeletonPulse className="w-full h-9 rounded-lg" />
            </div>
          ))}

          {/* Two-column row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <SkeletonPulse className="w-16 h-3" />
              <SkeletonPulse className="w-full h-9 rounded-lg" />
            </div>
            <div className="space-y-2">
              <SkeletonPulse className="w-14 h-3" />
              <SkeletonPulse className="w-full h-9 rounded-lg" />
            </div>
          </div>

          {/* Textarea placeholder */}
          <div className="space-y-2">
            <SkeletonPulse className="w-16 h-3" />
            <SkeletonPulse className="w-full h-24 rounded-lg" />
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ── Preview Skeleton ────────────────────────────────────── */
function PreviewSkeleton() {
  return (
    <PreviewScaler maxWidth={800}>
      <div className="bg-white rounded-sm shadow-2xl w-full p-12 space-y-8 mx-auto" style={{ minHeight: '1131px' }}>
        {/* Name */}
        <div className="flex flex-col items-center gap-3">
          <SkeletonPulse className="w-64 h-8 !bg-gray-200" />
          <SkeletonPulse className="w-80 h-4 !bg-gray-200" />
          <div className="flex gap-4 mt-2">
            <SkeletonPulse className="w-28 h-3 !bg-gray-200" />
            <SkeletonPulse className="w-28 h-3 !bg-gray-200" />
            <SkeletonPulse className="w-24 h-3 !bg-gray-200" />
          </div>
        </div>

        {/* Summary section */}
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <SkeletonPulse className="w-24 h-4 !bg-gray-200" />
          <SkeletonPulse className="w-full h-3 !bg-gray-100" />
          <SkeletonPulse className="w-full h-3 !bg-gray-100" />
          <SkeletonPulse className="w-3/4 h-3 !bg-gray-100" />
        </div>

        {/* Skills section */}
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <SkeletonPulse className="w-16 h-4 !bg-gray-200" />
          <div className="flex flex-wrap gap-2">
            {[80, 64, 96, 72, 88, 56, 104, 68].map((w, i) => (
              <SkeletonPulse key={i} className="h-6 rounded-full !bg-gray-100" style={{ width: w }} />
            ))}
          </div>
        </div>

        {/* Experience section */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <SkeletonPulse className="w-28 h-4 !bg-gray-200" />
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-2 pl-4 border-l-2 border-gray-200">
              <div className="flex justify-between">
                <SkeletonPulse className="w-40 h-4 !bg-gray-200" />
                <SkeletonPulse className="w-28 h-3 !bg-gray-100" />
              </div>
              <SkeletonPulse className="w-32 h-3 !bg-gray-100" />
              <SkeletonPulse className="w-full h-3 !bg-gray-100" />
              <SkeletonPulse className="w-5/6 h-3 !bg-gray-100" />
              <SkeletonPulse className="w-4/6 h-3 !bg-gray-100" />
            </div>
          ))}
        </div>

        {/* Education section */}
        <div className="space-y-3 pt-4 border-t border-gray-200">
          <SkeletonPulse className="w-24 h-4 !bg-gray-200" />
          <div className="space-y-2 pl-4 border-l-2 border-gray-200">
            <SkeletonPulse className="w-48 h-4 !bg-gray-200" />
            <SkeletonPulse className="w-36 h-3 !bg-gray-100" />
            <SkeletonPulse className="w-24 h-3 !bg-gray-100" />
          </div>
        </div>
      </div>
    </PreviewScaler>
  );
}

/* ── Composed Editor Skeleton ───────────────────────────── */
export function EditorSkeleton({ panelWidth }: { panelWidth: number }) {
  return (
    <div className="flex h-full flex-col md:flex-row">
      <SidebarSkeleton panelWidth={panelWidth} />
      <div className="hidden md:block flex-1 overflow-auto bg-[var(--content-bg)]">
        {/* Preview header skeleton */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-color)] bg-[var(--editor-bg)] sticky top-0 z-10">
          <SkeletonPulse className="w-20 h-3" />
          <div className="flex gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonPulse key={i} className="w-14 h-7 rounded-lg" />
            ))}
          </div>
          <SkeletonPulse className="w-24 h-3" />
        </div>
        <div className="py-6 flex justify-center w-full relative">
          <PreviewSkeleton />
        </div>
      </div>
    </div>
  );
}

/* ── Full-page preview skeleton ────────────────────────── */
export function PreviewModeSkeleton() {
  return (
    <div className="h-full overflow-auto bg-[var(--content-bg)] py-10 w-full">
      <PreviewSkeleton />
    </div>
  );
}

/* ── Portfolio skeleton ────────────────────────────────── */
export function PortfolioSkeleton() {
  return (
    <div className="h-full overflow-y-auto bg-[#080810] p-8 space-y-16">
      {/* Hero */}
      <div className="flex flex-col items-center gap-4 pt-20">
        <SkeletonPulse className="w-24 h-24 rounded-full !bg-gray-800" />
        <SkeletonPulse className="w-72 h-10 !bg-gray-800" />
        <SkeletonPulse className="w-96 h-5 !bg-gray-800" />
        <div className="flex gap-3 mt-4">
          <SkeletonPulse className="w-28 h-10 rounded-lg !bg-gray-800" />
          <SkeletonPulse className="w-28 h-10 rounded-lg !bg-gray-800" />
        </div>
      </div>

      {/* Section blocks */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="max-w-4xl mx-auto space-y-6">
          <SkeletonPulse className="w-32 h-6 !bg-gray-800 mx-auto" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, j) => (
              <SkeletonPulse key={j} className="h-32 rounded-xl !bg-gray-800/60" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
