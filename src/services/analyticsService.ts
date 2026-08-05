import { logEvent, setUserId, setUserProperties } from 'firebase/analytics';
import { analytics } from '../firebase/firebaseConfig';
import type { AppMode } from '../types/resume';
import type { AIProvider } from '../types/ai';
import type { GuestProfile } from '../types/guest';

export const trackPageView = (path: string, title: string) => {
  if (!analytics) return;
  logEvent(analytics, 'page_view', { page_path: path, page_title: title });
};

export const trackEvent = (eventName: string, params?: Record<string, any>) => {
  if (!analytics) return;
  logEvent(analytics, eventName, params);
};

export const trackModeSwitch = (mode: AppMode) => {
  trackEvent('mode_switch', { mode });
};

export const trackAuth = (action: 'login' | 'logout') => {
  trackEvent(action, { method: 'google' });
};

export const trackResumeEdit = (section: string) => {
  trackEvent('resume_section_edit', { section });
};

export const trackItemAction = (action: 'add' | 'delete', section: string, count?: number) => {
  trackEvent(`resume_item_${action}`, { section, item_count: count });
};

export const trackExport = (type: 'pdf' | 'json', template?: string) => {
  trackEvent(`${type}_export`, { template });
};

export const trackImport = () => {
  trackEvent('json_import');
};

export const trackShareLink = () => {
  trackEvent('share_link_create');
};

export const trackPublicView = (linkId: string) => {
  trackEvent('public_resume_view', { link_id: linkId });
};

export const trackThemeChange = (color: string) => {
  trackEvent('theme_change', { color });
};

export const trackFontChange = (font: string) => {
  trackEvent('font_change', { font });
};

export const trackTemplateChange = (template: string) => {
  trackEvent('template_change', { template });
};

export const trackThemeModeChange = (mode: string) => {
  trackEvent('theme_mode_change', { mode });
};

export const trackAIAction = (action: 'generate' | 'refine' | 'settings_open' | 'provider_add', provider?: AIProvider | string) => {
  trackEvent(`ai_${action}`, { provider });
};

export const trackATSAnalysis = (score: number) => {
  trackEvent('ats_analysis_run', { score });
};

export const setAnalyticsUserId = (uid: string | null) => {
  if (!analytics) return;
  setUserId(analytics, uid);
};

export const setGuestUserProperties = (profile: GuestProfile) => {
  if (!analytics) return;
  setUserProperties(analytics, {
    user_type: 'guest',
    guest_name: profile.name,
    age_range: profile.age,
    profession: profile.profession,
  });
};

export const trackGuestSignup = (profile: GuestProfile) => {
  trackEvent('guest_signup', {
    age_range: profile.age,
    profession: profile.profession,
  });
};
