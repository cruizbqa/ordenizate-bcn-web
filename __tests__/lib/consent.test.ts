import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  CONSENT_STORAGE_KEY,
  CONSENT_MAX_AGE_MS,
  readConsent,
  saveConsent,
  clearAnalyticsCookies,
  reloadPage,
} from '@/lib/consent';

describe('consent storage', () => {
  beforeEach(() => {
    localStorage.clear();
    document.cookie = 'other_cookie=; Max-Age=0; path=/';
    document.cookie = '_ga=; Max-Age=0; path=/';
    document.cookie = '_ga_TEST=; Max-Age=0; path=/';
    document.cookie = 'other_cookie=1; path=/';
    document.cookie = '_ga=GA1.1.1; path=/';
    document.cookie = '_ga_TEST=GS1.1.1; path=/';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves and reads a fresh choice', () => {
    saveConsent('accepted');
    const stored = readConsent();
    expect(stored).toMatchObject({ choice: 'accepted' });
    expect(stored?.decidedAt).toEqual(expect.any(Number));
  });

  it('returns null for expired, corrupt, future or unknown choices', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice: 'accepted', decidedAt: Date.now() - CONSENT_MAX_AGE_MS - 1 }));
    expect(readConsent()).toBeNull();

    localStorage.setItem(CONSENT_STORAGE_KEY, '{bad json');
    expect(readConsent()).toBeNull();

    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice: 'maybe', decidedAt: Date.now() }));
    expect(readConsent()).toBeNull();

    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice: 'accepted', decidedAt: Date.now() + 60_000 }));
    expect(readConsent()).toBeNull();
  });

  it('returns null and ignores writes when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    expect(readConsent()).toBeNull();
    expect(() => saveConsent('accepted')).not.toThrow();
  });

  it('clears only GA cookies', () => {
    clearAnalyticsCookies();
    expect(document.cookie).not.toContain('_ga=');
    expect(document.cookie).not.toContain('_ga_TEST=');
    expect(document.cookie).toContain('other_cookie=1');
  });

  it('reloads the page', () => {
    const reload = vi.fn();
    vi.spyOn(window.location, 'reload').mockImplementation(reload);
    reloadPage();
    expect(reload).toHaveBeenCalledOnce();
  });
});
