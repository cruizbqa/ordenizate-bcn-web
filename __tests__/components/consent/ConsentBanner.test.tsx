import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConsentProvider } from '@/components/consent/ConsentProvider';
import { CookieBanner } from '@/components/consent/CookieBanner';
import { Footer } from '@/components/layout/Footer';
import {
  CONSENT_STORAGE_KEY,
  CONSENT_MAX_AGE_MS,
  readConsent,
  saveConsent,
  reloadPage,
} from '@/lib/consent';
import { renderWithIntl } from '@/__tests__/test-utils';

// Footer usa i18n/navigation; mismo mock que Navbar.test.tsx
vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    usePathname: () => '/',
    useParams: () => ({}),
    useSearchParams: () => new URLSearchParams(),
  };
});

vi.mock('@/lib/consent', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/consent')>();
  return { ...actual, reloadPage: vi.fn() };
});

const mockReload = vi.mocked(reloadPage);

describe('cookie consent UI', () => {
  beforeEach(() => {
    localStorage.clear();
    mockReload.mockClear();
    for (const name of ['other_cookie', '_ga', '_ga_TEST']) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
    }
    document.cookie = 'other_cookie=1; path=/';
    document.cookie = '_ga=GA1.1.1; path=/';
    document.cookie = '_ga_TEST=GS1.1.1; path=/';
  });

  it('shows the banner with accept, reject and privacy link on first visit', () => {
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    expect(screen.getByRole('region', { name: 'Uso de cookies' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rechazar' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Política de Privacidad' }))
      .toHaveAttribute('href', expect.stringContaining('/politica-privacidad'));
  });

  it('stores acceptance and hides the banner', () => {
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
    expect(screen.queryByRole('region', { name: 'Uso de cookies' })).not.toBeInTheDocument();
    expect(readConsent()?.choice).toBe('accepted');
    expect(mockReload).not.toHaveBeenCalled();
  });

  it('stores rejection and hides the banner', () => {
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(screen.queryByRole('region', { name: 'Uso de cookies' })).not.toBeInTheDocument();
    expect(readConsent()?.choice).toBe('rejected');
    expect(mockReload).not.toHaveBeenCalled();
  });

  it.each(['accepted', 'rejected'] as const)('keeps the banner hidden for a fresh stored %s choice', (choice) => {
    saveConsent(choice);
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    expect(screen.queryByRole('region', { name: 'Uso de cookies' })).not.toBeInTheDocument();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the banner and works when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    renderWithIntl(<ConsentProvider><CookieBanner /><Footer /></ConsentProvider>);
    expect(screen.getByRole('region', { name: 'Uso de cookies' })).toBeInTheDocument();

    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }))).not.toThrow();
    expect(screen.queryByRole('region', { name: 'Uso de cookies' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cookies' }));
    expect(() => fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }))).not.toThrow();
    expect(screen.queryByRole('region', { name: 'Uso de cookies' })).not.toBeInTheDocument();
  });

  it('shows the banner again for expired or corrupt storage', () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({
      choice: 'accepted',
      decidedAt: Date.now() - CONSENT_MAX_AGE_MS - 1,
    }));
    const { unmount } = renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    expect(screen.getByRole('region', { name: 'Uso de cookies' })).toBeInTheDocument();
    unmount();

    localStorage.setItem(CONSENT_STORAGE_KEY, '{bad json');
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>);
    expect(screen.getByRole('region', { name: 'Uso de cookies' })).toBeInTheDocument();
  });

  it('renders Catalan copy for the ca locale', () => {
    renderWithIntl(<ConsentProvider><CookieBanner /></ConsentProvider>, 'ca');
    expect(screen.getByRole('button', { name: 'Acceptar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rebutjar' })).toBeInTheDocument();
  });

  it('reopens the banner from the footer Cookies button after rejecting', () => {
    renderWithIntl(<ConsentProvider><Footer /><CookieBanner /></ConsentProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));
    expect(screen.queryByRole('button', { name: 'Rechazar' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cookies' }));
    expect(screen.getByRole('button', { name: 'Aceptar' })).toBeInTheDocument();
  });

  it('withdraws accepted consent: saves rejected, clears GA cookies and reloads', () => {
    saveConsent('accepted');
    renderWithIntl(<ConsentProvider><CookieBanner /><Footer /></ConsentProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'Cookies' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

    expect(readConsent()?.choice).toBe('rejected');
    expect(document.cookie).not.toContain('_ga=');
    expect(document.cookie).not.toContain('_ga_TEST=');
    expect(document.cookie).toContain('other_cookie=1');
    expect(mockReload).toHaveBeenCalledOnce();
  });
});
