import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  trackPageView, 
  trackEvent, 
  trackModeSwitch, 
  trackAuth,
  setAnalyticsUserId,
  setGuestUserProperties
} from '../analyticsService';
import { logEvent, setUserId, setUserProperties } from 'firebase/analytics';

// Note: analytics is mocked in setup.ts to be {}
vi.mock('firebase/analytics', () => ({
  logEvent: vi.fn(),
  setUserId: vi.fn(),
  setUserProperties: vi.fn(),
  getAnalytics: vi.fn().mockReturnValue({}),
}));

vi.mock('../../firebase/firebaseConfig', () => ({
  analytics: {}, // Provide a truthy object so early returns are bypassed
  auth: {},
  db: {}
}));

describe('analyticsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('tracks page view', () => {
    trackPageView('/home', 'Home Page');
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'page_view', { page_path: '/home', page_title: 'Home Page' });
  });

  it('tracks basic event', () => {
    trackEvent('custom_event', { key: 'value' });
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'custom_event', { key: 'value' });
  });

  it('tracks mode switch', () => {
    trackModeSwitch('preview');
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'mode_switch', { mode: 'preview' });
  });

  it('tracks auth', () => {
    trackAuth('login');
    expect(logEvent).toHaveBeenCalledWith(expect.anything(), 'login', { method: 'google' });
  });

  it('sets user ID', () => {
    setAnalyticsUserId('user-123');
    expect(setUserId).toHaveBeenCalledWith(expect.anything(), 'user-123');
  });

  it('sets guest properties', () => {
    setGuestUserProperties({ name: 'Guest', age: '25-34', profession: 'Engineer' } as any);
    expect(setUserProperties).toHaveBeenCalledWith(expect.anything(), {
      user_type: 'guest',
      guest_name: 'Guest',
      age_range: '25-34',
      profession: 'Engineer'
    });
  });
});
