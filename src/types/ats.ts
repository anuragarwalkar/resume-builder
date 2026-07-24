export type ATSSeverity = 'critical' | 'warning' | 'suggestion';
export type ATSSection = 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications';

export interface ATSIssue {
  id: string;
  section: ATSSection;
  severity: ATSSeverity;
  title: string;
  description: string;
  fix: string; // Actionable suggestion
}

export interface ATSSectionScore {
  section: ATSSection;
  score: number; // 0-100
  maxScore: number;
  issues: ATSIssue[];
}

export interface ATSResult {
  overallScore: number; // 0-100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
  sections: ATSSectionScore[];
  timestamp: number;
  isAIEnhanced: boolean;
  aiAnalysis?: string; // Streaming AI markdown text
}

export type ATSStatus = 'idle' | 'analyzing' | 'streaming' | 'done' | 'error';
