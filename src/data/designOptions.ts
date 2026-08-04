export const THEME_COLORS = [
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Violet', value: '#8b5cf6' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Rose', value: '#f43f5e' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Slate', value: '#475569' },
];

export const FONTS = ['Inter', 'Ubuntu', 'Georgia', 'Merriweather', 'Roboto', 'Lato', 'Playfair Display'];

import type { ResumeTemplate } from '../types/resume';

export const TEMPLATES: { id: ResumeTemplate; label: string; description: string }[] = [
  { id: 'modern', label: 'Modern', description: 'Colored header + sidebar' },
  { id: 'classic', label: 'Classic', description: 'Traditional single column' },
  { id: 'minimal', label: 'Minimal', description: 'Clean & typographic' },
  { id: 'executive', label: 'Executive', description: 'Boardroom-ready gravitas' },
  { id: 'compact', label: 'Compact', description: 'Maximum info, 2-column layout' },
  { id: 'professional', label: 'Professional', description: 'Versatile modern business style' },
  { id: 'creative', label: 'Creative', description: 'Bold design for tech & creative' },
  { id: 'ats-pure', label: 'ATS Pure', description: '100% machine-readable layout' },
];
